# The ready-made 3D

The site loads none of these files. It shows still pictures of this board, taken with the camera in `board/camera`. `reference/demo` shows how to load every file.

| File | What it holds |
| --- | --- |
| `world.glb` | The board city: `Still` (everything that doesn't move), `Glow` (lamps), `Rotor` (fan blades), `Cell` (one battery cell) |
| `world-lite.glb` | The same city with fewer triangles, for phones |
| `world.json` | Names for the landmark numbers, positions of the 700 cells, position of the fan |
| `parts.json` | Every small part: its real name, printed number and position, for inspect mode |
| `car.glb` | The car. `Body`, plus `WheelFL`, `WheelFR`, `WheelRL` and `WheelRR` to steer and spin |
| `board-color.webp`, `board-orm.webp` | The whole board: colour, and a packed map (red: light pulses, green: roughness, blue: metal) |
| `road-color.webp`, `road-orm.webp` | A sharper strip for the main road, z from -12 to 12 |
| `light-on.webp`, `light-standby.webp` | Light on the board in both moods |
| `probe-on.exr`, `probe-standby.exr` | What shiny things reflect, in both moods |
| `ground.png` | Where the car can go. White is open. Four pixels to a unit |
| `CREDITS.md` | Who made what, and the licences |

`-small` versions of the pictures are half the size, for phones.

## How the light is stored

One unit is one millimetre. The board lies flat at height 0, x runs from the gold contacts (-120) to the antenna, z from the top edge (-60) to the bottom.

Each vertex in `world.glb` carries three small colours:

| Attribute | Red, green, blue | Alpha |
| --- | --- | --- |
| `_BASE` | The part's colour | Roughness |
| `_ON` | Light with the machine running | Metalness |
| `_IDLE` | Light on standby | Which landmark it belongs to: an index into `ids` in `world.json` |

Values are square roots, so square them after reading. Light values, and the two `light-` pictures, are then multiplied by `lightScale` (4). `reference/demo/baked-material.js` does all of this.

Because of the landmark numbers, one draw call can still light, dim or hide a single landmark. That is how "Break it" can switch off one database.
