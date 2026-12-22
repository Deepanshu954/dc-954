# DC-954

- `SPEC.md` is the source of truth. Read the sections named in the current prompt before you change anything.
- The 3D is finished. Load the files in `assets`; never rebuild them by hand. `assets/README.md` explains the format, and `reference/demo` is working code to start from.
- Build one phase at a time. Stop where the prompt says stop.
- Facts live only in `content/facts.ts` and come only from `SPEC.md`, section 2.
- Keep the pinned versions in section 15.
- After each visible change: run it, take screenshots, compare them with the look targets in `reference`, and fix the weakest thing.
- Any new model, texture or sound needs a licence that allows it and a line in `assets/CREDITS.md`.
- Never put keys in code, and never commit `.env` files.
- Write code a person can follow: descriptive names, blank lines between steps, and comments that say why.

## Working in the cloud

- The owner can't open your localhost. Show screenshots, then commit, push your branch and open a pull request so it can be checked on the Vercel preview.
- One phase, one branch, one pull request. Start each phase from the latest `main`.
- If you have to stop midway, write what is done and what is left in `PROGRESS.md` and push it.
- The cloud machine may have no graphics card, so don't treat its frame rate as a real result. Ask for a check on a real laptop and phone.
- If a call to an outside service is blocked here, say so and leave it to be tested on the preview.
