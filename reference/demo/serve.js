// A tiny file server for this folder, so the demo can reach the assets two levels up.

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.PORT) || 8000;

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
};

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);

  if (path === '/') {
    response.writeHead(302, { location: `/reference/demo/index.html${new URL(request.url, 'http://localhost').search}` });
    response.end();
    return;
  }

  const file = normalize(join(root, path));
  const inside = file.startsWith(normalize(root)) && !file.includes(`${sep}node_modules${sep}`);

  if (!inside || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }

  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`Drive the board: http://localhost:${port}`);
});
