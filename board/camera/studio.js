// Opens the camera in a browser, on this computer only.

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const demo = here('../../reference/demo/');

// The 3D libraries live with the demo, so the site itself never installs them.
function bundle() {
  const { buildSync } = createRequire(demo)('esbuild');
  const { outputFiles } = buildSync({ entryPoints: [here('camera.js')], nodePaths: [`${demo}node_modules`], bundle: true, format: 'esm', write: false });
  return outputFiles[0].text;
}

export async function openStudio(port = 3956) {
  const page = `http://localhost:${port}/board/camera/`;

  // The demo's own file server, so the camera can load the board from assets/.
  const server = spawn(process.execPath, [`${demo}serve.js`], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ready) => server.stdout.once('data', ready));

  // These options draw without a graphics card. It's slower, but every computer gets the same picture.
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

  const tab = await browser.newPage();
  tab.on('pageerror', (error) => console.error(error));
  tab.on('console', (line) => line.type() === 'error' && console.error(line.text()));
  await tab.route(page, (route) => route.fulfill({ contentType: 'text/html', body: '<body><canvas></canvas><script type="module" src="camera.js"></script>' }));
  await tab.route(`${page}camera.js`, (route) => route.fulfill({ contentType: 'text/javascript', body: bundle() }));

  await tab.goto(page);
  await tab.waitForSelector('body[data-ready]', { timeout: 120_000 });

  /** Runs one of the camera's functions and gives back what it returns. */
  const run = (name, ...settings) => tab.evaluate(([name, settings]) => window[name](...settings), [name, settings]);

  async function close() {
    await browser.close();
    server.kill();
  }

  return { run, close };
}

export const pngFrom = (address) => Buffer.from(address.split(',')[1], 'base64');
