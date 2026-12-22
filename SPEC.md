# DC-954: master prompt

You are the lead creative developer on this site. You own art direction, real-time 3D, sound and front end. The bar is an Apple product page for clarity, a gaming-hardware launch for energy, and a small independent game for fun.

Read this whole file, `assets/README.md` and the `reference` folder before writing code. Then build one phase at a time, using the phase prompts.

## 1. Rules that win every argument

1. **Every part earns its place.** Each thing a visitor sees or hears has a job, a story and, where possible, a real number driving it (section 4). If you can't write its story in one sentence, leave it out.
2. **Ready-made parts, one look.** `assets` holds the car, the whole board city, the board artwork and its light, finished and tested in a browser. Load them; don't model them again. Only the machine's case is left to build, from simple shapes (section 6). If you need anything else, take a ready-made model from the sources in section 16, give it our materials and light, and add it to `assets/CREDITS.md`. What makes this site mine is the idea, the arrangement, the words and what visitors can do. No website templates or interface kits.
3. **Only true facts.** Use section 2. Never invent a number, client, quote or award. If something is missing, leave it out and add it to a list for me.
4. **Nobody is locked out.** Every fact is readable in the Spec sheet without 3D, sound or playing.
5. **Phones count.** If a mid-range Android phone can't hold the budget in section 15, simplify the effect.
6. **Look at your own work.** After each step, run the site, take screenshots, compare them with the look targets, and fix the weakest thing before moving on.

## 2. The person

| Fact | Value |
| --- | --- |
| Name | Deepanshu Chauhan |
| Role line | Backend engineer. Java, Spring Boot, distributed systems. |
| Education | Final-year B.Tech Computer Science, Bennett University, Greater Noida, 2023 to 2027. CGPA 8.33 (Spec sheet only) |
| Available | From May 2027 |
| Problem solving | 700+ problems solved, most of them in Java. LeetCode contest rating 1600+. CodeChef 3-star |
| Tools | Java, C++, Spring Boot, PostgreSQL, Redis, Kafka, Docker. AWS appears only as a certificate |
| Certificates | AWS Cloud Practitioner, Operating Systems (Google), Linux System Programming, Algorithmic Toolbox |
| Hackathons | Smart India Hackathon 2024, team member (cutting carbon emissions from coal mining). Smart India Hackathon 2025, team leader (Sentinel) |
| Links | github.com/Deepanshu954, linkedin.com/in/deepanshu954, leetcode.com/u/Deepanshu954 |

I'll give you my email address and résumé before Phase 1. Don't use an address you find in my repositories. Never publish my phone number, date of birth, enrolment number or home address.

**About me, in my own words. Use as written:**

> I enjoy solving problems and understanding how things work. I've solved more than 700 DSA problems, and that gave me a simple approach: start with a solution that works, find what makes it slow, and then improve it. I follow the same approach when building software.

### TinyScale, the main project

It gets the most space, the best landmark and the deepest interaction. Panel text, as written:

> My main project is a URL shortener in Java and Spring Boot. It looks simple from the outside, but when many people open the same link, the database becomes the slow part. So I used Redis to cache links, moved click tracking to the background so the redirect never waits for it, and added rate limiting so one user can't overload the system.

How it really works, for the 3D version to copy:

- An nginx gateway splits traffic between two app servers.
- IDs are 40 bits, made without a central counter, and shown as 7 characters.
- Links are spread over two PostgreSQL databases by consistent hashing, with 150 points on the ring for each. Each database has a copy.
- Redirects read Redis first. Clicks travel through Kafka and are counted in the background.
- Each client gets a token bucket: 10 new links, 100 redirects and 300 reads a minute.
- Every dependency has its own circuit breaker.

Measured on one 4-core machine on 22 December 2026 (`docs/load-test.md` in the repo). Always show the conditions with the number:

- 1,000 redirects a second for 60 seconds: 0 of 60,001 failed, 95% answered within 7.3 ms.
- 300 redirects a second while both copies, Redis, Kafka and one app server were stopped in turn: 0 of 13,797 failed.

Links: the live site and github.com/Deepanshu954/distributed-url-shortener.

### Sentinel, a team project

> Sentinel watches API traffic, predicts load and changes the number of servers before users feel it. I led the team at Smart India Hackathon 2025 and built part of the backend.

A Go gateway, a Java and Spring Boot orchestrator and a Python service that predicts load. It reads 26 traffic features, runs 1 to 6 copies of a server, moves by two at most, then waits before moving again. Don't show any latency or request-count claims for Sentinel. Link: github.com/Deepanshu954/sentinel.

### Mystic India, a small front-end project

