// The one layout. It draws the mainboard in the exploded view, the world you drive on,
// the collision shapes, the minimap and the flat drawing on the Spec sheet.
// x runs from the gold contacts (-120) to the antenna (111). z runs from the top edge (-60) to the bottom (60).
export const BOARD = { w: 240, d: 120 };
export const PARTS = [
  { id: 'gate', kind: 'coil', x: -58, z: 0, w: 8, d: 32, h: 16, ref: 'L1', name: 'NGINX' },
  { id: 'app1', kind: 'chip', x: -31, z: -15, w: 13, d: 13, h: 2.6, ref: 'U2', name: 'APP 1' },
  { id: 'app2', kind: 'chip', x: -31, z: 15, w: 13, d: 13, h: 2.6, ref: 'U3', name: 'APP 2' },
  { id: 'core', kind: 'cpu', x: -3, z: 0, w: 27, d: 27, h: 4.2, ref: 'U1', name: 'TINYSCALE' },
  { id: 'redis', kind: 'chip', x: 24, z: 0, w: 11, d: 15, h: 2.4, ref: 'U4', name: 'REDIS' },
  { id: 's1p', kind: 'cap', x: 16, z: -31, r: 5.2, h: 15, ref: 'C1', name: 'SHARD 1' },
  { id: 's1r', kind: 'cap', x: 29, z: -31, r: 4.2, h: 11, ref: 'C2', name: 'REPLICA' },
  { id: 's2p', kind: 'cap', x: 16, z: 31, r: 5.2, h: 15, ref: 'C3', name: 'SHARD 2' },
  { id: 's2r', kind: 'cap', x: 29, z: 31, r: 4.2, h: 11, ref: 'C4', name: 'REPLICA' },
  { id: 'sink', kind: 'sink', x: 72, z: -33, w: 34, d: 30, h: 13, ref: 'HS1', name: 'SENTINEL' },
  { id: 'disp', kind: 'disp', x: 82, z: 32, w: 44, d: 30, h: 1.4, ref: 'DS1', name: 'MYSTIC INDIA' },
  { id: 'mem23', kind: 'ram', x: -84, z: -52, w: 44, d: 3, h: 9, ref: 'M23', name: '2023' },
  { id: 'mem24', kind: 'ram', x: -84, z: -44.5, w: 44, d: 3, h: 9, ref: 'M24', name: '2024' },
  { id: 'mem25', kind: 'ram', x: -84, z: -37, w: 44, d: 3, h: 9, ref: 'M25', name: '2025' },
  { id: 'mem26', kind: 'ram', x: -84, z: -29.5, w: 44, d: 3, h: 9, ref: 'M26', name: '2026' },
  { id: 'mem27', kind: 'slot', x: -84, z: -22, w: 44, d: 3, h: 2, ref: 'M27', name: 'OPEN' },
  { id: 'arena', kind: 'arena', x: -80, z: 36, w: 44, d: 32, h: 3, ref: 'BT1', name: '700 CELLS' },
  { id: 'ant', kind: 'ant', x: 111, z: 0, r: 3, h: 26, ref: 'ANT1', name: 'TRANSMIT' },
];
// Roads: 45 degree corners only, the way real board traces are routed.
// At the processor the main road splits, runs round both sides and joins again.
export const ROADS = [
  // arrivals: contacts to the processor
  { w: 9, main: true, p: [[-120, 0], [-19, 0]] },
  // departures: Redis to the antenna
  { w: 9, main: true, p: [[31, 0], [111, 0]] },
  // round the processor, left side
  { w: 5, p: [[-24.6, 0], [-21.6, -3], [-21.6, -18], [-18.6, -21], [30.6, -21], [33.6, -18], [33.6, -3], [36.6, 0]] },
  // round the processor, right side
  { w: 5, p: [[-24.6, 0], [-21.6, 3], [-21.6, 18], [-18.6, 21], [30.6, 21], [33.6, 18], [33.6, 3], [36.6, 0]] },
  // the Redis shortcut
  { w: 5, p: [[15.6, -21], [15.6, 21]] },
  // to shard 1
  { w: 5, p: [[2, -21], [9, -28]] },
  // to shard 2
  { w: 5, p: [[2, 21], [9, 28]] },
  // to app server 1
  { w: 5, p: [[-52, 0], [-46, -6], [-46, -9], [-40, -15], [-37, -15]] },
  // to app server 2
  { w: 5, p: [[-52, 0], [-46, 6], [-46, 9], [-40, 15], [-37, 15]] },
  // to Sentinel
  { w: 5, p: [[42, 0], [50, -8], [50, -28], [55, -33]] },
  // to Mystic India
  { w: 5, p: [[42, 0], [50, 8], [50, 27], [55, 32], [60, 32]] },
  // down to the back road
  { w: 5, p: [[50, 27], [50, 45], [57, 52]] },
  // the back road, Cells to Mystic India
  { w: 7, p: [[-55, 52], [102, 52]] },
  // to Memory
  { w: 5, p: [[-74, 0], [-68, -6], [-68, -14], [-62, -20], [-58, -20]] },
  // to Cells
  { w: 5, p: [[-74, 0], [-68, 6], [-68, 14], [-74, 20], [-74, 22]] },
];
// The cooling layer hangs above the board. Seen from the road, its fan is the sun.
export const OVERHEAD = {
  fan: { x: 69, z: 0, y: 62, r: 45, h: 12, blades: 7 },
  pipes: [{ z: -31 }, { z: 0 }, { z: 31 }].map((p) => ({ ...p, y: 75, r: 2.1 })),
};
