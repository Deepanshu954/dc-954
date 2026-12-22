# DC-954

- `SPEC.md` is the source of truth. Read it before you change anything.
- The site is one simple page. The owner chose it over a 3D machine and a driving game, so don't bring those back.
- Facts live only in `content/facts.ts` and come only from `SPEC.md`, section 2.
- Keep the pinned versions in section 7.
- After each visible change: run it, take screenshots at phone and laptop size, and fix the weakest thing.
- Before you commit, `npm test`, `npm run build` and `npm run test:browser` all pass.
- The pictures of the board come from the finished 3D in `assets`. To change one, follow `board/camera/README.md`. Never redraw a part by hand.
- Any new model, picture, font or sound needs a licence that allows it and a line in `assets/CREDITS.md`.
- Never put keys in code, and never commit `.env` files. `.env.example` lists the settings, without values.
- Write code a person can follow: descriptive names, blank lines between steps, and comments that say why.

## Working in the cloud

- The owner can't open your localhost. Show screenshots, then commit, push your branch and open a pull request so it can be checked on the Vercel preview.
- One change, one branch, one pull request. Start each from the latest `main`.
- If you have to stop midway, write what is done and what is left in `PROGRESS.md` and push it.
- If a call to an outside service is blocked here, say so and leave it to be tested on the preview.
