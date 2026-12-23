import { views } from '../../board/camera/views.js';
import { CELL_HEIGHT, cellPlaces } from '../../board/grids.ts';
import { lensOf } from '../../board/lens.ts';
import { chance } from '../stream/timetable.ts';
import { fitCanvas, whileVisible } from '../while-visible.ts';

/** How long it takes until all cells are lit, in seconds. */
const FILL = 2.6;

/** How far the pointer's glow reaches, as a share of the picture's width. */
const REACH = 0.085;

/** A soft round spot, solid in the middle. */
function createSpot(colour: string) {
  const spot = Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
  const pen = spot.getContext('2d')!;
  const shade = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  shade.addColorStop(0, `rgb(${colour} / 1)`);
  shade.addColorStop(0.5, `rgb(${colour} / 0.92)`);
  shade.addColorStop(1, `rgb(${colour} / 0)`);
  pen.fillStyle = shade;
  pen.fillRect(0, 0, 32, 32);
  return spot;
}

export function playCells(canvas: HTMLCanvasElement, lit: HTMLImageElement, onCount: (lit: number) => void) {
  const pen = canvas.getContext('2d')!;
  const view = views['cells-lit'];
  const [width, height] = [view.width, view.height];
  const land = lensOf(view);
  const [mask, heat] = [createSpot('255 255 255'), createSpot('255 176 110')];

  const cells = cellPlaces.map(({ x, z }, i) => {
    const { x: left, y: top, unit, blur } = land([x, CELL_HEIGHT, z]);
    const radius = (0.62 * unit + blur) * width;

    // They light up from the near corner to the far one, a little out of step.
    const turn = ((x + 100.6) / 41.2) * 0.62 + ((50.5 - z) / 29) * 0.28 + chance(i, 5) * 0.1;
    // Seen at an angle, a round light is an ellipse.
    return { x: left * width, y: top * height, radius, flat: radius * 0.62, from: turn * FILL, wave: x * 0.21 - z * 0.16, hot: 0 };
  });

  const pointer = { x: -1e4, y: -1e4 };
  function follow(event: PointerEvent) {
    const { left, top, width: shownWidth, height: shownHeight } = canvas.getBoundingClientRect();
    Object.assign(pointer, { x: ((event.clientX - left) / shownWidth) * width, y: ((event.clientY - top) / shownHeight) * height });
  }
  addEventListener('pointermove', follow, { passive: true });

  let [time, counted] = [0, -1];

  const stop = whileVisible(canvas, (step) => {
    if (!lit.complete || lit.naturalWidth === 0) return;
    time += step;
    fitCanvas(canvas, pen, width, height, 1.5);

    // First a mask with a spot for every cell, as bright as the cell. Then the lit picture, only where the mask is.
    let count = 0;
    for (const cell of cells) {
      const age = time - cell.from;
      if (age <= 0) continue;
      count++;

      const near = 1 - Math.hypot(cell.x - pointer.x, (cell.y - pointer.y) * 1.5) / (REACH * width);
      // Quick to heat up, slow to cool down.
      cell.hot = Math.max(near > 0 ? Math.min(1, near * 1.8) : 0, cell.hot - step * 1.4);

      const breath = 0.66 + 0.34 * Math.sin(cell.wave - time * 2.1);
      pen.globalAlpha = Math.min(1, age * 5) * Math.max(cell.hot, age < 0.5 ? 1 : breath);
      pen.drawImage(mask, cell.x - cell.radius, cell.y - cell.flat, cell.radius * 2, cell.flat * 2);
    }
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-in';
    pen.drawImage(lit, 0, 0, width, height);

    // Every lit cell glows a little, more on the crest of the wave. A new one flashes, and the pointer heats them up.
    pen.globalCompositeOperation = 'lighter';
    for (const cell of cells) {
      const age = time - cell.from;
      if (age <= 0) continue;
      const crest = Math.max(0, Math.sin(cell.wave - time * 2.1)) ** 3;
      const glow = Math.max(1 - age * 3.2, cell.hot * 0.75, 0.05 + crest * 0.28);
      const size = 1 + glow * 0.9;
      pen.globalAlpha = glow * 0.85;
      pen.drawImage(heat, cell.x - cell.radius * size, cell.y - cell.flat * size, cell.radius * 2 * size, cell.flat * 2 * size);
    }
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-over';

    if (count !== counted) onCount((counted = count));
  });

  return () => {
    stop();
    removeEventListener('pointermove', follow);
  };
}
