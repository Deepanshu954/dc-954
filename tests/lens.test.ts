// The lights on the pictures have to land exactly on the parts they belong to.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { views } from '../board/camera/views.js';
import { cellPlaces, tilePlaces } from '../board/grids.ts';
import { lensOf } from '../board/lens.ts';

const near = (actual: number, expected: number, name: string) => assert.ok(Math.abs(actual - expected) < 0.002, `${name}: ${actual} instead of ${expected}`);

test('a place on the board lands where the camera saw it', () => {
  // Measured by board/camera/take.js when it took these pictures.
  const board = lensOf(views['board-wide-lit']);
  for (const [name, place, x, y] of [
    ['TinyScale', [-3, 1, 13], 0.51, 0.464],
    ['Sentinel', [72, 13, -33], 0.632, 0.15],
    ['the antenna', [111, 26, 0], 0.853, 0.056],
  ] as const) {
    const spot = board([...place]);
    near(spot.x, x, name);
    near(spot.y, y, name);
  }

  const tip = lensOf(views['skyline-lit'])([111, 26.6, 0]);
  near(tip.x, 0.828, 'the tip');
  near(tip.y, 0.076, 'the tip');
});

test('there are 700 cells and 37 tiles, and all of the tiles are in their picture', () => {
  assert.equal(cellPlaces.length, 700);
  assert.equal(tilePlaces.length, 37);

  const display = lensOf(views['mystic-india']);
  for (const { x, z } of tilePlaces) {
    const spot = display([x, 1.5, z]);
    assert.ok(spot.x > 0 && spot.x < 1 && spot.y > 0 && spot.y < 1, `the tile at ${x}, ${z} is at ${spot.x}, ${spot.y}`);
  }
});
