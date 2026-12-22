// The TinyScale diagram: roads that turn like real circuit-board traces, and routes that make sense.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { drawings, roadPath, routes, stoppedParts } from '../board/diagram.ts';
import { failures } from '../content/facts.ts';

test('a corner is cut at 45 degrees', () => {
  assert.equal(roadPath([[0, 0], [100, 0], [100, 100]], 20), 'M0 0L80 0L100 20L100 100');
});

test('a corner with short sides gets a smaller cut, so the road never doubles back', () => {
  assert.equal(roadPath([[0, 0], [100, 0], [100, 24]], 20), 'M0 0L88 0L100 12L100 24');
});

test('every switch has a route for the visitor, and it never passes through a stopped part', () => {
  for (const { id } of failures) {
    const { redirect, click } = routes[id];

    assert.equal(redirect[0], 'visitor');
    for (const part of [...redirect, ...click]) {
      assert.ok(!stoppedParts[id].includes(part), `with "${id}" stopped, the route still uses ${part}`);
    }
  }
});

test('both drawings hold the same parts, and none of them overlap or leave the picture', () => {
  const [wide, tall] = [drawings.wide, drawings.tall];
  assert.deepEqual(Object.keys(wide.parts).sort(), Object.keys(tall.parts).sort());

  for (const { width, height, parts } of [wide, tall]) {
    const boxes = Object.values(parts);

    for (const box of boxes) {
      assert.ok(box.x - box.w / 2 >= 0 && box.x + box.w / 2 <= width);
      assert.ok(box.y - box.h / 2 >= 0 && box.y + box.h / 2 <= height);

      for (const other of boxes) {
        if (other === box) continue;
        const apart = Math.abs(box.x - other.x) >= (box.w + other.w) / 2 || Math.abs(box.y - other.y) >= (box.h + other.h) / 2;
        assert.ok(apart, `${box.label} overlaps ${other.label}`);
      }
    }
  }
});
