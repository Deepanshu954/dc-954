// The TinyScale diagram: roads that turn like real circuit-board traces, and routes that make sense.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { distanceToRoads, drawings, holesBeside, pinDepth, pinRow, roadPath, routes, stoppedParts } from '../board/diagram.ts';
import { failures } from '../content/facts.ts';

test('a corner is cut at 45 degrees', () => {
  assert.equal(roadPath([[0, 0], [100, 0], [100, 100]], 20), 'M0 0L80 0L100 20L100 100');
});

test('a corner with short sides gets a smaller cut, so the road never doubles back', () => {
  assert.equal(roadPath([[0, 0], [100, 0], [100, 24]], 20), 'M0 0L88 0L100 12L100 24');
});

test('behind a fork the main road runs straight on, without a notch', () => {
  const { wide } = drawings;
  const { gateway, app1, app2 } = wide.parts;

  const mainRoad = (gateway.x + gateway.w / 2 + app1.x - app1.w / 2) / 2;
  const farSide = mainRoad + wide.road / 2 - 1;

  for (let y = app1.y + wide.corner; y <= app2.y - wide.corner; y++) {
    assert.ok(distanceToRoads(wide, [farSide, y]) <= wide.road / 2, `there is a notch at ${farSide}, ${y}`);
  }
});

test('the gold holes keep one distance from the roads, and stay clear of each other and of the parts', () => {
  for (const drawing of Object.values(drawings)) {
    const holes = holesBeside(drawing);
    assert.ok(holes.length > 100);

    const distances = holes.map((hole) => distanceToRoads(drawing, hole));
    assert.ok(Math.max(...distances) - Math.min(...distances) < 0.1);
    assert.ok(Math.min(...distances) > drawing.road / 2);

    // The road between a database and its copy: as much room before the first hole as after the last.
    const { database1, copy1 } = drawing.parts;
    const [x, y, start, end] =
      drawing.flows === 'across'
        ? ([0, 1, database1.x + database1.w / 2, copy1.x - copy1.w / 2] as const)
        : ([1, 0, database1.y + database1.h / 2, copy1.y - copy1.h / 2] as const);
    const side = [database1.x, database1.y][y]! + drawing.road * 0.8;
    const row = holes.filter((hole) => Math.abs(hole[y] - side) < 0.1 && hole[x] > start && hole[x] < end).map((hole) => hole[x]);
    assert.ok(row.length > 4);
    assert.ok(Math.abs(Math.min(...row) - start - (end - Math.max(...row))) < 0.1);

    holes.forEach(([x, y], i) => {
      for (const [otherX, otherY] of holes.slice(i + 1)) assert.ok(Math.hypot(x - otherX, y - otherY) > drawing.road / 4);

      for (const { label, x: middleX, y: middleY, w, h } of Object.values(drawing.parts)) {
        const outside = Math.abs(x - middleX) > w / 2 + 2 || Math.abs(y - middleY) > h / 2 + 2;
        assert.ok(outside, `a hole at ${x}, ${y} touches ${label}`);
      }
    });
  }
});

test('neighbouring parts have room for the pins of both', () => {
  for (const { parts, road, flows } of Object.values(drawings)) {
    const boxes = Object.values(parts);

    for (const box of boxes) {
      for (const other of boxes) {
        const [across, size, along, depth] = flows === 'across' ? (['y', 'h', 'x', 'w'] as const) : (['x', 'w', 'y', 'h'] as const);
        const isBeside = other !== box && Math.abs(box[along] - other[along]) < (box[depth] + other[depth]) / 2;
        const room = Math.abs(box[across] - other[across]) - (box[size] + other[size]) / 2;

        assert.ok(!isBeside || room > pinDepth(road) * 2 + 2, `the pins of ${box.label} touch ${other.label}`);
      }
    }
  }
});

test('a row of pins starts and ends on a whole pin, in the middle of its side', () => {
  const { from, to, dash: [pin, gap] } = pinRow(300, 156);

  assert.equal((to - from + gap) % (pin + gap), 0);
  assert.equal((from + to) / 2, 300);
  assert.ok(to - from < 156 - 20);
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
