# How the board pictures were taken

The site shows still pictures of the finished 3D board, and nothing 3D runs on the page. This folder takes the pictures. No page imports it, so it never reaches a visitor.

| File | What it does |
| --- | --- |
| `views.js` | Where the camera stands for each picture, what's sharp, and which lights are on |
| `camera.js` | The camera. It loads the board from `assets/` with the demo's own code, and averages many frames into one clean picture |
| `take.js` | Opens the camera in a browser and saves the pictures in `board/pictures` |

## Take a picture again

You need this only after changing something in `assets/` or in `views.js`. The 3D libraries live with the demo, so install those once:

```bash
npm install --prefix reference/demo
```

The camera uses the browser from the tests. If you've never run those on this computer:

```bash
npx playwright install chromium
```

Then name the pictures you want. Each one needs about three minutes. With no names it takes all twelve:

```bash
node board/camera/take.js mystic-india
```

It prints where some parts land in the picture. If you moved the camera, move what points at those parts too:

| Picture | What points at it |
| --- | --- |
| `board-wide-lit`, `board-wide-standby` | The labels in `board/callouts.ts` |
| `memory-wide`, `memory-tall` | The years in `ui/Timeline.module.css` |
| `skyline-lit`, `skyline-standby` | The antenna's rings in `ui/Contact.module.css` |

The picture for shared links, `app/opengraph-image.jpg`, is a screenshot of the site's own first screen at 1200 by 630, without the buttons and labels.

## Licence

The board contains changed parts from the [KiCad libraries](https://github.com/KiCad/kicad-packages3D). So the pictures are shared under the same licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). That covers the pictures, not the website's code or words. The footer of the site says so too, and that line has to stay.