> A site for exploring India's states, food and festivals, built with React and TypeScript.

Its data covers 37 states and territories. One toy, one paragraph, two links: mystic-india.netlify.app and github.com/Deepanshu954/Mystic_India.

## 3. The concept

The site is a machine called **DC-954**: my initials and the digits in my handle. It is a slab of machined aluminium and smoked glass, about the size of a thick notebook, with gold contacts along one edge. Nobody can tell what it does until it opens. Inside is my work.

The visitor is a **request**. They arrive through the gold contacts, travel the board and leave through the antenna, which is the contact form.

There are three ways in, and a visitor can switch between them at any moment without losing their place:

- **Watch:** scroll, and the camera takes them through.
- **Play:** drive a small car around the board.
- **Read:** the Spec sheet, a fast plain page.

The story has five beats: standby, open, enter, power on, send. The machine starts dark. Each district the visitor explores switches on, adds its light and joins the music. The finished machine is something they completed.

**One layout, used everywhere.** `board/layout.ts` lists every part and road. It draws the mainboard in the exploded view, the world you drive through, the collision shapes, the minimap and the flat drawing on the Spec sheet. The board you see from outside is the board you drive on.

Two parts live on other layers, so the board carries smaller copies. The main heat sink is above the board; Sentinel's landmark has the same 26 fins. The cells are below the board; the Cells district is a tray of the same 700.

## 4. Story of every part

Visitors can **inspect** anything: hover and press I, long-press on a phone, or use the gamepad's Y button. Time slows, the part lifts slightly, and its story appears beside it. Keep each story under 25 words. Write in my voice: plain, short, a little dry.

| Part | Its job | What drives it | Story shown on inspect |
| --- | --- | --- | --- |
| Name plate | Names the machine | Initials and handle | DC for Deepanshu Chauhan. 954 from the handle I use everywhere. |
| Strip light | Shows loading, then reveals the machine | Real loading progress | You watched this line fill up. It was the actual download. |
| Smoked glass | The first thing you see | The visitor's clock | The reflection moves with your clock. Come back tonight and it will look different. |
| Four screws | Hold it shut; undo on scroll | My four core tools | Java, Spring Boot, PostgreSQL, Redis. Take one out and nothing stays together. |
| LED panel, 53 by 18 | Greets, shows the visitor's message | GitHub activity, fetched at build time | 954 lights. 53 columns, one for each week of the year. At rest it shows my GitHub activity. |
| Fan, 7 blades | Cools the machine; it is the sun of the world | The page's real frame time | Seven blades, seven characters in a short link. It spins faster when your device works harder. |
| Heat sink, 26 fins | Sentinel's landmark | Load in the Sentinel game | 26 fins, one for each signal Sentinel reads before it makes a guess. |
| Three heat pipes | Carry heat to the fan; lines in the sky | Sentinel's three services | One Go gateway, one Java orchestrator, one Python model. That is all of Sentinel. |
| 40 gold contacts | Where every visitor arrives | TinyScale's ID length | 40 contacts for the 40 bits in every TinyScale ID. |
| Copper coil gate | Sends the visitor left or right, with a push | Which side is less busy | One ring, two windings, two servers. It sent you this way because the other side was busier. |
| TinyScale chip | Centre of the board | Live health check of the TinyScale API | If this edge is lit, the real service is up right now. |
| Two tall and two short towers | Databases and their copies | Real design | Two databases, each with a copy. Knock one out and traffic moves to its twin. |
| Ring of 300 pins | Shows how links are spread | 150 points for each database | 150 pins for each database. Add a third and only about 30% of the links move. |
| Breaker switches | The "Break it" mission | Real design | Real circuit breakers, on a circuit board. The joke was already there. |
| Bucket of 10 tokens | Limits new links | TinyScale's real limit | Ten new links a minute. Go on, try the eleventh. |
| Four memory sticks, one empty slot | Timeline | 2023 to 2026, then 2027 | Four years stored. The fifth slot is open. |
| 700 cells | Problems solved; the race track | The number in section 2 | 700 cells. Each one is a problem I solved. |
| Display, 37 tiles | Mystic India | Regions in its data | One tile for every state and territory in the project. |
| Road corners | Shape the roads | How boards are really made | Every road turns at 45 degrees, because that is how board traces are routed. |
| Small parts beside the roads | Scenery | The real part's name, from `parts.json` | {name}. Every part here is real: engineers use these same models to design circuit boards. |
| Car | The visitor | Visitor number from a real counter | You are request number {n}. |
| Antenna | Contact | Message status | Everything on this board leads here. |
| Maker's mark | Signature in Hindi and English | Launch month | दीपांशु चौहान. Every board carries its maker's name. |
| Teapot | Hidden joke | HTTP status 418 | 418: I'm a teapot. A famous joke in networking and a famous model in 3D graphics. |

