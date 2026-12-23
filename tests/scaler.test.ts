// The drawing of Sentinel has to do what the text beside it says:
// 1 to 6 copies, moves of two at most, a wait after each one, and always before users feel it.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createScaler, expected, trafficAt, WAIT } from '../ui/scaling/scaler.ts';

/** Five minutes of the drawing, thirty steps a second. */
function run() {
  const scaler = createScaler();
  return Array.from({ length: 9000 }, (_, i) => ({ time: i / 30, copies: scaler.decide(i / 30, expected(i / 30)) }));
}

test('there are always one to six copies, and all of these numbers happen at some point', () => {
  assert.deepEqual([...new Set(run().map(({ copies }) => copies))].sort(), [1, 2, 3, 4, 5, 6]);
});

test('it moves by two at most, and then waits before it moves again', () => {
  let moved = -Infinity;

  run().forEach(({ time, copies }, i, all) => {
    const change = i === 0 ? 0 : copies - all[i - 1]!.copies;
    if (change === 0) return;

    assert.ok(Math.abs(change) <= 2, `a move of ${change} at ${time}`);
    assert.ok(time - moved >= WAIT - 1e-9, `only ${time - moved} seconds between two moves`);
    moved = time;
  });
});

test('there are enough copies before the traffic arrives', () => {
  // The first seconds don't count: it starts with one copy and has to catch up.
  for (const { time, copies } of run().filter(({ time }) => time > 10)) {
    assert.ok(copies / 6 >= trafficAt(time), `at ${time}: ${copies} copies for a load of ${trafficAt(time)}`);
  }
});

test('the traffic goes up and down, and never needs more than there is', () => {
  const loads = run().map(({ time }) => trafficAt(time));
  assert.ok(Math.min(...loads) > 0 && Math.min(...loads) < 0.16);
  assert.ok(Math.max(...loads) > 0.84 && Math.max(...loads) < 1);
});
