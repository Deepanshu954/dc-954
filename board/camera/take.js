// Takes the site's still pictures again. README.md in this folder says when and how.
//
//   node board/camera/take.js                      every picture
//   node board/camera/take.js cells-lit cells-dark only these two
//   node board/camera/take.js --draft cells-lit    quick and rough, to try something out

import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import sharp from 'sharp'; // Next.js brings this one along.

import { openStudio, pngFrom } from './studio.js';
import { views } from './views.js';

const { positionals, values } = parseArgs({ allowPositionals: true, options: { draft: { type: 'boolean', default: false } } });
const names = positionals.length > 0 ? positionals : Object.keys(views);
const unknown = names.filter((name) => !views[name]);
if (unknown.length > 0) throw new Error(`No such picture: ${unknown.join(', ')}. There is ${Object.keys(views).join(', ')}.`);

const studio = await openStudio(Number(process.env.PORT ?? 3956));

try {
  for (const name of names) {
    const { widths, quality = 80 } = views[name];
    const { picture, spots } = await studio.run('takePicture', name, values.draft);

    const original = await sharp(pngFrom(picture)).removeAlpha().png().toBuffer();

    for (const width of widths) {
      const file = fileURLToPath(new URL(`../pictures/${name}-${width}.webp`, import.meta.url));
      await sharp(original).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(file);
    }

    console.log(`${name}: ${widths.join(' and ')} pixels wide`);
    for (const [spot, x, y] of spots) console.log(`  ${spot} is at ${(x * 100).toFixed(1)}% from the left, ${((1 - y) * 100).toFixed(1)}% from the top`);
  }
} finally {
  await studio.close();
}
