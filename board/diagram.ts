// The plan of TinyScale: its parts, the roads between them, and the way a redirect travels.
// It's drawn twice from the same connections, once wide and once tall for phones.

import type { failures } from '../content/facts.ts';

export type Scenario = (typeof failures)[number]['id'];
export type PartId = 'visitor' | 'gateway' | 'app1' | 'app2' | 'redis' | 'database1' | 'database2' | 'copy1' | 'copy2' | 'kafka' | 'clicks';
type Point = [x: number, y: number];
type Stretch = [start: Point, end: Point];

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
const small = { w: 74, h: 60 };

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
      app1: { label: 'App server 1', x: 556, y: 140, w: 192, h: 88 },
      app2: { label: 'App server 2', x: 556, y: 400, w: 192, h: 88 },
      redis: { label: 'Redis', x: 842, y: 66, ...store },
      database1: { label: 'Database 1', x: 842, y: 202, ...store },
      database2: { label: 'Database 2', x: 842, y: 338, ...store },
      kafka: { label: 'Kafka', x: 842, y: 474, ...store },
      copy1: { label: 'Its copy', x: 1088, y: 202, ...store },
      copy2: { label: 'Its copy', x: 1088, y: 338, ...store },
      clicks: { label: 'Click counts', x: 1088, y: 474, ...store },
    },
  },

  tall: {
    width: 360,
    height: 566,
    road: 14,
    corner: 14,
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

/** The parts that do more while another one is stopped. */
export const takesOver: Partial<Record<PartId, Scenario>> = { app2: 'app', database1: 'redis', database2: 'redis' };

/** The way the visitor's redirect goes, and where the click is counted afterwards. */
export const routes: Record<Scenario, { redirect: PartId[]; click: PartId[] }> = {
  none: { redirect: ['visitor', 'gateway', 'app1', 'redis'], click: ['app1', 'kafka', 'clicks'] },
  redis: { redirect: ['visitor', 'gateway', 'app1', 'database1'], click: ['app1', 'kafka', 'clicks'] },
  kafka: { redirect: ['visitor', 'gateway', 'app1', 'redis'], click: [] },
  app: { redirect: ['visitor', 'gateway', 'app2', 'redis'], click: ['app2', 'kafka', 'clicks'] },
  copies: { redirect: ['visitor', 'gateway', 'app1', 'redis'], click: ['app1', 'kafka', 'clicks'] },
};

/** One way that traffic takes, and which share of it does. */
export type Flow = { kind: 'redirect' | 'click'; stops: PartId[]; share: number };

/** Where all of the traffic goes. The gateway splits it evenly between the app servers that are up. */
export function flowsOf(scenario: Scenario): Flow[] {
  const isUp = (part: PartId) => !stoppedParts[scenario].includes(part);

  const servers = (['app1', 'app2'] as const).filter(isUp);
  // Redirects read Redis first. Without it, every link is in one of the two databases.
  const sources: PartId[] = isUp('redis') ? ['redis'] : ['database1', 'database2'];

  const redirects = servers.flatMap((server) =>
    sources.map((source): Flow => ({ kind: 'redirect', stops: ['visitor', 'gateway', server, source], share: 1 / servers.length / sources.length })),
  );
  const clicks = servers.map((server): Flow => ({ kind: 'click', stops: [server, 'kafka', 'clicks'], share: 1 / servers.length }));

  return isUp('kafka') ? [...redirects, ...clicks] : redirects;
}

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

/** Cuts every corner at 45 degrees, the way circuit-board traces turn. */
function cutCorners(points: Point[], corner: number): Point[] {
  return points.flatMap((point, i): Point[] => {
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
}

const toPath = (points: Point[]) => `M${points.map((point) => point.join(' ')).join('L')}`;

export const roadPath = (points: Point[], corner: number): string => toPath(cutCorners(points, corner));

const allConnections = (drawing: Drawing) => connections.map(([from, to]) => pointsBetween(drawing, from, to));

/** Which of x and y runs along the way a redirect travels, and which runs beside it. */
const axes = ({ flows }: Drawing) => (flows === 'across' ? ([0, 1] as const) : ([1, 0] as const));

/** Every road, plus the short straight pieces that close the gaps where roads meet. */
function roadsOf(drawing: Drawing): Point[][] {
  const { corner } = drawing;
  const [along, beside] = axes(drawing);
  const roads = allConnections(drawing);

  // Roads that turn on the same line share it. There they are one main road, and the others join it from the side.
  const turning = roads.filter(([, first, second]) => first![beside] !== second![beside]);
  const sharing = Map.groupBy(turning, ([, first]) => first![along]);

  const pieces = [...sharing].flatMap(([line, group]) => {
    const onTheLine = group
      .flatMap((road) => cutCorners(road, corner))
      .filter((point) => point[along] === line)
      .sort((a, b) => a[beside] - b[beside]);
    const [start, end] = [onTheLine[0]!, onTheLine.at(-1)!];

    // Where a side road joins, its two cut corners leave a small island. Running it straight on covers that.
    const sideRoads = group
      .flatMap(([from, first, second, to]) => [[from!, first!], [to!, second!]])
      .filter(([, joint]) => joint![beside] > start[beside] && joint![beside] < end[beside]);

    return [[start, end], ...sideRoads];
  });

  return [...roads.map((road) => cutCorners(road, corner)), ...pieces];
}

/** Every road in one path, so they join cleanly where they meet. */
export const allRoads = (drawing: Drawing): string => roadsOf(drawing).map(toPath).join('');

export function routePath(drawing: Drawing, stops: PartId[]): string {
  const points = stops.slice(1).flatMap((part, i) => pointsBetween(drawing, stops[i]!, part));
  return points.length > 0 ? roadPath(points, drawing.corner) : '';
}

/** The same way, as something you can ask for a place. Inside a part there is none, because nobody can see it there. */
export function wayThrough(drawing: Drawing, stops: PartId[]) {
  const legs = stops.slice(1).map((part, i) => cutCorners(pointsBetween(drawing, stops[i]!, part), drawing.corner));
  const stretches: { from: number; start: Point; dx: number; dy: number; isInside: boolean }[] = [];
  let length = 0;

  legs.forEach((leg, i) => {
    const entry = legs[i - 1]?.at(-1);
    const points = entry ? [entry, ...leg] : leg;

    points.slice(1).forEach((end, k) => {
      const start = points[k]!;
      const size = Math.hypot(end[0] - start[0], end[1] - start[1]);
      if (size === 0) return;

      stretches.push({ from: length, start, dx: (end[0] - start[0]) / size, dy: (end[1] - start[1]) / size, isInside: Boolean(entry) && k === 0 });
      length += size;
    });
  });

  function at(way: number) {
    if (way < 0 || way > length) return null;

    const { from, start, dx, dy, isInside } = stretches.findLast((stretch) => stretch.from <= way)!;
    return isInside ? null : { x: start[0] + dx * (way - from), y: start[1] + dy * (way - from), dx, dy };
  }

  return { length, at };
}

const stretchesOf = (roads: Point[][]) => roads.flatMap((points) => points.slice(1).map((to, i): Stretch => [points[i]!, to]));

function distanceTo(stretches: Stretch[], [x, y]: Point): number {
  const distances = stretches.map(([[startX, startY], [endX, endY]]) => {
    const [stepX, stepY] = [endX - startX, endY - startY];

    // How much of the way along the stretch its nearest point is.
    const share = ((x - startX) * stepX + (y - startY) * stepY) / (stepX ** 2 + stepY ** 2);
    const nearest = Math.min(Math.max(share, 0), 1);

    return Math.hypot(x - startX - stepX * nearest, y - startY - stepY * nearest);
  });

  return Math.min(...distances);
}

/** How far a point is from the middle of the nearest road. */
export const distanceToRoads = (drawing: Drawing, point: Point): number => distanceTo(stretchesOf(roadsOf(drawing)), point);

/** Where the small gold holes go: along both sides of the roads, clear of other roads and of the parts. */
export function holesBeside(drawing: Drawing): Point[] {
  const { width, height, road, parts } = drawing;
  const [fromTheMiddle, apart] = [road * 0.8, road * 0.46];
  const [along] = axes(drawing);

  const roads = roadsOf(drawing);
  const stretches = stretchesOf(roads);
  const halfway = [...new Set(allConnections(drawing).map(([, turn]) => turn![along]))];

  const besideStretch = ([[startX, startY], [endX, endY]]: Stretch): Point[] => {
    const length = Math.hypot(endX - startX, endY - startY);
    const [x, y] = [(endX - startX) / length, (endY - startY) / length];

    // Count from halfway between two parts, or from the middle of the drawing. That way both sides match,
    // and roads that share a stretch agree. A cut corner belongs to one road, so it counts from its own middle.
    const middle: Point = [(startX + endX) / 2, (startY + endY) / 2];
    if (x === 0 || y === 0) {
      const nearest = halfway.reduce((a, b) => (Math.abs(b - middle[along]) < Math.abs(a - middle[along]) ? b : a));
      [middle[0], middle[1]] = along === 0 ? [nearest, height / 2] : [width / 2, nearest];
    }

    const toTheMiddle = (middle[0] - startX) * x + (middle[1] - startY) * y;
    const first = ((toTheMiddle % apart) + apart) % apart;

    return Array.from({ length: Math.floor((length - first) / apart) + 1 }, (_, i) => first + i * apart).flatMap((way) =>
      [fromTheMiddle, -fromTheMiddle].map((side): Point => [startX + x * way - y * side, startY + y * way + x * side]),
    );
  };

  // One more hole on the outside of every bend, where the straight rows leave a gap.
  const outsideBends = roads.flatMap((points) =>
    points.slice(1, -1).map(([x, y], i): Point => {
      const [before, after] = [points[i]!, points[i + 2]!].map((next) => {
        const length = Math.hypot(x - next[0], y - next[1]);
        return [(x - next[0]) / length, (y - next[1]) / length] as const;
      });
      const [outX, outY] = [before![0] + after![0], before![1] + after![1]];
      const reach = fromTheMiddle / Math.hypot(outX, outY);

      return [x + outX * reach, y + outY * reach];
    }),
  );

  const isStraight = ([start, end]: Stretch) => start[0] === end[0] || start[1] === end[1];
  const candidates = [
    ...stretches.filter(isStraight).flatMap(besideStretch),
    ...stretches.filter((stretch) => !isStraight(stretch)).flatMap(besideStretch),
    ...outsideBends,
  ];

  const holes: Point[] = [];

  for (const hole of candidates) {
    const clearOfParts = Object.values(parts).every(
      ({ x, y, w, h }) => Math.abs(hole[0] - x) > w / 2 + road * 0.15 || Math.abs(hole[1] - y) > h / 2 + road * 0.15,
    );
    const clearOfHoles = holes.every(([x, y]) => Math.hypot(hole[0] - x, hole[1] - y) > apart * 0.7);
    const clearOfRoads = distanceTo(stretches, hole) > fromTheMiddle - 0.01;

    if (clearOfParts && clearOfHoles && clearOfRoads) holes.push(hole);
  }

  return holes;
}

const [pin, gap] = [5, 6];

/** How far the pins stick out of a part. */
export const pinDepth = (road: number): number => road * 0.23;

/** A row of pins along one side of a part: as many whole ones as fit, around the middle. */
export function pinRow(middle: number, side: number): { from: number; to: number; dash: [pin: number, gap: number] } {
  const pins = Math.floor((side - 22 + gap) / (pin + gap));
  const half = (pins * (pin + gap) - gap) / 2;

  return { from: middle - half, to: middle + half, dash: [pin, gap] };
}