If a live value can't be fetched, use a quiet default and don't call it live.

**Seven kanche.** Seven glass marbles, the kind children play with in India, are hidden around the board. They are the only colourful, handmade things in a metal world. You can push them around. Each one tells something that isn't on my résumé. I'll supply the seven lines; until then, leave the marbles out.

## 5. Look

Three look targets are in `reference`:

- `look-world.jpg`: the world you drive in.
- `look-machine.jpg`: the machine pulled apart.
- `look-board.jpg`: the board from above, drawn flat.

The first two were rendered in Blender from the same models you will load, so nothing in them is out of reach. The roads round the processor were added later: where a picture and `reference/board-layout.js` differ, follow the layout file. `reference/demo` already runs the world live in a browser. Start from its code, then close the gap to the pictures.

### Shape

- Hard, machined forms with small, even bevels that catch light. No random detail stuck on to look complicated.
- Every object must be recognisable as a real component: chip, capacitor, heat sink, memory stick, connector.
- Clean, but used: a fingerprint on the glass, tool marks on the metal, one repair wire. Keep these faint.
- Reuse nothing as a landmark. Each district has its own silhouette, readable from across the board.

### Colour

Light always means load. Ice is idle, ember is working. Petrol and gold carry the identity; ember appears only where something is happening. Use no other accents, except on Mystic India's tiles and the seven marbles.

| Name | In 3D materials | On screen (CSS) | Used for |
| --- | --- | --- | --- |
| Void | #070F12 | #00090D | Background |
| Petrol | #0B3038 | #002D36 | The board, panels |
| Trace | #176069 | #025D66 | Lines under the surface |
| Gold | #DBA24A | #D69A30 | Contacts, road edges, focus ring |
| Silk | #E9EDE6 | #E3E7E0 | Text, printed labels |
| Muted | #AFBDC0 | #A7B6B9 | Secondary text |
| Metal | #C2C9CD | #BBC3C7 | Aluminium |
| Ice | #BFE8FF | #B1D9F0 | Idle light |
| Ember | #FF6A1A | #F16621 | Working light, main action |

All text pairs were checked. The lowest is ember on petrol at 4.7 to 1.

### Colour accuracy

- Use the Neutral tone mapping, once, as the last colour step in the effect composer. Set the renderer itself to no tone mapping. React Three Fiber's default (ACES) moved these colours about twice as far from their true values in my test; AgX moved them almost four times as far.
- That is why the table has two columns. Put the 3D value in the material and the CSS value in the interface, and an unlit part at normal brightness will match the button next to it.
- Mark colour textures as sRGB. Leave roughness, metalness and normal data unmarked.
- Add dithering and about 2% film grain so dark gradients don't show bands.
- Build a development page, `/dev/colour`, that shows each unlit 3D swatch beside its CSS swatch. A test fails if any channel differs by more than 2.

### Material

The files already carry their materials. If you add a part, match these:

| Material | Metalness | Roughness | Notes |
| --- | --- | --- | --- |
| Machined aluminium | 1 | 0.30 | Bevels do the work |
| Brushed plate | 1 | 0.42 | Anisotropy 0.7 |
| Dark anodised | 0.95 | 0.36 | #4C585E |
| Gold | 1 | 0.26 | Contacts and road edges |
| Chip plastic | 0 | 0.50 | #14181B, thin clear coat |
| Smoked glass | 0 | 0.04 | Refracts; petrol tint inside |

### Light

- **How it works:** the light was calculated in Blender and saved into the files, so the browser shows film-quality shadows without working them out. `assets/README.md` explains the format and `reference/demo/baked-material.js` reads it. Reflections come from one picture of the surroundings, plus a mirror for the road.
- **Film:** a black room with one long strip light. A second panel behind the machine fades across its width, so the glass gets a sheen, not a haze. Make these lights once as a small scene and turn it into the reflection picture.
- **World:** the machine's own fan hangs overhead and is the sun. Its glowing ring lights the city in ember, and its turning blades sweep slow shadows across the board. A soft ice fill from the opposite side keeps shadows petrol instead of black.
- **Two moods, already baked:** standby (ice) and running (ember). The demo blends between them outwards from each landmark, so a district really does light up its surroundings.
- **Progress in the sky:** on standby the ring is ice. It warms towards ember as each district switches on, so the whole sky shows how far the visitor has come. The look target shows it fully warm.
- Only the car, the fan and the light pulses move, so only they need live light. Give the car the reflection picture and one soft shadow.
- The three gold heat pipes cross the sky and point the way.

