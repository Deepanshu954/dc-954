// How Sentinel scales, small enough to draw: it expects the traffic of the next seconds and starts copies in time.
// Traffic goes from 0 to 1, and 1 would need every copy there is.

export const MOST = 6;

/** The largest move at once, and the wait after it in seconds of the drawing. */
const LARGEST_MOVE = 2;
export const WAIT = 2.2;

/** How far ahead it looks, in seconds. */
export const AHEAD = 3.4;

/** Made-up traffic: a rush every half minute, with small waves on it. */
export function trafficAt(time: number) {
  const rush = (1 - Math.cos((time * Math.PI * 2) / 30)) / 2;
  return 0.1 + 0.78 * rush ** 1.7 + 0.022 * Math.sin(time * 2.3) + 0.016 * Math.sin(time * 5.1 + 1);
}

/** The most traffic between now and as far as it looks ahead. */
export function expected(time: number) {
  return Math.max(...Array.from({ length: 18 }, (_, i) => trafficAt(time + (i / 17) * AHEAD)));
}

export function createScaler() {
  let copies = 1;
  let moved = -Infinity;

  /** Says how many copies run from this moment on. */
  function decide(time: number, traffic: number) {
    const needed = Math.min(MOST, Math.max(1, Math.ceil(traffic * MOST)));
    if (needed === copies || time - moved < WAIT) return copies;

    copies += Math.min(LARGEST_MOVE, Math.max(-LARGEST_MOVE, needed - copies));
    moved = time;
    return copies;
  }

  return { decide };
}
