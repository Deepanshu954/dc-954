# DC-954

My portfolio: one page, styled like the data sheet of a circuit board that powers on, carries traffic and takes you along with one redirect. Built with Next.js. The board was filmed in advance, so nothing 3D runs in the browser.

**Online at [deepanshu954.onrender.com](https://deepanshu954.onrender.com)**

![The first screen: my name in wide letters over a dark circuit board with lit gold roads](app/opengraph-image.jpg)

## Run it

You need Node 22.18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

## Check it

These test the facts, the email the contact form writes, the ride and the drawings:

```bash
npm test
```

These open the finished build in a real browser. The first time, get the browser with `npx playwright install chromium`.

```bash
npm run build && npm run test:browser
```

## Put it online

The build turns the whole site into plain files in `out/`, so any host that serves files will do. It's a free static site on [Render](https://dashboard.render.com), built from `main`:

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npm run build` |
| Publish directory | `out` |

It needs no keys and no other settings. If the address ever changes, change `site.address` in `content/facts.ts` too.

## What's in here

| Item | What it is |
| --- | --- |
| `content/facts.ts` | Every fact on the page. Change one here and in section 2 of `SPEC.md`: a test compares the two |
| `app/`, `ui/` | The page and its sections |
| `public/` | My résumé, and the films |
| `board/` | The pictures of the board, the drawing of TinyScale, and the camera that made the pictures and films |
| `tests/` | The tests |
| `SPEC.md` | What the site is and the rules it follows |
| `PROMPTS.md` | Prompts to paste into Claude Code for the next changes |
| `CLAUDE.md` | Short rules Claude Code reads at the start of every session |
| `assets/`, `reference/` | The finished 3D board and a demo of it. The site doesn't load them, but its pictures and films were made from them |

## Licence of the pictures and films

The board contains changed parts from the [KiCad libraries](https://github.com/KiCad/kicad-packages3D), so the pictures and films of it are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). `assets/CREDITS.md` lists every ready-made piece and its licence.