### Type

- **Saira** (variable) for everything people read. Headings: weight 800, width 125. Text: weight 400, width 100, at least 16px.
- **B612 Mono** only for text printed on the board and for status codes. It was designed for aircraft cockpit screens.
- Saira's width can move from 50 to 125. Use that as the site's signature: headings land slightly narrow and settle wide, and the speed readout widens as the car speeds up.
- Sentence case in the interface. Capitals only on labels printed on the board, as on real boards.
- Load the fonts before drawing any text into a texture, or the wrong font gets baked in.

### Interface

- Text is left-aligned, with lines of 70 characters at most and an 8-pixel spacing scale. Anything you can tap is at least 44 pixels.
- Panels have one cut corner, top left. Real chips mark pin 1 the same way.
- At most five things sit on screen while driving: name and power, sound, Spec sheet, status, map. They dim when nobody needs them.

### Lens

Film: 21 degree field of view, so the machine looks like a product photo. World: 54 degrees, opening to 66 at top speed. The dive between them is one continuous change.

## 6. The film

Native scrolling, smoothed, about nine screens long on a laptop and seven on a phone. The visitor's scroll plays the film forwards and backwards. Never take scrolling away or jump by steps.

Words are revealed by light. As the strip light passes a line, it becomes visible, as if engraved in metal. Don't fade and slide text upwards.

| Shot | Scroll | What happens | Words |
| --- | --- | --- | --- |
| Load | before | Black. One thin line of light fills with real progress, then sweeps along the machine's edge | none |
| Standby | 0 to 8% | The machine at rest, three-quarter view. The LED panel wakes and says HELLO | Deepanshu Chauhan. Backend engineer. Java, Spring Boot, distributed systems. Buttons: Open it, Spec sheet |
| Turn | 8 to 20% | A slow turn. Light rakes across the contacts, tool marks and maker's mark | Most of my work is the part nobody sees. |
| Unscrew | 20 to 28% | Four screws undo, one per beat, and lift away | So I built something you can open. |
| Apart | 28 to 46% | Glass, cooling, mainboard, cells and frame separate and settle. Pointing at a layer lights it and dims the rest | Glass: the first thing you see. Cooling: Sentinel. Mainboard: TinyScale and the world. Cells: 700+ problems solved. Frame: who I am, with the text from section 2 |
| Dive | 46 to 58% | The camera slips between cooling and mainboard. A printed dash becomes a road marking, chips become buildings, the fan becomes the sun | You're a request now. |
| Flight | 58 to 94% | The camera follows the main road and glances down each side street. Each district gives one panel, in this order: Memory, Cells, TinyScale, Sentinel, Mystic India. TinyScale gets twice the scroll of any other | The panel texts in sections 2 and 8 |
| Antenna | 94 to 100% | The road ends at the antenna | Send me a message. |

**The case.** These are the sizes behind `look-machine.jpg`, in the same units as the board. All corners are rounded and every edge has a small bevel.

| Layer | Shape | Height, closed | Height, apart |
| --- | --- | --- | --- |
| Screws | Four, at x ±119, z ±59, with threads | 52 | 145 |
| Glass | 256 by 136, 2.6 thick, corner radius 12. LED panel under its front left: 53 by 18 lights, 2 apart | 48 | 128 |
| Cooling | Heat sink 118 by 88 centred at x -49, with 26 fins 17 tall. Three copper pipes at z -31, 0 and 31. Fan centred at x 69, radius 45 | 30 | 88 |
| Mainboard | `assets/world.glb` with `groundOnly` switched on, in its standby light | 24 | 52 |
| Cells | Tray 238 by 118 with 35 by 20 cells, each 4.8 wide and 10 tall | 15 | 28 |
| Frame | 260 by 140, 17 tall, walls 5 thick, corner radius 13. Maker's mark etched at the front left | 0 | 0 |

The camera for the opened view stands at (-264, 276, 574), looks at (35.5, 59, 0) and has a 21.6 degree field of view.

The **Spec sheet** button is on screen from the first frame. From the dive onwards, **Drive** is too. Pressing it gives the visitor the controls exactly where they are.

## 7. Transitions

**The contract, for every transition:**

- One canvas, one camera, no cuts. A transition is a journey between two places.
- Something carries across: one object is visible before, during and after.
- One clock. GSAP's ticker drives smooth scrolling, the 3D frame and the sound schedule. Physics runs at a fixed 60 steps a second.
- It can be interrupted and reversed. Always move from where things are now, never from a fixed start.
- Prepare first. Compile the next scene's shaders with `compileAsync` and upload its textures before the move begins. If it isn't ready, stay on the carrying object. Never show a spinner.
- Camera moves take 0.9 to 1.4 seconds and end softly. Panels take 0.5 to 0.7. Starts land on a beat (section 11).
- The camera is a sum of layers, added once per frame: path, look direction, pointer drift, shake.

