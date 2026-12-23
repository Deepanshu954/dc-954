// When every redirect in the drawing leaves, and which way it goes.

import { type Flow, flowsOf, type Scenario } from '../../board/diagram.ts';

/** Redirects a second. The failure test on the page ran at this speed. */
export const RATE = 300;

export type Departure = {
  number: number;
  /** In seconds, on the drawing's own clock. */
  time: number;
  redirect: Flow;
  click?: Flow;
  /** Its place in the lane, from -1 to 1. */
  aside: number;
};

/** Spreads whole numbers evenly over 0 to 1. */
const spread = (number: number) => (number * 0.6180339887) % 1;

/** Something between 0 and 1 that looks like chance, but is always the same for the same number. */
export const chance = (number: number, kind = 1) => Math.abs((Math.sin(number * 12.9898 + kind * 78.233) * 43758.5453) % 1);

export function createTimetable(first: Scenario) {
  const changes = [{ since: -Infinity, flows: flowsOf(first) }];

  /** From this moment on, traffic avoids what is stopped. Whoever is on the road already keeps going. */
  function change(scenario: Scenario, time: number) {
    changes.push({ since: time, flows: flowsOf(scenario) });
  }

  function depart(number: number): Departure {
    const time = number / RATE;
    const { flows } = changes.findLast(({ since }) => since <= time)!;

    // The shares of all redirects add up to one, so a number between 0 and 1 picks one of them.
    const redirects = flows.filter(({ kind }) => kind === 'redirect');
    let left = spread(number);
    const redirect = redirects.find(({ share }) => (left -= share) < 0) ?? redirects.at(-1)!;

    // The click is counted by the server that answered.
    const click = flows.find(({ kind, stops }) => kind === 'click' && redirect.stops.includes(stops[0]!));

    return { number, time, redirect, click, aside: chance(number) * 2 - 1 };
  }

  /** Everyone who leaves in this stretch of time. */
  function leaving(from: number, to: number): Departure[] {
    const [first, last] = [Math.ceil(from * RATE), Math.ceil(to * RATE)];
    return Array.from({ length: Math.max(0, last - first) }, (_, i) => depart(first + i));
  }

  return { change, leaving };
}
