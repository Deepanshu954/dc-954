// Draws the stream: a dot with a short tail for every redirect, and for the click that is counted behind it.

import { type Drawing, type PartId, type Scenario, stoppedParts, wayThrough } from '../../board/diagram.ts';
import { fitCanvas, whileVisible } from '../while-visible.ts';
import { createTimetable, type Departure } from './timetable.ts';

/** How much of the drawing a dot passes in a second, as a share of its longer side. */
const SPEED = 0.46;

const EMBER = '#ff7a33';
const ICE = '#a9dcf5';

// Redirects keep to one side of the road and clicks to the other: the middle of the lane, and how far it reaches.
const REDIRECTS = [-0.34, 0.5] as const;
const CLICKS = [0.5, 0.36] as const;

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number };
type Flash = { part: PartId; age: number };
type Way = ReturnType<typeof wayThrough>;

export function playStream(canvas: HTMLCanvasElement, drawing: Drawing, first: Scenario, onArrival: (arrived: number) => void) {
  const pen = canvas.getContext('2d')!;
  const speed = SPEED * Math.max(drawing.width, drawing.height);
  const lane = drawing.road * 0.4;
  const tail = drawing.road * 0.16;

  const timetable = createTimetable(first);
  const ways = new Map<string, Way>();
  const onTheRoad = new Set<Departure>();
  let sparks: Spark[] = [];
  let flashes: Flash[] = [];

  let time = 0;
  let arrived = 0;
  let stopped = stoppedParts[first];

  function wayOf(stops: PartId[]): Way {
    const key = stops.join();
    const known = ways.get(key) ?? wayThrough(drawing, stops);
    ways.set(key, known);
    return known;
  }

  // ---------- one frame ----------

  /** Adds one dot to the dots that are drawn next. */
  function addDot(way: Way, at: number, aside: number, [middle, reach]: readonly [number, number]) {
    const place = way.at(at);
    if (!place) return;

    const { x, y, dx, dy } = place;
    const side = (middle + aside * reach) * lane;
    pen.moveTo(x - dy * side, y + dx * side);
    pen.lineTo(x - dy * side - dx * tail, y + dx * side - dy * tail);
  }

  /** Twice the same dots: wide and faint for the glow, then small and bright. */
  function glow(colour: string) {
    pen.strokeStyle = colour;
    pen.globalAlpha = 0.12;
    pen.lineWidth = drawing.road * 0.34;
    pen.stroke();
    pen.globalAlpha = 1;
    pen.lineWidth = drawing.road * 0.095;
    pen.stroke();
  }

  function drawTraffic() {
    pen.beginPath();
    for (const { time: left, redirect, aside } of onTheRoad) addDot(wayOf(redirect.stops), (time - left) * speed, aside, REDIRECTS);
    glow(EMBER);

    pen.beginPath();
    for (const { time: left, redirect, click, aside } of onTheRoad) {
      if (!click) continue;
      // The click sets off when the redirect has reached the app server.
      const untilServer = wayOf(redirect.stops.slice(0, 3)).length;
      addDot(wayOf(click.stops), (time - left) * speed - untilServer, aside, CLICKS);
    }
    glow(ICE);
  }

  /** What happens when a part goes down: it lights up once more, and sparks fly. */
  function drawFailure(step: number) {
    flashes = flashes.filter((flash) => (flash.age += step) < 0.5);
    sparks = sparks.filter((spark) => (spark.age += step) < spark.life);

    for (const { part, age } of flashes) {
      const { x, y, w, h } = drawing.parts[part];
      const grown = drawing.road * 0.9 * (age / 0.5) ** 0.5;
      pen.strokeStyle = '#ffd2a8';
      pen.globalAlpha = (1 - age / 0.5) ** 2;
      pen.lineWidth = drawing.road * 0.16;
      pen.strokeRect(x - w / 2 - grown, y - h / 2 - grown, w + grown * 2, h + grown * 2);
    }

    for (const spark of sparks) {
      spark.vy += drawing.height * 1.3 * step;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;

      // Hot and white at first, then ember, and always a little line in the direction it flies.
      const left = 1 - spark.age / spark.life;
      pen.strokeStyle = left > 0.7 ? '#fff1dc' : left > 0.4 ? '#ffb066' : EMBER;
      pen.globalAlpha = Math.min(1, left * 1.6);
      pen.lineWidth = drawing.road * 0.11 * (0.4 + left);
      pen.beginPath();
      pen.moveTo(spark.x, spark.y);
      pen.lineTo(spark.x - spark.vx * 0.026, spark.y - spark.vy * 0.026);
      pen.stroke();
    }
  }

  function advance(step: number) {
    for (const departure of timetable.leaving(time, time + step)) onTheRoad.add(departure);
    time += step;

    const before = arrived;
    for (const departure of onTheRoad) {
      const { redirect, click } = departure;
      const gone = (time - departure.time) * speed;
      const length = wayOf(redirect.stops).length;
      if (gone >= length && gone - step * speed < length) arrived++;

      const last = click ? wayOf(redirect.stops.slice(0, 3)).length + wayOf(click.stops).length : length;
      if (gone > Math.max(last, length)) onTheRoad.delete(departure);
    }
    if (arrived !== before) onArrival(arrived);
  }

  const stop = whileVisible(canvas, (step) => {
    advance(step);

    fitCanvas(canvas, pen, drawing.width, drawing.height);
    pen.globalCompositeOperation = 'lighter';
    pen.lineCap = 'round';
    drawTraffic();
    drawFailure(step);
    pen.globalAlpha = 1;
  });

  function change(scenario: Scenario) {
    timetable.change(scenario, time);

    // Whatever goes down now goes down with a bang.
    for (const part of stoppedParts[scenario].filter((down) => !stopped.includes(down))) {
      const { x, y, w, h } = drawing.parts[part];
      flashes.push({ part, age: 0 });
      for (let i = 0; i < 48; i++) {
        const angle = -Math.PI * Math.random();
        const force = drawing.height * (0.15 + Math.random() * 0.6);
        sparks.push({
          x: x + (Math.random() - 0.5) * w,
          y: y - h / 2,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          age: 0,
          life: 0.45 + Math.random() * 0.75,
        });
      }
    }
    stopped = stoppedParts[scenario];
  }

  return { change, stop };
}
