# DC-954

My portfolio: one page, styled like the data sheet of a circuit board. Built with Next.js, and nothing 3D runs on it.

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

These test the facts, the contact form's rules and the drawing:

```bash
npm test
```

These open the finished build in a real browser. They never send a real email. The first time, get the browser with `npx playwright install chromium`.

```bash
npm run build && npm run test:browser
```

## Put it online

1. Import this repository at [vercel.com/new](https://vercel.com/new). Vercel recognises Next.js by itself.
2. Under Settings, Environment Variables, add the settings from `.env.example`. The form needs `RESEND_API_KEY` and `CONTACT_TO`.
3. Deploy again, so the new settings are used. Then send yourself a message from the live page.

## What's in here

| Item | What it is |
| --- | --- |
| `content/facts.ts` | Every fact on the page. Change one here and in section 2 of `SPEC.md`: a test compares the two |
| `app/`, `ui/` | The page, its sections, and the code behind the contact form |
| `board/` | The pictures of the board, the drawing of TinyScale, and the camera that took the pictures |
| `tests/` | The tests |
| `SPEC.md` | What the site is and the rules it follows |
| `PROMPTS.md` | Prompts to paste into Claude Code for the next changes |
| `CLAUDE.md` | Short rules Claude Code reads at the start of every session |
| `assets/`, `reference/` | The finished 3D board and a demo of it. The site doesn't load them, but its pictures were taken from them |

## Licence of the pictures

The board contains changed parts from the [KiCad libraries](https://github.com/KiCad/kicad-packages3D), so the pictures of it are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). `assets/CREDITS.md` lists every ready-made piece and its licence.
