# How the board was photographed and filmed

The site shows pictures and films of the finished 3D board, and nothing 3D runs on the page. This folder makes them. No page imports it, except for one thing: `views.js` also tells the page where each part is in a picture.

| File | What it does |
| --- | --- |
| `views.js` | Where the camera stands for each picture, what's sharp, and which lights are on |
| `films.js` | Films from a camera that stands still: the power comes on, traffic runs in a loop, or only its lights on black |
| `ride.js` | The way of the camera in the ride |
| `scene.js`, `traffic.js` | The board, loaded from `assets/` with the demo's own code, and everything that moves on it |
| `camera.js` | The camera. It averages many frames into one clean picture |
| `studio.js` | Opens the camera in a browser |
| `take.js`, `film.js` | Save the pictures in `board/pictures` and the films in `public/films` |

## Before the first time

The 3D libraries live with the demo:

```bash
npm install --prefix reference/demo
```

The camera uses the browser from the tests:

```bash
npx playwright install chromium
```

Films also need [ffmpeg](https://ffmpeg.org).

## Take a picture again

You need this only after changing something in `assets/` or in `views.js`. Name the pictures you want. Each one needs about three minutes:

```bash
node board/camera/take.js mystic-india
```

Add `--draft` for a rough one in a few seconds. It prints where some parts land in the picture. If you moved the camera, move what points at those parts too:

| Picture | What points at it |
| --- | --- |
| `board-wide-lit`, `board-wide-standby` | The labels in `board/callouts.ts` |
| `memory-wide-lit`, `memory-tall-lit` | The years in `ui/Timeline.module.css` |
| `skyline-lit`, `skyline-standby` | The antenna in `ui/Contact.module.css` |

The cells and tiles need nothing: `board/lens.ts` works out where they are.

## Film something again

```bash
node board/camera/film.js header-on-wide
```

A film takes 5 to 15 minutes. Every frame is kept in `.frames`, so a film that was interrupted goes on where it stopped. Delete the frames of a film to make it anew. To try something out, draw a few small ones:

```bash
node board/camera/film.js ride-wide --draft --only 0,60,120
```

If you changed what a still picture looks like, film what lies on top of it again as well. The header's films begin and end on `board-wide` and `board-tall`, and so does the ride.

The picture for shared links, `app/opengraph-image.jpg`, is a screenshot of the site's own first screen at 1200 by 630, without the buttons and labels.

## Licence

The board contains changed parts from the [KiCad libraries](https://github.com/KiCad/kicad-packages3D). So the pictures and films are shared under the same licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). That covers the pictures and films, not the website's code or words. The footer of the site says so too, and that line has to stay.
