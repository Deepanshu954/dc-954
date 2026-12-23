// The ride: one file with many pictures, and captions that follow the camera.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ride } from '../content/facts.ts';
import { stopAt } from '../ui/ride/stops.ts';
import { unpack } from '../ui/ride/unpack.ts';

/** Packs pictures the way board/camera/film.js does, and lets them arrive in pieces of any size. */
function arriving(pictures: [frame: number, text: string][], pieceSize: number) {
  const index = Buffer.from(JSON.stringify(pictures.map(([frame, text]) => [frame, text.length])));
  const start = Buffer.alloc(4);
  start.writeUInt32LE(index.length);
  const file = Buffer.concat([start, index, ...pictures.map(([, text]) => Buffer.from(text))]);

  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (let at = 0; at < file.length; at += pieceSize) controller.enqueue(new Uint8Array(file.subarray(at, at + pieceSize)));
      controller.close();
    },
  });
}

test('every picture comes out whole, however the file arrives', async () => {
  const pictures: [number, string][] = [[0, 'first'], [8, 'a longer picture'], [4, 'x']];

  for (const pieceSize of [1, 3, 7, 1000]) {
    const found: [number, string][] = [];
    const texts: Promise<void>[] = [];
    await unpack(arriving(pictures, pieceSize), (frame, picture, all) => {
      assert.equal(all, 3);
      texts.push(picture.text().then((text) => void found.push([frame, text])));
    });
    await Promise.all(texts);

    assert.deepEqual(found, pictures, `in pieces of ${pieceSize}`);
  }
});

test('a ride that stops halfway is reported', async () => {
  const reader = arriving([[0, 'first'], [1, 'second']], 8).getReader();
  const half = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (let piece = 0; piece < 2; piece++) controller.enqueue((await reader.read()).value!);
      controller.close();
    },
  });

  await assert.rejects(unpack(half, () => {}), /halfway/);
});

test('every stop gets its turn, in order, with a pause between them', () => {
  const seen = Array.from({ length: 1001 }, (_, i) => stopAt(i / 1000));
  const inOrder = seen.filter((stop, i) => stop !== seen[i - 1]);

  // -1 is the open road between two stops.
  const expected = Array.from({ length: ride.stops.length + 1 }, (_, i) => (i === 0 ? [-1, 0] : [-1, i])).flat();
  assert.deepEqual(inOrder, expected);
});

test('at the end of the ride the last caption is still there', () => {
  assert.equal(stopAt(1), ride.stops.length);
});
