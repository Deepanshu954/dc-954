// When each caption shows, as a share of the whole ride. The camera reaches the matching part in the middle of each one:
// the dive, the NGINX gate, the app servers and the processor, Redis, the antenna. board/camera/ride.js has the camera's way.
const STOPS = [
  [0.085, 0.25],
  [0.295, 0.45],
  [0.495, 0.635],
  [0.685, 0.815],
  [0.865, 1.01],
] as const;

/** Which caption belongs to this moment of the ride, or -1 on the open road between two of them. */
export const stopAt = (way: number): number => STOPS.findIndex(([from, to]) => way >= from && way < to);

/** The middle of every caption, for whoever wants to go straight to one. */
export const middles = STOPS.map(([from, to]) => (from + Math.min(to, 1)) / 2);
