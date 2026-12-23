// The parts of the board that light up one by one, with their places in the model. x runs along the board, z across it.

/** 35 rows of 20 cells. Their lights sit on top, 3.06 above the board. */
export const cellPlaces = Array.from({ length: 700 }, (_, i) => ({
  x: -100.59 + (i % 35) * 1.2112,
  z: 50.44 - Math.floor(i / 35) * 1.52,
}));

export const CELL_HEIGHT = 3.06;

/** The display has room for 40 tiles and shows 37, one for each state and territory in the site's own data. */
const display = ['rborgrrg', 'gryoygor', 'rgoyoygr', 'obgrgorg', 'brygo...'];

export type TileColour = 'r' | 'b' | 'o' | 'g' | 'y';

/** The middle of every tile, and its colour. A tile is 4.8 long and 5 wide. */
export const tilePlaces = display.flatMap((row, j) =>
  [...row].flatMap((colour, i) => (colour === '.' ? [] : [{ x: 63.9 + i * 5.175, z: 21.05 + j * 5.475, colour: colour as TileColour }])),
);

export const TILE = { long: 4.8, wide: 5, height: 1.53 };