| From and to | What carries across | How it plays |
| --- | --- | --- |
| Loading to machine | The strip light | The finished progress line becomes the light that reveals the machine |
| Closed to apart | The four screws | They lift first; the layers follow as if held by them |
| Apart to world | One printed dash | It grows under the camera until it is a road marking |
| Film to driving | The road ahead | The car rolls into frame from below and the controls draw themselves on |
| World to panel | The chip's lid | It opens like a hatch. The text is on its underside |
| World to Spec sheet | The board | The camera climbs until the board is flat, shading drains to line drawing, and the drawing becomes the page's header. Going back reverses it |
| District off to on | Light in the traces | It spreads outwards from the landmark at a constant speed |
| Message to sent | One pulse | It runs from the form through every road on the board and leaves by the antenna |

## 8. The world

**Scale.** One unit is one real millimetre. The board is 240 by 120, the car 6.5 long, the main road 9 wide, side roads 5 wide. So a visitor drives a car the size of a grain of rice past full-size components. Positions and sizes for every landmark are in `reference/board-layout.js`.

**Layout.** The main road runs from the contacts to the antenna. At the processor it splits, runs round both sides and joins again. The car steers itself round that bend, so someone who only ever drives forwards passes TinyScale and still arrives at the contact form. A back road along the bottom joins Mystic India to Cells.

**Districts:**

| District | Landmark | Missions, 20 to 60 seconds each |
| --- | --- | --- |
| TinyScale, centre | Glowing processor behind the gate | Cache run, Break it, Shorten a link |
| Sentinel, top right | Heat sink with 26 fins | Beat the surge |
| Cells, bottom left | 700 lit cells | Race the algorithm |
| Memory, top left | Four tall memory sticks and a gap | Park beside a year to read it |
| Mystic India, bottom right | Low, wide, coloured display | Light all 37 tiles |
| Antenna, far right | Tall gold mast | Send a message |

**Cache run.** Drive from the gate to a database and back: the long road. Then the shortcut between the processor and Redis opens and you drive it again. Show the two lap times side by side. The visitor has just felt what a cache does.

**Break it.** Five breaker switches stand by the road: both database copies, Redis, Kafka and one app server. Drive through one to switch it off. Its block goes dark, light pulses find another way round, and a counter keeps reading "Failed redirects: 0". When all five are off, show the real test result from section 2. This is the most important mission on the site.

**Shorten a link.** A terminal at the gate takes any web address, feeds it in as a long ribbon and prints a 7-character tag. Use the real service: `POST https://tinyscale-api.onrender.com/api/links` with `{"longUrl": "..."}`, called from the browser so each visitor has their own limit. It runs on a free server that may be asleep. Check `/actuator/health/liveness` first, say "Waking the server" while waiting, and after 8 seconds offer a demo clearly labelled as a demo.

**Beat the surge.** Traffic arrives in waves and heats the fins. You run 1 to 6 fans, change them by two at most, then wait 3 seconds. Too late and requests drop; too early and you waste power. A first try should end with a few dropped requests and the wish to try again. After 45 seconds, "Let Sentinel drive" replays the same waves using its rule: predict, check confidence, act or hold.

**Race the algorithm.** A small maze of cells. When you start, light floods from the entrance one step at a time, which is breadth-first search. Reach the exit before the light does. Set its speed so a first-time player wins about half the time. Then show the shortest path and yours.

**Memory.** 2023: started B.Tech Computer Science at Bennett University. 2024: Smart India Hackathon, team member, cutting carbon emissions from coal mining. 2025: Smart India Hackathon, team leader, Sentinel. Mystic India. 2026: TinyScale rebuilt, load tested and failure tested. 2027: graduating in May. This slot is open.

**Power.** Finishing any mission, or reading a district's panel on the scroll route, switches that district on. At six of six the machine is fully lit and unlocks a timed lap of the board with a daily top ten. Ask for three initials, nothing else.

**Traffic.** Small light pulses run along the roads. Their number follows visits in the last hour, with a calm default.

**About me in the world.** The frame walls around the board carry the text from section 2, readable from the road.

**No arrows, no tutorial screens.** Guide with light, sound and road shape. One short line of help appears only if a visitor hasn't moved for five seconds.

## 9. The car and controls

