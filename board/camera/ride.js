// The ride: the camera starts on the header's picture, dives down to the road and follows one redirect to the antenna.
// It's the same way for laptops and phones. Phones see less at the sides and more of the sky.

// How far along, where the camera is, what it looks at, how wide it sees, what's sharp, and how soft the rest is.
const wide = [
  [0.0, [-146, 92, 188], [6, -10, -1], 24, 240, 1.4],
  [0.1, [-139, 60, 122], [-24, -8, 0], 31, 150, 0.8],
  [0.19, [-126, 20, 44], [-62, 1, 2], 43, 70, 0.3],
  [0.27, [-108, 4.4, 8], [-72, 5, 0], 53, 45, 0.12],
  [0.34, [-94, 2.7, 2.6], [-62, 5.4, -0.4], 55, 36, 0.08],
  [0.43, [-72, 3, 0.8], [-38, 4.4, 0], 56, 30, 0.06],
  [0.52, [-50, 4.6, 0], [-14, 3.4, 0], 55, 30, 0.06],
  [0.6, [-33, 8.4, 0], [2, 3, 0], 54, 26, 0.06],
  [0.68, [-13, 12.4, 0], [18, 2, 0], 53, 28, 0.08],
  [0.76, [6, 10.4, 0], [30, 1, 0], 52, 24, 0.08],
  [0.84, [33, 5.2, 0.4], [70, 6.4, 0], 54, 45, 0.06],
  [0.92, [66, 5.4, 0.8], [106, 13, 0], 54, 42, 0.06],
  [1.0, [90, 9, 1.4], [111, 24, 0], 50, 24, 0.05],
];

const tallAngles = [57.8, 58, 60, 66, 70, 72, 72, 70, 68, 66, 70, 70, 64];
const tallStart = [
  [0.0, [-172, 92, 0], [-28, -7, 0], 57.8, 175, 1.1],
  [0.1, [-160, 62, 0], [-40, -4, 0], 58, 130, 0.7],
  [0.19, [-136, 26, 0], [-60, 1, 0], 60, 75, 0.3],
  [0.27, [-112, 6.4, 1], [-72, 5.5, 0], 66, 50, 0.12],
];
const tall = wide.map((stop, i) => tallStart[i] ?? stop.with(3, tallAngles[i]));

const EVERYTHING = 420;

/** A smooth line through the points that never swings past one of them. */
function curve(xs, ys) {
  const slopes = ys.slice(1).map((y, i) => (y - ys[i]) / (xs[i + 1] - xs[i]));

  const steepness = ys.map((_, i) => {
    const [before, after] = [slopes[i - 1], slopes[i]];
    if (before === undefined) return after;
    if (after === undefined) return before;
    if (before * after <= 0) return 0;

    const [left, right] = [xs[i] - xs[i - 1], xs[i + 1] - xs[i]];
    return (3 * (left + right)) / ((2 * right + left) / before + (right + 2 * left) / after);
  });

  return (x) => {
    const i = Math.max(0, xs.findLastIndex((start, k) => start <= x && k < xs.length - 1));
    const size = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / size;

    return (
      ys[i] * (2 * t ** 3 - 3 * t ** 2 + 1) +
      size * steepness[i] * (t ** 3 - 2 * t ** 2 + t) +
      ys[i + 1] * (-2 * t ** 3 + 3 * t ** 2) +
      size * steepness[i + 1] * (t ** 3 - t ** 2)
    );
  };
}

export function ease(from, to, x) {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function along(stops) {
  const line = (pick) => curve(stops.map(([at]) => at), stops.map(pick));
  const eye = [0, 1, 2].map((axis) => line((stop) => stop[1][axis]));
  const target = [0, 1, 2].map((axis) => line((stop) => stop[2][axis]));
  const [fov, focus, lens] = [3, 4, 5].map((column) => line((stop) => stop[column]));

  return (t) => ({
    eye: eye.map((at) => at(t)),
    target: target.map((at) => at(t)),
    fov: fov(t),
    sharpAt: focus(t),
    lens: lens(t),
    // The end of the way: the antenna sends the visitor on.
    sent: Math.max(0, (t - 0.9) / 0.1),
    mood: {
      reach: new Array(6).fill(EVERYTHING),
      // The fan and the walls appear while the camera looks down, so nobody sees them arrive.
      world: t > 0.2,
      haze: ease(0.07, 0.24, t),
      fog: 0.005 * ease(0.07, 0.26, t),
    },
  });
}

export const rides = {
  'ride-wide': { width: 1600, height: 900, frames: 150, at: along(wide) },
  'ride-tall': { width: 720, height: 1280, frames: 126, at: along(tall) },
};
