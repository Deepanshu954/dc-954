# Phase prompts

Paste one at a time. Move on only when you've checked the result yourself on a laptop and a phone.

## Prompt 0: read and plan

```
Read SPEC.md, assets/README.md, assets/CREDITS.md and everything in the reference folder. Look at the three look-target pictures closely.

Run reference/demo (npm install, then npm start) and take a screenshot. That is the starting point for all the 3D on this site.

Don't write any site code yet. Reply with:
1. The site in your own words, in five sentences.
2. Your folder plan.
3. The three riskiest parts and how you'll test each one early.
4. What you will reuse from the demo as it is, and what you will improve to get closer to the pictures.
5. Any fact you need from me that isn't in SPEC.md.

Design decisions are yours to make. Ask me only about missing facts. Then stop.
```

## Prompt 1: the Spec sheet and the contact form

```
Build Phase 1 from SPEC.md: a complete, fast site with no 3D.

- Set up the project with the pinned versions in section 15, the folders, the fonts and the colours in section 5.
- Put every fact from section 2 in content/facts.ts. Nothing else in the code may contain a fact.
- Build board/layout.ts from reference/board-layout.js and draw the flat board from it as an SVG.
- Build the Spec sheet (section 13), including the one-page A4 print version.
- Build the contact form and its server route (section 14) with every state: empty, invalid, sending, sent, failed.
- Until Phase 2, the home page shows reference/machine-plain.jpg, my name, my role line and two buttons: Spec sheet and Send message.

Test: keyboard only, JavaScript off for the Spec sheet, a phone-sized screen, and a failed email.
Show me screenshots at 390, 1440 and 1920 wide, list anything that still looks weak, and stop.
```

## Prompt 2: the machine and the film

```
Build Phase 2 from SPEC.md: the machine and the scroll film (sections 5, 6 and 7).

Work in this order and don't skip ahead:
1. The machine. The mainboard is the ready-made world from assets, loaded with the code in reference/demo. Build only the case around it, from the sizes in section 6, and light it to match look-machine.jpg.
2. The whole camera path from standby to the end of the dive, with the words in place. Show it to me and wait for my yes.
3. Light and colour. Build /dev/colour and make the colour test pass.
4. The transitions for this phase, following the contract in section 7.
5. The sound engine and the Pulse layer only (section 11), so every cut can land on a beat.

After each step, take screenshots at 0, 10, 24, 40, 50 and 58% of the scroll. Compare them with look-machine.jpg and fix the weakest thing before you continue.
Report draw calls, triangles and frame rate. Then stop.
```

## Prompt 3: the world and TinyScale

```
Build Phase 3 from SPEC.md: the world, the car and the TinyScale district (sections 8, 9 and 10).

Work in this order:
1. Bring the demo's world, car and driving code into the site. Then make driving feel good: give me a page with sliders for the driving settings so I can tune it, and wait for my yes.
2. Close the gap between the demo and look-world.jpg: light in the air, traffic, small reflections, the lamps on the parts.
3. The scroll flight along the main road, and switching between Watch and Play without losing the visitor's place.
4. TinyScale: Break it first, then Cache run, then Shorten a link with the real service and the labelled demo.
5. The antenna and the message flow from Phase 1, now with the pulse and the LED panel.

Load everything in the background, and never block scrolling.
Compare with look-world.jpg. Test touch, keyboard and gamepad. Report the budgets on laptop and phone settings. Then stop.
```

## Prompt 4: the other districts

```
Build Phase 4 from SPEC.md, one district at a time: Sentinel, Cells, Memory, Mystic India.

For each one:
1. The landmark is already in the world. Make it react: it lights up, its light spreads along the roads, and its numbers move.
2. Build the mission. It must be understood without instructions and take 20 to 60 seconds.
3. Add the panel text from SPEC.md, exactly as written.
4. Show me screenshots and wait for my yes before the next one.

Then add district power-up, the 6 of 6 finish, the timed lap and the daily top ten.
```

## Prompt 5: the score, the stories and the small things

```
Build Phase 5 from SPEC.md.

1. The score (section 11): write each layer as notes, play them with the free recorded instruments named there, save the loops, and join each one to its district. Then the effects.
2. Inspect: every part in section 4, with its story and its real value.
3. The small things in section 12, the signs of a person in section 17 and the credits page.
4. The seven marbles, if I've given you the seven lines.

For the sound, give me a page with a mute button and a level for each layer so I can listen to them one by one. I'll tell you what to change.
```

## Prompt 6: ready to launch

```
Go through section 18 of SPEC.md line by line. For each line, test it, show the evidence, and mark it passed or failed. Don't mark anything passed that you haven't tested.

Then check section 2 against the site: list every number and claim a visitor can see, with where it came from.

Fix what failed and run the list again. Finish with the exact steps to put the site live, including the environment variables I need to set myself.
```

## When something looks weak

```
Take screenshots at three sizes and a short recording of the motion. Compare them with the look targets and with section 17.

List the five weakest things, worst first, with the exact cause of each. Fix the top three. Don't add anything new.

Show before and after.
```

## When it gets stuck

```
Stop changing code. Tell me what you expected, what happened, and what you've already tried. Make the smallest page that shows the problem on its own, find the cause there, then fix it in the site.
```
