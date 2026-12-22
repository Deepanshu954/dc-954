// The labels around the board in the header. Each one is a link to its section, joined to
// its part by a plumb line. Positions are percentages of the wide picture.

type Callout = {
  text: string;
  section: string;
  /** Where the line touches the part. */
  part: { x: number; y: number };
  /** Where the line meets the label. The label runs to the left or right from there. */
  label: { x: number; y: number; runs: 'left' | 'right' };
};

export const callouts: Callout[] = [
  { text: 'TinyScale', section: 'tinyscale', part: { x: 55.6, y: 42.2 }, label: { x: 55.6, y: 80, runs: 'right' } },
  { text: 'Sentinel', section: 'sentinel', part: { x: 67.5, y: 14 }, label: { x: 67.5, y: 5, runs: 'left' } },
  { text: 'Mystic India', section: 'mystic-india', part: { x: 84.5, y: 38.5 }, label: { x: 84.5, y: 62, runs: 'right' } },
  { text: 'Problem solving', section: 'problem-solving', part: { x: 33, y: 76 }, label: { x: 33, y: 95, runs: 'right' } },
  { text: 'Timeline', section: 'timeline', part: { x: 5, y: 42 }, label: { x: 5, y: 32, runs: 'right' } },
  { text: 'Contact', section: 'contact', part: { x: 85.3, y: 5 }, label: { x: 87, y: 5, runs: 'right' } },
];
