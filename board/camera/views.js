// Where the camera stands for each picture on the site. Distances are the board's own units: it's 240 wide and 120 deep.
//
// eye, target, fov   where the camera is, what it looks at, and how wide it sees
// focus, lens        what is sharp, and how soft everything else gets
// lights             how far the light reaches around each landmark, in the order camera.js lists them
// spots              places on the board. take.js prints where they land in the picture, in percent,
//                    for the labels in board/callouts.ts and the styles of the timeline and the contact form
// widths, quality    the files that get saved

const wholeBoard = {
  tinyscale: [-3, 1, 13],
  sentinel: [72, 13, -33],
  mysticIndia: [82, 1.4, 47],
  problemSolving: [-59, 3, 44],
  timeline: [-84, 9.4, -37],
  contact: [111, 26, 0],
};

/** Far enough for the light to reach every corner of the board. */
const everything = new Array(6).fill(420);

const memorySlots = Object.fromEntries([2023, 2024, 2025, 2026, 2027].map((year, i) => [year, [-108.2, 0.3, -52 + 7.5 * i]]));

const boardWide = {
  width: 2560,
  height: 1440,
  fov: 24,
  eye: [-146, 92, 188],
  target: [6, -10, -1],
  focus: [-3, 4, 0],
  lens: 1.4,
  lights: everything,
  spots: wholeBoard,
  widths: [2560, 1600],
};

const boardTall = {
  width: 1200,
  height: 1600,
  fov: 45,
  eye: [-172, 92, 0],
  target: [-28, -7, 0],
  focus: [-10, 4, 0],
  lens: 1.1,
  lights: everything,
  widths: [1200, 800],
};

const memory = { lens: 0.45, lights: [90, 0, 0, 60, 0, 0], bloom: 0.5, surroundings: 0.6, boost: 0.95, spots: memorySlots };

const memoryWide = {
  ...memory,
  width: 2240,
  height: 1180,
  fov: 34.651,
  eye: [-140, 17, -33.25],
  target: [-82.345, 0.389, -33.25],
  focus: [-108, 6, -33.25],
  shadeFoot: 0.4,
  widths: [2240, 1200],
};

const memoryTall = {
  ...memory,
  width: 1000,
  height: 800,
  fov: 43.158,
  eye: [-142, 20, -37],
  target: [-84.333, 3.431, -37],
  focus: [-108, 6, -37],
  shadeFoot: 0.36,
  widths: [1000],
};

const skyline = {
  width: 2240,
  height: 1446,
  fov: 36.134,
  eye: [156, 11, 30],
  target: [98.125, 12.538, 14.25],
  focus: [111, 12, 0],
  lens: 0.8,
  surroundings: 1.2,
  // Keeps the studio lights' reflections off the gold thread, which would look white.
  turnSurroundings: 120,
  spots: { tip: [111, 26.6, 0] },
  widths: [2240, 1200],
};

const standby = { lights: [0, 0, 0, 0, 0, 0], isStandby: true };

const sentinel = {
  width: 1600,
  height: 1200,
  fov: 27,
  eye: [116, 40, 36],
  target: [72, 5.5, -32],
  focus: [80, 12, -20],
  lens: 0.6,
  lights: [60, 70, 0, 0, 34, 26],
  surroundings: 0.9,
  widths: [1600, 900],
};

const cells = {
  width: 1600,
  height: 1200,
  fov: 30,
  eye: [-128, 30, 86],
  target: [-78, 0, 36],
  focus: [-86, 3, 42],
  lens: 0.9,
  lights: [60, 0, 60, 34, 0, 0],
  widths: [1600, 900],
};

export const views = {
  'board-wide-lit': boardWide,
  'board-wide-standby': { ...boardWide, ...standby, quality: 70 },
  'board-tall-lit': boardTall,
  'board-tall-standby': { ...boardTall, ...standby, quality: 70 },

  'tinyscale-lit': {
    width: 2240,
    height: 960,
    fov: 36,
    eye: [-52, 21, -5],
    target: [0, 2.5, 0],
    focus: [-16, 4, 0],
    lens: 0.6,
    lights: [84, 30, 0, 0, 30, 0],
    surroundings: 0.75,
    widths: [2240, 1200],
  },

  // Hard at work, and so hot that it glows.
  'sentinel-lit': { ...sentinel, heat: 1 },
  'sentinel-standby': { ...sentinel, ...standby },

  'mystic-india': {
    width: 1600,
    height: 1200,
    fov: 24,
    eye: [41, 45, 92],
    target: [78.2, 0, 30.2],
    focus: [80, 1, 34],
    lens: 0.55,
    lights: [60, 40, 0, 0, 60, 26],
    surroundings: 0.9,
    widths: [1600, 900],
  },

  // The page lights the cells one by one, so it needs all of them dark and all of them lit.
  'cells-lit': { ...cells, cells: 'all' },
  'cells-dark': { ...cells, cells: 'none' },

  // The five memory slots, from the edge of the board. The gold contacts in front are shaded, or they'd burn out.
  'memory-wide-lit': memoryWide,
  'memory-wide-standby': { ...memoryWide, ...standby },
  'memory-tall-lit': memoryTall,
  'memory-tall-standby': { ...memoryTall, ...standby },

  // With every light on, the white parts would burn out. So the light is lower and very bright spots are held back.
  'skyline-lit': { ...skyline, lights: [260, 260, 260, 260, 260, 260], boost: 0.6, brightest: 2.2 },
  'skyline-standby': { ...skyline, ...standby, boost: 0.95, quality: 76 },
};
