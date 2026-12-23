import { fitCanvas, whileVisible } from '../while-visible.ts';
import { AHEAD, createScaler, expected, MOST, trafficAt } from './scaler.ts';

/** How many seconds of the past the drawing shows, and how much of its width the past takes. */
const PAST = 16;
const NOW = 0.8;

const EMBER = '#f16621';
const GOLD = '#d69a30';
const ICE = '#b1d9f0';

type Listener = { onHeat: (heat: number) => void; onCopies: (copies: number) => void };

export function playScaling(canvas: HTMLCanvasElement, { onHeat, onCopies }: Listener) {
  const pen = canvas.getContext('2d')!;
  const scaler = createScaler();

  // It starts with a past, so the drawing is never empty, and just before the next rush.
  const history: { time: number; copies: number }[] = [];
  let time = 0;
  let running = 0;

  function decide() {
    const copies = scaler.decide(time, expected(time));
    if (copies === running) return;
    running = copies;
    history.push({ time, copies });
    if (history.length > 40) history.shift();
    onCopies(copies);
  }
  for (; time < 35; time += 0.05) decide();

  return whileVisible(canvas, (step) => {
    time += step;
    decide();
    onHeat(trafficAt(time));

    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    fitCanvas(canvas, pen, width, height);

    const now = width * NOW;
    const floor = height - 1;
    const step1 = (floor - 14) / MOST;
    const x = (at: number) => now + ((at - time) * now) / PAST;
    const y = (load: number) => floor - load * step1 * MOST;

    // The copies: stairs made of one block for each copy.
    history.forEach(({ time: since, copies }, i) => {
      const [left, right] = [Math.max(0, x(since)), history[i + 1] ? x(history[i + 1]!.time) : now];
      if (right <= 0) return;

      for (let copy = 0; copy < copies; copy++) {
        pen.fillStyle = copy % 2 ? '#04252c' : '#052b33';
        pen.fillRect(left, floor - (copy + 1) * step1 + 1, right - left + 0.5, step1 - 1);
      }
    });

    pen.beginPath();
    history.forEach(({ time: since, copies }, i) => {
      const at = Math.max(-10, x(since));
      if (i === 0) pen.moveTo(at, floor - copies * step1);
      else pen.lineTo(at, floor - history[i - 1]!.copies * step1);
      pen.lineTo(at, floor - copies * step1);
    });
    pen.lineTo(now, floor - running * step1);
    pen.strokeStyle = GOLD;
    pen.lineWidth = 2.5;
    pen.stroke();

    // The traffic in front of them.
    const wave = (from: number, to: number) => {
      for (let at = from; at <= to; at += 3) pen.lineTo(at, y(trafficAt(time + ((at - now) * PAST) / now)));
    };
    const shade = pen.createLinearGradient(0, y(1), 0, floor);
    shade.addColorStop(0, 'rgb(255 140 60 / 0.95)');
    shade.addColorStop(1, 'rgb(180 60 10 / 0.25)');
    pen.beginPath();
    pen.moveTo(0, floor);
    wave(0, now);
    pen.lineTo(now, floor);
    pen.fillStyle = shade;
    pen.fill();

    pen.beginPath();
    wave(0, now);
    pen.strokeStyle = EMBER;
    pen.globalAlpha = 0.3;
    pen.lineWidth = 9;
    pen.stroke();
    pen.globalAlpha = 1;
    pen.strokeStyle = '#ffc48f';
    pen.lineWidth = 2.5;
    pen.stroke();

    // What it expects: the same wave, but only as far as it can see.
    pen.beginPath();
    wave(now, Math.min(width, now + (AHEAD * now) / PAST));
    pen.setLineDash([1, 9]);
    pen.lineCap = 'round';
    pen.strokeStyle = ICE;
    pen.lineWidth = 4;
    pen.stroke();
    pen.setLineDash([]);

    // Now.
    const head = y(trafficAt(time));
    pen.fillStyle = 'rgb(255 160 90 / 0.25)';
    pen.beginPath();
    pen.arc(now, head, 15 + Math.sin(time * 5) * 2, 0, 7);
    pen.fill();
    pen.fillStyle = '#fff1dc';
    pen.beginPath();
    pen.arc(now, head, 4.5, 0, 7);
    pen.fill();
  });
}
