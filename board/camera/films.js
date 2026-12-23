// Films from a camera that stands still. Only the light moves, so each one begins and ends on one of the still pictures.
//
// `at` says for every moment how far the light reaches from each landmark (processor, Sentinel, cells, memory,
// Mystic India, antenna), how much traffic there is, and what else shines.

import { ease } from './ride.js';

/** How long the traffic takes to come back to where it started, in seconds. Every loop is this long. */
export const LOOP = 8;

const EVERYTHING = 420;
const FULL = new Array(6).fill(EVERYTHING);
const FRAMES_A_SECOND = 30;

/** The machine comes on: the antenna wakes up, a surge runs down the road, and the processor lights the whole board. */
const POWER_ON = 2.8;

function powerOn(time) {
  const ignition = time - 0.95;
  const spread = ease(0, 1.5, ignition) * 270;

  return {
    reach: [spread, spread - 60, spread - 70, spread - 80, spread - 80, ease(0.1, 0.9, time) * 60],
    front: 1 - ease(0.9, 1.6, ignition),
    surge: time,
    // It runs into the loop's first moment.
    traffic: { time: time - POWER_ON, strength: ease(0.5, 1.8, ignition) },
    flashes: [
      { place: [111, 26.6, 0], size: 0.012, amount: 3 * Math.exp(-(((time - 0.24) / 0.13) ** 2)) },
      { place: [-3, 4.4, 0], size: 0.07, amount: ignition < 0 ? 0 : 1.7 * ease(0, 0.05, ignition) * Math.exp(-ignition * 5) },
    ],
  };
}

const traffic = (time) => ({ reach: FULL, traffic: { time, strength: 1 } });

const film = (view, width, height, seconds, at) => ({ view, width, height, frames: Math.round(seconds * FRAMES_A_SECOND), at: (i) => at(i / FRAMES_A_SECOND) });

// Where the background is out of focus, the lights are spread thin. So they burn brighter, and get a soft edge in the end.
const lights = (view, width, height, { strength = 1, softness = 0 } = {}) => ({
  ...film(view, width, height, LOOP, (time) => ({ reach: FULL, traffic: { time, strength } })),
  isOnlyLights: true,
  softness,
});

export const films = {
  'header-on-wide': film('board-wide', 1600, 900, POWER_ON, powerOn),
  'header-loop-wide': film('board-wide', 1920, 1080, LOOP, traffic),
  'header-on-tall': film('board-tall', 900, 1200, POWER_ON, powerOn),
  'header-loop-tall': film('board-tall', 900, 1200, LOOP, traffic),

  // Only the traffic's lights, on black. The page lays them over a still picture, so they fit both of its moods.
  'lights-tinyscale': lights('tinyscale', 1600, 686),
  'lights-memory-wide': lights('memory-wide', 1280, 674, { strength: 1.8, softness: 1.4 }),
  'lights-memory-tall': lights('memory-tall', 800, 640, { strength: 1.8, softness: 0.8 }),
  'lights-skyline': lights('skyline', 1280, 826, { strength: 2.4, softness: 1.4 }),
};
