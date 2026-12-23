// Where a place on the board lands in one of its pictures. It's the same arithmetic as in the camera that took them,
// so lights drawn by the page fall exactly on the parts they belong to.

type Place = number[];
type View = { width: number; height: number; eye: Place; target: Place; fov: number; focus: Place; lens: number };

const minus = (a: Place, b: Place) => a.map((value, i) => value - b[i]!);
const dot = (a: Place, b: Place) => a.reduce((sum, value, i) => sum + value * b[i]!, 0);
const cross = ([ax, ay, az]: Place, [bx, by, bz]: Place) => [ay! * bz! - az! * by!, az! * bx! - ax! * bz!, ax! * by! - ay! * bx!];
const unit = (a: Place) => a.map((value) => value / Math.hypot(...a));

export type Spot = {
  /** From the upper left corner of the picture, as a share of its width and its height. */
  x: number;
  y: number;
  /** How large one unit of the board is here, and how wide a sharp point is blurred, as a share of the picture's width. */
  unit: number;
  blur: number;
};

export function lensOf({ width, height, eye, target, fov, focus, lens }: View) {
  const ahead = unit(minus(target, eye));
  const right = unit(cross(ahead, [0, 1, 0]));
  const up = cross(right, ahead);
  const zoom = height / width / 2 / Math.tan((fov * Math.PI) / 360);
  const sharpAt = dot(minus(focus, eye), ahead);

  return (place: Place): Spot => {
    const way = minus(place, eye);
    const far = dot(way, ahead);

    return {
      x: 0.5 + (dot(way, right) / far) * zoom,
      y: 0.5 - (dot(way, up) / far) * zoom * (width / height),
      unit: zoom / far,
      blur: lens * Math.abs(1 / sharpAt - 1 / far) * zoom,
    };
  };
}
