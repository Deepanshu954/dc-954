// Makes the site's films again. README.md in this folder says when and how.
//
//   node board/camera/film.js                       every film
//   node board/camera/film.js header-on-wide        only this one
//   node board/camera/film.js ride-wide --draft --only 0,30,60   just these frames, small and quick, to try something out

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import sharp from 'sharp'; // Next.js brings this one along.

import { films } from './films.js';
import { rides } from './ride.js';
import { openStudio, pngFrom } from './studio.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const all = { ...films, ...rides };

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { draft: { type: 'boolean', default: false }, only: { type: 'string' }, workers: { type: 'string' }, port: { type: 'string', default: '3960' } },
});
const names = positionals.length > 0 ? positionals : Object.keys(all);
const unknown = names.filter((name) => !all[name]);
if (unknown.length > 0) throw new Error(`No such film: ${unknown.join(', ')}. There is ${Object.keys(all).join(', ')}.`);

// One browser for each processor core, and one core left for everything else on this computer.
const workers = Number(values.workers ?? Math.max(1, availableParallelism() - 1));

const folder = (name) => `${root}.frames/${name}${values.draft ? '-draft' : ''}`;
const frameFile = (name, i) => `${folder(name)}/${String(i).padStart(4, '0')}.png`;

/** Draws the frames that aren't there yet, so a film that was interrupted goes on where it stopped. */
async function shoot(name) {
  const { frames } = all[name];
  const wanted = values.only ? values.only.split(',').map(Number) : Array.from({ length: frames }, (_, i) => i);
  const queue = wanted.filter((i) => !existsSync(frameFile(name, i)));
  mkdirSync(folder(name), { recursive: true });

  await Promise.all(
    Array.from({ length: Math.min(workers, queue.length) }, async (_, worker) => {
      const studio = await openStudio(Number(values.port) + worker);

      try {
        await studio.run(films[name] ? 'prepareFilm' : 'prepareRide', name, values.draft);
        for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
          writeFileSync(frameFile(name, i), pngFrom(await studio.run(films[name] ? 'filmFrame' : 'rideFrame', i)));
        }
      } finally {
        await studio.close();
      }
    }),
  );
}

const size = (file) => `${Math.round(statSync(file).size / 1024)} KB`;

function encode(name) {
  const input = ['-y', '-loglevel', 'error', '-framerate', '30', '-i', `${root}.frames/${name}/%04d.png`, '-an'];
  const soften = films[name].softness ? `gblur=sigma=${films[name].softness},` : '';
  // Every colour of the pictures survives, and phones can play it too.
  const colours = ['-vf', `${soften}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  const formats = {
    webm: ['-c:v', 'libsvtav1', '-preset', '4', '-crf', '36', '-svtav1-params', 'tune=0'],
    mp4: ['-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-profile:v', 'high', '-movflags', '+faststart'],
  };

  for (const [ending, settings] of Object.entries(formats)) {
    const file = `${root}public/films/${name}.${ending}`;
    const { status } = spawnSync('ffmpeg', [...input, ...colours, ...settings, file], { stdio: 'inherit' });
    if (status !== 0) throw new Error(`ffmpeg could not make ${file}`);
    console.log(`${name}.${ending}: ${size(file)}`);
  }
}

/** Puts all the frames of a ride into one file: how many bytes each one has, and then the pictures themselves.
    Every eighth frame comes first, then the ones between them. So the ride works, a little coarser, long before it's all there. */
async function pack(name) {
  const { frames } = rides[name];
  const all = Array.from({ length: frames }, (_, i) => i);
  const order = [8, 4, 2, 1].flatMap((step, round) => all.filter((i) => i % step === 0 && (round === 0 || i % (step * 2) !== 0)));

  const pictures = await Promise.all(order.map((i) => sharp(frameFile(name, i)).avif({ quality: 42, effort: 3 }).toBuffer()));
  const index = Buffer.from(JSON.stringify(order.map((frame, k) => [frame, pictures[k].length])));
  const start = Buffer.alloc(4);
  start.writeUInt32LE(index.length);

  const file = `${root}public/films/${name}.bin`;
  writeFileSync(file, Buffer.concat([start, index, ...pictures]));
  console.log(`${name}.bin: ${size(file)}, ${frames} frames`);
}

mkdirSync(`${root}public/films`, { recursive: true });

for (const name of names) {
  await shoot(name);
  if (values.only || values.draft) continue;
  if (films[name]) encode(name);
  else await pack(name);
}