| Action | Keyboard and mouse | Phone | Gamepad |
| --- | --- | --- | --- |
| Drive | WASD or arrows | Drag anywhere with one thumb | Left stick |
| Boost | Shift | Second finger | Right trigger |
| Enter or act | E or click | Tap | A |
| Inspect | I | Long-press | Y |
| Horn | H | Tap the car | X |
| Map | M | Tap the minimap | View |
| Back to tour | Esc | Tour button | B |

- **Feel:** heavy enough to trust, quick enough to enjoy. It drifts a little and settles fast. Top speed 28 units a second, 42 with boost. Start from the driving code in the demo: it is about 40 lines and needs no physics engine. `assets/ground.png` says where the car can go.
- **Body:** lean it a few degrees into corners and dip the nose under braking. The four wheels are separate, so steer the front pair and spin all four.
- **Camera:** low, 11 behind and 2 above when parked, rising and pulling back with speed. It lags slightly and never passes through a tower.
- Add a physics engine only for things that get knocked over, such as the marbles, and load it when the first one is near.
- **Self-driving:** tapping a place on the map drives there automatically. This also makes the world usable without driving skill.
- Input shows a response in the next frame. Phones and gamepads that can vibrate give a short pulse on hits and finished missions.
- Remember progress in the browser and fail quietly if storage is blocked.

## 10. Status codes are the world's voice

Small events answer in HTTP status codes, printed near the car for about a second. It is one joke, told consistently, and it is true to my work.

| Event | Code |
| --- | --- |
| Arrive on the board | 100 Continue |
| Mission done | 200 OK |
| Message delivered | 201 Created |
| Jump by map | 302 Found |
| Take the Redis shortcut | 304 Not Modified |
| Drive off the edge | 404 Not Found, then return to the road |
| Stop for 60 seconds | 408 Request Timeout; the lights go off until touched |
| Hit a wall | 409 Conflict |
| Find the teapot | 418 I'm a teapot |
| Press the horn too often | 429 Too Many Requests |
| Email service fails | 502 Bad Gateway, with the message kept safe |

## 11. Score and sound

**The idea.** 954 is also a melody. In D minor, the 9th, 5th and 4th notes are E, A and G. That phrase runs through the whole site and never settles. When a visitor's message is delivered, it finally falls to D, and the home chord turns from minor to major for the only time.

**The build.**

- Tempo 95.4 beats a minute, four beats to a bar. Eight-bar loop: D minor 9, B flat major 9, G minor 9, A7 sus4, two bars each. E, A and G fit all four chords, so the theme can return anywhere.
- Real instruments, our tune. Write each layer as notes in `sound/score.ts`, then a script plays it with recorded samples from the Versilian Community Sample Library and saves it as a loop. Eight bars last 20.1 seconds, about 240 KB a layer at 96 kbps.
- Ship the seven loops as files. Load Pulse when sound is switched on, the others as their districts wake.
- One audio context, one master output, one switch.

**One layer for each district.** All layers run in sync from the start and are silent until their district is on. The full score exists only when the whole machine is running.

| Layer | Belongs to | Sound |
| --- | --- | --- |
| Pulse | The machine, always on | Soft low D on beats one and three, like a heartbeat |
| Current | TinyScale | Quick plucks in a repeating group of seven, for seven characters |
| Breath | Sentinel | Warm pad that opens as load rises |
| Steps | Cells | Dry clicks and brushed noise |
| Bells | Memory | One bell for each year; the fifth is missing |
| Strings | Mystic India | Plucked drone in the order five, one, one, low one, as on a tanpura |
| Call | Antenna | The E, A, G theme in full |

**Effects.**

- Start from Kenney's impact, interface and sci-fi packs. Each material has its own sound: metal rings briefly, glass is high and clean, plastic clicks.
- Effects are tuned to D minor, placed left or right by screen position, and wait for the next sixteenth note, at most 157 milliseconds. Everything sounds composed.
- The car's motor follows its real speed.
- At most 12 sounds at once. Change levels smoothly, never in jumps.

**Motion follows sound.** Screws, layers, shot changes and power-ups land on beats. With sound off the same clock runs silently, so the timing is identical.

**Manners.** Sound is off until the visitor flips a physical-looking switch on the first screen. Remember the choice. Go silent when the tab is hidden.

## 12. Small things

