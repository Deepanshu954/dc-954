// Takes the site's board pictures again. README.md in this folder says when and how.
//
//   node board/camera/take.js                      every picture
//   node board/camera/take.js tinyscale cells      only these two

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';
import sharp from 'sharp'; // Next.js brings this one along.

import { views } from './views.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const demo = here('../../reference/demo/');
const port = 3956;
const page = `http://localhost:${port}/board/camera/`;

const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(views);
const unknown = names.filter((name) => !views[name]);
if (unknown.length > 0) throw new Error(`No such picture: ${unknown.join(', ')}. There is ${Object.keys(views).join(', ')}.`);

// The 3D libraries live with the demo, so the site itself never installs them.
const { buildSync } = createRequire(demo)('esbuild');
const { outputFiles } = buildSync({
  entryPoints: [here('camera.js')],
  nodePaths: [`${demo}node_modules`],
  bundle: true,
  format: 'esm',
  write: false,
});

// The demo's own file server, so the camera can load the board from assets/.
const server = spawn(process.execPath, [`${demo}serve.js`], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ready) => server.stdout.once('data', ready));

// These options draw without a graphics card. It's slower, but every computer gets the same picture.
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

try {
  const tab = await browser.newPage();
  tab.on('pageerror', (error) => console.error(error));
  await tab.route(page, (route) => route.fulfill({ contentType: 'text/html', body: '<body><canvas></canvas><script type="module" src="camera.js"></script>' }));
  await tab.route(`${page}camera.js`, (route) => route.fulfill({ contentType: 'text/javascript', body: outputFiles[0].text }));

  await tab.goto(page);
  await tab.waitForSelector('body[data-ready]', { timeout: 120_000 });

  for (const name of names) {
    const { cover, widths, quality = 80, ...view } = views[name];
    const { picture, spots } = await tab.evaluate((settings) => window.takePicture(settings), view);

    const covers = cover ? [{ input: { create: { width: cover.width, height: cover.height, channels: 3, background: '#00090d' } }, left: cover.left, top: cover.top }] : [];
    const original = await sharp(Buffer.from(picture.split(',')[1], 'base64')).removeAlpha().composite(covers).png().toBuffer();

    for (const width of widths) {
      await sharp(original).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(here(`../pictures/${name}-${width}.webp`));
    }

    console.log(`${name}: ${widths.join(' and ')} pixels wide`);
    for (const [spot, x, y] of spots) console.log(`  ${spot} is at ${x.toFixed(1)}% from the left, ${y.toFixed(1)}% from the top`);
  }
} finally {
  await browser.close();
  server.kill();
}
