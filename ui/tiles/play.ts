import { views } from '../../board/camera/views.js';
import { TILE, type TileColour, tilePlaces } from '../../board/grids.ts';
import { lensOf } from '../../board/lens.ts';
import { chance } from '../stream/timetable.ts';
import { fitCanvas, whileVisible } from '../while-visible.ts';

/** The colour each tile shines in. */
const COLOURS: Record<TileColour, string> = { r: '255 70 40', b: '40 170 230', o: '255 150 40', g: '120 255 215', y: '255 215 80' };

/** All tiles are on after this time, in seconds. Then a band of light crosses the display every few seconds. */
const FILL = 1.7;
const EVERY = 5.5;

export function playTiles(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext('2d')!;
  const view = views['mystic-india'];
  const [width, height] = [view.width, view.height];
  const land = lensOf(view);

  const tiles = tilePlaces.map(({ x, z, colour }, i) => {
    const corner = (dx: number, dz: number, grow = 0) => {
      const spot = land([x + dx * (TILE.long / 2 + grow), TILE.height, z + dz * (TILE.wide / 2 + grow)]);
      return [spot.x * width, spot.y * height] as const;
    };
    const outline = (grow: number) => {
      const path = new Path2D();
      const corners = [corner(-1, -1, grow), corner(1, -1, grow), corner(1, 1, grow), corner(-1, 1, grow)];
      corners.forEach(([left, top], k) => (k === 0 ? path.moveTo(left, top) : path.lineTo(left, top)));
      path.closePath();
      return path;
    };

    return {
      middle: corner(0, 0),
      colour: COLOURS[colour],
      // The picture isn't perfectly sharp, so a tile fades out over a few pixels.
      paths: [outline(0.35), outline(0.15), outline(-0.05)],
      from: 0.15 + chance(i, 7) * FILL,
      along: (x - 61) / 41 + (z - 18) / 90,
      hot: 0,
    };
  });

  const pointer = { x: -1e4, y: -1e4 };
  function follow(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    Object.assign(pointer, { x: ((event.clientX - box.left) / box.width) * width, y: ((event.clientY - box.top) / box.height) * height });
  }
  addEventListener('pointermove', follow, { passive: true });

  let time = 0;
  const stop = whileVisible(canvas, (step) => {
    time += step;
    fitCanvas(canvas, pen, width, height, 1.5);

    const band = ((time - FILL) % EVERY) * 0.9 - 0.25;

    for (const tile of tiles) {
      const age = time - tile.from;

      // Before it's on, a tile is covered. It flickers once on its way.
      const dark = age < 0 ? 1 : age < 0.05 ? 0.2 : age < 0.1 ? 0.8 : 0;
      if (dark > 0) {
        pen.fillStyle = `rgb(3 14 18 / ${dark * 0.4})`;
        for (const path of tile.paths) pen.fill(path);
        continue;
      }

      const away = Math.hypot(tile.middle[0] - pointer.x, (tile.middle[1] - pointer.y) * 1.3);
      tile.hot = Math.max(Math.max(0, 1 - away / (width * 0.13)), tile.hot - step * 1.6);

      const passing = time > FILL ? Math.exp(-(((tile.along - band) / 0.12) ** 2)) * 0.5 : 0;
      const flash = Math.max(0, 0.9 - (age - 0.1) * 2.4);
      const shine = Math.max(tile.hot * 0.9, passing, flash);
      if (shine < 0.02) continue;

      pen.fillStyle = `rgb(${tile.colour} / ${(shine * 0.34).toFixed(3)})`;
      for (const path of tile.paths) pen.fill(path);
      if (tile.hot > 0.5 || flash > 0.5) {
        pen.fillStyle = `rgb(255 255 255 / ${((Math.max(tile.hot, flash) - 0.5) * 0.4).toFixed(3)})`;
        pen.fill(tile.paths[2]!);
      }
    }
  });

  return () => {
    stop();
    removeEventListener('pointermove', follow);
  };
}