| Thing | How it behaves |
| --- | --- |
| Buttons | Travel like a good key: down in 60 ms, up in 120, with a click on the way down |
| Focus ring | A gold contact pad around the element |
| Pointer on 3D parts | Shows the part's printed number, such as U1 or C3 |
| Links | The underline draws in like a trace, with one 45 degree corner |
| Sound switch | A real toggle that springs past its stop |
| Copy email | The button says "Copy email", then "Email copied" |
| Tab icon | A power light: ice when open, dim when the tab is hidden |
| Tab title when hidden | Standby, Deepanshu Chauhan |
| Idle for 20 seconds | Lights dim and the LED panel shows the time |
| 404 page | The car parked past the edge of the board. "You drove off the board." Button: Back to the road |
| Browser console | A small text drawing of the board and a link to the code |
| Footer | Maker's mark, last update, "Designed by me, built with AI coding tools", and a link to the credits |
| Printing | The Spec sheet prints as one clean A4 page |

Leave the normal mouse pointer alone everywhere else. No trailing cursors.

## 13. The Spec sheet

A real page at `/spec`, styled like a hardware data sheet, rendered on the server and readable with JavaScript off. It opens in under a second on a phone. A recruiter should understand me in 30 seconds.

- **Header:** the flat drawing of the board, made from the layout file.
- **Identity:** type: backend engineer. Core: Java, Spring Boot. Data: PostgreSQL, Redis. Messaging: Kafka. Runs on: Docker. Ships: May 2027 (graduation).
- **Benchmarks:** the two TinyScale results with their conditions.
- **Projects:** TinyScale first and largest, then Sentinel, then Mystic India.
- **Skills with proof:** each tool next to where I used it. For example, Redis: link cache and rate limiter in TinyScale. No bars, stars or percentages.
- **Timeline, certificates, contact and résumé download.**

Visitors land here first if their device has no WebGL2, asks for reduced motion or is saving data. One line tells them a 3D version exists and lets them open it anyway.

## 14. Sending a message

- Fields: name, email, message. As they type, the first words run across the LED panel.
- One button: "Send message". In the world you can also hold to charge the antenna and release. Enter works too.
- Server route: check the input, a hidden trap field and a minimum time of three seconds; allow three messages an hour from one IP address; send with Resend and set reply-to to the visitor. Keep keys in environment variables. Never log the message.
- **Sent:** the pulse crosses the board, the theme resolves, the panel shows 201. Text: "Message sent. It's in my inbox."
- **Failed:** keep everything they typed. Text: "The email service didn't answer. Your message is still here. Try again, or send it from your own email." The second option opens their mail app with the message filled in.
- My email address, LinkedIn and GitHub are always visible beside the form.

## 15. Engineering

**Versions.** This exact set installed, built and ran together on 22 December 2026. Pin it.

| Package | Version |
| --- | --- |
| next | 16.5.3 |
| react, react-dom | 19.3.1 |
| typescript | 7.1.2 |
| three | 0.187.0 |
| @react-three/fiber | 9.8.2 |
| @react-three/drei | 10.7.9 |
| @react-three/rapier | 2.2.0 |
| @react-three/postprocessing | 3.2.2 |
| postprocessing | 6.39.6 |
| n8ao | 2.1.2 |
| gsap, @gsap/react | 3.15.1, 2.1.2 |
| lenis | 1.3.32 |
| zustand | 5.1.1 |
| zod | 4.6.7 |
| resend | 6.50.1 |
| @upstash/redis, @upstash/ratelimit | 1.41.1, 2.2.4 |
| @fontsource-variable/saira, @fontsource/b612-mono | 5.3.1 |

- Don't move to three 0.188.0: postprocessing 6.39.6 refuses to install with it.
- React Three Fiber 10 and GSAP 4 are still betas. Stay on the versions above.
- In three 0.187, `PCFSoftShadowMap` is gone. Use `PCFShadowMap`.
- React Three Fiber prints a harmless warning about `THREE.Clock`. Ignore it.
- Use WebGL2, not WebGPU. This has to open on any recruiter's laptop.

**Loading.**

- The first screen's words are plain HTML and appear before any 3D.
- Load the 3D code after first paint, then the world files while the visitor scrolls. The film needs them too, because the mainboard is the world.
- No physics engine at launch. It was 816 KB of a 1,405 KB compressed download in my test build, and the demo drives well without it.
- On phones, load the `-small` pictures and `world-lite.glb`, and skip the sharper road strip.

| File | Size |
| --- | --- |
| `world.glb`, the city | 2.9 MB |
| `world-lite.glb`, for phones | 0.9 MB |
| `car.glb` | 0.5 MB |
| Board pictures: whole board, and the sharper road strip | 1.5 MB |
| Board pictures for phones | 0.4 MB |
| Baked light, two moods | 1.0 MB |
| Reflections, two moods | 0.8 MB |

**Budgets.**

| | Laptop | Mid-range phone |
| --- | --- | --- |
| Frames per second | 60 | 45 or more |
| Draw calls | 150 | 90 |
| Triangles, mirror included | 800,000 | 250,000 |
| First text visible | under 1.5 s | under 2.5 s on 4G |

