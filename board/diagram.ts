// The plan of TinyScale: its parts, the roads between them, and the way a redirect travels.
// It's drawn twice from the same connections, once wide and once tall for phones.

import type { failures } from '../content/facts.ts';

type Scenario = (typeof failures)[number]['id'];
type PartId = 'visitor' | 'gateway' | 'app1' | 'app2' | 'redis' | 'database1' | 'database2' | 'copy1' | 'copy2' | 'kafka' | 'clicks';
type Point = [x: number, y: number];

/** The middle of a part, and its size. */
export type Part = { label: string; x: number; y: number; w: number; h: number };

export type Drawing = {
  width: number;
  height: number;
  /** How wide the roads are, and how much of each corner is cut off. */
  road: number;
  corner: number;
  flows: 'across' | 'down';
  parts: Record<PartId, Part>;
};

const store = { w: 176, h: 74 };
const small = { w: 78, h: 60 };

export const drawings: Record<'wide' | 'tall', Drawing> = {
  wide: {
    width: 1200,
    height: 540,
    road: 26,
    corner: 28,
    flows: 'across',
    parts: {
      visitor: { label: 'Visitor', x: 78, y: 270, w: 116, h: 60 },
      gateway: { label: 'Gateway', x: 300, y: 270, w: 156, h: 88 },
      app1: { label: 'App server 1', x: 556, y: 140, w: 172, h: 88 },
      app2: { label: 'App server 2', x: 556, y: 400, w: 172, h: 88 },
      redis: { label: 'Redis', x: 842, y: 66, ...store },
      database1: { label: 'Database 1', x: 842, y: 202, ...store },
      database2: { label: 'Database 2', x: 842, y: 338, ...store },
      kafka: { label: 'Kafka', x: 842, y: 474, ...store },
      copy1: { label: 'Its copy', x: 1088, y: 202, ...store, w: 160 },
      copy2: { label: 'Its copy', x: 1088, y: 338, ...store, w: 160 },
      clicks: { label: 'Click counts', x: 1088, y: 474, ...store, w: 160 },
    },
  },

  tall: {
    width: 360,
    height: 566,
    road: 14,
    corner: 16,
    flows: 'down',
    parts: {
      visitor: { label: 'Visitor', x: 180, y: 36, w: 104, h: 40 },
      gateway: { label: 'Gateway', x: 180, y: 136, w: 124, h: 56 },
      app1: { label: 'App server 1', x: 92, y: 256, w: 132, h: 56 },
      app2: { label: 'App server 2', x: 268, y: 256, w: 132, h: 56 },
      redis: { label: 'Redis', x: 48, y: 402, ...small },
      database1: { label: 'Database 1', x: 136, y: 402, ...small },
      database2: { label: 'Database 2', x: 224, y: 402, ...small },
      kafka: { label: 'Kafka', x: 312, y: 402, ...small },
      copy1: { label: 'Its copy', x: 136, y: 518, ...small },
      copy2: { label: 'Its copy', x: 224, y: 518, ...small },
      clicks: { label: 'Click counts', x: 312, y: 518, ...small },
    },
  },
};

const connections: [PartId, PartId][] = [
  ['visitor', 'gateway'],
  ['gateway', 'app1'],
  ['gateway', 'app2'],
  ...(['app1', 'app2'] as const).flatMap((app) =>
    (['redis', 'database1', 'database2', 'kafka'] as const).map((part): [PartId, PartId] => [app, part]),
  ),
  ['database1', 'copy1'],
  ['database2', 'copy2'],
  ['kafka', 'clicks'],
];

export const stoppedParts: Record<Scenario, PartId[]> = {
  none: [],
  redis: ['redis'],
  kafka: ['kafka'],
  app: ['app1'],
  copies: ['copy1', 'copy2'],
};

/** The way the visitor's redirect goes, and where the click is counted afterwards. */
export const routes: Record<Scenario, { redirect: PartId[]; click: PartId[] }> = {
  none: { redirect: ['visitor', 'gateway', 'app1', 'redis'], click: ['app1', 'kafka', 'clicks'] },
  redis: { redirect: ['visitor', 'gateway', 'app1', 'database1'], click: ['app1', 'kafka', 'clicks'] },
  kafka: { redirect: ['visitor', 'gateway', 'app1', 'redis'], click: [] },
  app: { redirect: ['visitor', 'gateway', 'app2', 'redis'], click: ['app2', 'kafka', 'clicks'] },
  copies: { redirect: ['visitor', 'gateway', 'app1', 'redis'], click: ['app1', 'kafka', 'clicks'] },
};

/** Leaves one part, turns halfway, and arrives at the other. */
function pointsBetween({ parts, flows }: Drawing, from: PartId, to: PartId): Point[] {
  const [a, b] = [parts[from], parts[to]];

  if (flows === 'across') {
    const [start, end] = [a.x + a.w / 2, b.x - b.w / 2];
    const turn = (start + end) / 2;
    return [[start, a.y], [turn, a.y], [turn, b.y], [end, b.y]];
  }

  const [start, end] = [a.y + a.h / 2, b.y - b.h / 2];
  const turn = (start + end) / 2;
  return [[a.x, start], [a.x, turn], [b.x, turn], [b.x, end]];
}

/** Turns points into a path with every corner cut at 45 degrees, the way circuit-board traces turn. */
export function roadPath(points: Point[], corner: number): string {
  const steps = points.flatMap((point, i): Point[] => {
    const [before, after] = [points[i - 1], points[i + 1]];
    if (!before || !after) return [point];

    const lengths = [before, after].map(([x, y]) => Math.hypot(x - point[0], y - point[1]));
    const cut = Math.min(corner, ...lengths.map((length) => length / 2));
    if (cut === 0) return [];

    return [before, after].map(([x, y], side): Point => {
      const share = cut / lengths[side]!;
      return [point[0] + (x - point[0]) * share, point[1] + (y - point[1]) * share];
    });
  });

  return `M${steps.map((step) => step.join(' ')).join('L')}`;
}

/** Every road in one path, so they join cleanly where they meet. */
export function allRoads(drawing: Drawing): string {
  const roads = connections.map(([from, to]) => pointsBetween(drawing, from, to));

  // Where a side road joins the middle of a main road, its two cut corners leave a small island.
  // A short straight piece covers it.
  const [line, along] = drawing.flows === 'across' ? [0, 1] : [1, 0];
  const turns = roads.flatMap((road) => road.slice(1, -1));

  const joinsInTheMiddle = (turn: Point) => {
    const onTheSameRoad = turns.filter((other) => other[line] === turn[line]).map((other) => other[along]!);
    return turn[along]! > Math.min(...onTheSameRoad) && turn[along]! < Math.max(...onTheSameRoad);
  };

  const pieces = roads
    .flatMap(([start, first, second, end]) => [[start!, first!], [end!, second!]])
    .filter(([, turn]) => joinsInTheMiddle(turn!));

  return [...roads, ...pieces].map((road) => roadPath(road, drawing.corner)).join('');
}

export function routePath(drawing: Drawing, stops: PartId[]): string {
  const points = stops.slice(1).flatMap((part, i) => pointsBetween(drawing, stops[i]!, part));
  return points.length > 0 ? roadPath(points, drawing.corner) : '';
}