Measured in the demo: the laptop version draws the whole world in 108 draw calls and 780,000 triangles, counting the road mirror, which draws everything twice. The phone version takes 65 draw calls and 186,000 triangles. Safari on iPhone closes a page that uses too much memory, without warning, so free textures and shapes as soon as they're out of use.

**Quality levels.** Start from device hints, then watch the real frame rate. Drop one level after two seconds below 45 frames a second, and don't climb back until the next visit.

| | High | Medium | Low |
| --- | --- | --- | --- |
| Pixel ratio, at most | 1.75 | 1.5 | 1.25 |
| Shadows | Baked, plus a live one under the car | Baked, plus a soft blob | Baked, plus a soft blob |
| Road mirror | Full size | Half size | Off: use the reflection picture |
| Glow | Full | Half size | Off |
| Glass | Refracts | Transparent | Tinted panel |
| City | `world.glb` | `world.glb` | `world-lite.glb` |

**Folders.**

```
app/            pages, /spec, /api/contact, /api/pulse, /dev/colour
content/        facts.ts and stories.ts, the only places facts live
board/          layout.ts and everything generated from it
stage/          canvas, camera layers, light, materials, quality
film/           the shots
world/          car, districts, missions
sound/          engine, score, effects, and the script that makes the loops
ui/             controls, panels, buttons, icons
public/assets/  the ready-made 3D, copied from assets/
reference/      look targets and the demo
```

**Access.**

- Everything works with a keyboard. Panels are real HTML and announced to screen readers.
- Reduced motion shows still views of each shot and turns off camera flights, shake and boost effects.
- Nothing flashes more than three times a second.
- Every mission can be skipped, and no fact is hidden behind one.

**Privacy.** No tracking cookies. The visitor counter stores a number, nothing about the person.

**Sharing.** Title: "Deepanshu Chauhan, backend engineer". Description: "A backend engineer's portfolio you can open up, drive through, or read in a minute." The preview image is the exploded view.

## 16. Resources

Everything in `assets` is ready to use, and `assets/CREDITS.md` lists where each piece came from. If you need more:

| Resource | Use it for | Licence |
| --- | --- | --- |
| KiCad packages3D, on GitHub | Any other electronic part, by its real name | CC BY-SA 4.0: credit it, and share a changed model under the same licence |
| Khronos glTF-Sample-Assets, on GitHub | Professional sample models | Each model has its own. Check first |
| Poly Haven | Surroundings, scanned materials, models | CC0, free for anything |
| Sketchfab | Anything rare. Filter by licence | Take CC0 or CC BY only, and check the page |
| Versilian Community Sample Library, on GitHub | Recorded instruments for the score | CC0 |
| Kenney: impact, interface and sci-fi sounds | Clicks, hits, motors | CC0 |
| three.js examples | The teapot (`TeapotGeometry`), shaders, loaders | MIT |
| Bruno Simon's folio-2025, on GitHub | Vehicle feel, quality settings | MIT code. Learn from it; don't copy the world |
| Codrops case studies | How finished sites solved hard parts | Learn the method, write your own version |
| Saira, B612 Mono, Mukta | Type | Open Font License |

Never use a model ripped from a game or a film, or one with no licence. A recruiter can recognise it, and one complaint can take the site down.

## 17. Signs that a machine made it

Avoid all of these:

- Purple and blue gradients, frosted cards, glowing blobs, star fields, floating crystals
- Every section built the same way: small label, big heading, three cards
- Objects that bob or spin forever with no cause
- Scrambled-letter effects, typewriter text, scrolling logo strips
- Skill bars, made-up statistics, fake terminals
- Emoji as icons
- "Passionate developer", "crafting digital experiences", "let's build something amazing"
- Pop-ups over the first screen

Add these signs of a person:

- One joint soldered slightly off-centre
- One repair wire near Sentinel. Its story is the first real bug fixed after launch, and I'll write that line when it happens
- Uneven spacing where a person would have placed things by hand
- The seven kanche

## 18. Done means

- A first-time visitor can say who I am and what I do within 10 seconds.
- Every fact is reachable in the Spec sheet, and it prints on one page.
- All three ways in work on a laptop, an Android phone and an iPhone.
- The budgets in section 15 hold on a real mid-range phone.
- Three real messages reached my inbox, one of them sent from a phone.
- The colour test passes.
- Keyboard only, reduced motion and no WebGL have each been tested.
- Every part in section 4 can be inspected, and every story is true.
- Nothing in section 17 is on the site.
- A `/credits` page lists every ready-made file, its maker and its licence, taken from `assets/CREDITS.md`.
