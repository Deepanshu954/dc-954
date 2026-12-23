# DC-954: master prompt

You are the lead creative developer on this site. You own art direction and front end. The bar is an Apple product page for clarity.

The site is one page, styled like the data sheet of a circuit board, and the board is alive: it powers on, traffic runs over its roads, and scrolling takes the visitor along with one redirect. No 3D runs in the browser and there is no game. The board is the finished model in `assets`, photographed and filmed in advance. The first plan, a machine you could open and drive through, is in this file's history at commit `e954fda`.

Read this whole file before you change anything.

## 1. Rules that win every argument

1. **Every part earns its place.** Each thing a visitor sees has a job. If you can't say what it's for in one sentence, leave it out.
2. **Made for this site.** What makes it mine is the idea, the arrangement and the words. No website templates or interface kits.
3. **Only true facts.** Use section 2. Never invent a number, client, quote or award. If something is missing, leave it out and add it to the list in section 9.
4. **Nobody is locked out.** Every fact is readable without JavaScript, and everything works with a keyboard.
5. **Phones count.** Look at every change on a phone-sized screen too.
6. **Look at your own work.** After each step, run the site, take screenshots, and fix the weakest thing before moving on.

## 2. The person

| Fact | Value |
| --- | --- |
| Name | Deepanshu Chauhan. In Hindi: दीपांशु चौहान |
| Role line | Backend engineer. Java, Spring Boot, distributed systems. |
| Education | Final-year B.Tech Computer Science, Bennett University, Greater Noida, 2023 to 2027. CGPA 8.33 |
| Available | From May 2027 |
| Problem solving | 700+ problems solved, most of them in Java. LeetCode contest rating 1600+. CodeChef 3-star |
| Tools | Java, C++, Spring Boot, PostgreSQL, Redis, Kafka, Docker. AWS appears only as a certificate |
| Certificates | AWS Cloud Practitioner, Operating Systems (Google), Linux System Programming, Algorithmic Toolbox |
| Hackathons | Smart India Hackathon 2024, team member (cutting carbon emissions from coal mining). Smart India Hackathon 2025, team leader (Sentinel) |
| Links | github.com/Deepanshu954, linkedin.com/in/deepanshu954, leetcode.com/u/Deepanshu954 |
| Email | deepanshu95488@gmail.com, the one on my résumé |
| Résumé | My general one, not one written for a single company. `public/Deepanshu-Chauhan-Resume.pdf` is a copy without my phone number |
| This site | deepanshu954.onrender.com |

Never publish my phone number, date of birth, enrolment number or home address.

**About me, in my own words. Use as written:**

> I enjoy solving problems and understanding how things work. I've solved more than 700 DSA problems, and that gave me a simple approach: start with a solution that works, find what makes it slow, and then improve it. I follow the same approach when building software.

### TinyScale, the main project

It gets the most space and the deepest interaction. Text, as written:

> My main project is a URL shortener in Java and Spring Boot. It looks simple from the outside, but when many people open the same link, the database becomes the slow part. So I used Redis to cache links, moved click tracking to the background so the redirect never waits for it, and added rate limiting so one user can't overload the system.

How it really works:

- An nginx gateway splits traffic between two app servers.
- IDs are 40 bits, made without a central counter, and shown as 7 characters.
- Links are spread over two PostgreSQL databases by consistent hashing, with 150 points on the ring for each. Each database has a copy.
- Redirects read Redis first. Clicks travel through Kafka and are counted in the background.
- Each client gets a token bucket: 10 new links, 100 redirects and 300 reads a minute.
- Every dependency has its own circuit breaker.

Measured on one 4-core machine on 22 December 2026 (`docs/load-test.md` in the repo). Always show the conditions with the number:

- 1,000 redirects a second for 60 seconds: 0 of 60,001 failed, 95% answered within 7.3 ms.
- 300 redirects a second while both copies, Redis, Kafka and one app server were stopped in turn: 0 of 13,797 failed.

Links: the live site at deepanshu954.me and github.com/Deepanshu954/distributed-url-shortener. The server behind it answers at `https://tinyscale-api.onrender.com/actuator/health/liveness`. It runs on a free plan and may be asleep, so the page only ever says it's up after hearing so.

### Sentinel, a team project

> Sentinel watches API traffic, predicts load and changes the number of servers before users feel it. I led the team at Smart India Hackathon 2025 and built part of the backend.

A Go gateway, a Java and Spring Boot orchestrator and a Python service that predicts load. It reads 26 traffic features, runs 1 to 6 copies of a server, moves by two at most, then waits before moving again. Don't show any latency or request-count claims for Sentinel. Link: github.com/Deepanshu954/sentinel.

### Mystic India, a small front-end project

> A site for exploring India's states, food and festivals, built with React and TypeScript.

Its data covers 37 states and territories. One paragraph, two links: mystic-india.netlify.app and github.com/Deepanshu954/Mystic_India.

## 3. The page

One page at `/`, rendered on the server. A recruiter should understand me in 30 seconds. From top to bottom:

| Part | What it holds |
| --- | --- |
| Header | My name, my role line, when I'm available, my links and "Send a message". Below them the whole board, on standby. The power comes on as the page opens, and from then on traffic runs over it. Each label on it leads to a section |
| The ride | "Follow one redirect". Scrolling moves a camera from the header's picture down to the road, through the NGINX gate, over the processor and past Redis to the antenna. Four captions say what each part does. It can be skipped |
| Key facts | Type: backend engineer. Core: Java, Spring Boot. Data: PostgreSQL, Redis. Messaging: Kafka. Runs on: Docker. Ships: May 2027 (graduation) |
| TinyScale | First and largest: the text, the links, both load tests with their conditions, and a drawing of the route a redirect takes. The load test runs again at its real speed, 1,000 dots a second. The drawing runs at the failure test's 300 a second: switch a part off and the stream finds another way |
| Sentinel | The text, its four parts, one link. Below them a drawing of how it scales, with made-up traffic and no numbers. The heat sink in the picture gets as hot as that traffic |
| Mystic India | One paragraph, two links. The display's tiles come on one by one |
| Tools | Each tool next to where I used it. No bars, stars or percentages |
| Problem solving | About me, in my own words, beside the numbers from section 2. 700 cells light up while the number counts along |
| Timeline | Five memory slots, one for each year, then education and certificates. The slots light up one after another |
| Contact | The form, with my email address, LinkedIn, GitHub and résumé beside it |
| Footer | My name in Hindi, what DC-954 stands for, last update, "Designed by me, built with AI coding tools", and the credit for the pictures |

**Timeline.** 2023: started B.Tech Computer Science at Bennett University. 2024: Smart India Hackathon, team member, cutting carbon emissions from coal mining. 2025: Smart India Hackathon, team leader, Sentinel. Mystic India. 2026: TinyScale rebuilt, load tested and failure tested. 2027: graduating in May. This slot is open.

**The name.** DC for Deepanshu Chauhan. 954 from the handle I use everywhere.

**On paper.** The page prints as one clean A4 sheet: dark text on white, no pictures, links written out.

## 4. Look

**The idea.** Light means load. The board is cool and dim on standby, and gold and ember where something is happening. Once the power is on, something is always happening.

### Movement

The page should feel like a machine at work, never like a poster. Everything that moves has a cause:

| What moves | Why |
| --- | --- |
| The power comes on, and my name lights up like a sign | The page opened |
| Traffic on the roads, in the header and in the pictures further down | People keep opening links. It runs only while it's in view |
| The ride | The visitor scrolls, and the camera follows exactly |
| Dots in the load test and the drawing | One dot is one redirect, at the speed that was measured |
| Sparks, and a lamp that goes out | A part was switched off |
| Copies, and heat in the metal | Sentinel's traffic rises and falls |
| Headings, contacts, tools, tiles, cells and years light up | They came into view. Each in its own way, and once |
| Cells and tiles glow, a light runs over a button | The pointer is there |
| The tip of the antenna flashes, and then sends rings over the whole board | Someone types a message, and opens it in their mail app |

Nothing blocks reading or clicking. Nothing moves for people who asked for less movement: they get the same page, lit, with the ride as a list. People who save data get everything except the films.

### Colour

| Name | Value | Used for |
| --- | --- | --- |
| Void | #00090D | Background, the same as in the pictures |
| Petrol | #002D36 | The board, panels |
| Trace | #025D66 | Lines under the surface |
| Gold | #D69A30 | Contacts, road edges, focus ring |
| Silk | #E3E7E0 | Text, printed labels |
| Muted | #A7B6B9 | Secondary text |
| Ice | #B1D9F0 | Idle light |
| Ember | #F16621 | Working light, main action |

Ember appears only on the main action and where something is happening. Use no other accents. The only other colours are the tiles in the Mystic India picture.

### Type

- **Saira** (variable) for everything people read. Headings: weight 800, width 125. Text: weight 400, width 100, at least 16px. The wide headings are the site's signature.
- **B612 Mono** only for text printed on the board and for status codes. It was designed for aircraft cockpit screens.
- Sentence case. Capitals only on labels printed on the board, as on real boards.

### Interface

- Text is left-aligned, with lines of 70 characters at most. Anything you can tap is at least 44 pixels.
- Panels and the main button have one cut corner, top left. Real chips mark pin 1 the same way.
- No two sections are built the same way. Each project has its own part of the board.

### Pictures and films

All of them come from the finished board in `assets`. `board/camera/README.md` says how to take or film one again. Phones get smaller files, and in places a taller view.

## 5. Small things

| Thing | How it behaves |
| --- | --- |
| Buttons | Travel like a good key: down in 60 ms, up in 120 |
| Focus ring | A gold contact pad around the element |
| Copy email | The button says "Copy email", then "Email copied" |
| Live status | "TinyScale is up right now", only after its server has said so |
| Tab icon | A chip with gold pins and a lit core |
| 404 page | The board on standby. "This trace goes nowhere." Button: Back to the board |
| Scroll hint | "Scroll to follow one redirect", once the board is lit. It leaves with the first bit of scrolling |
| Pause button | Two bars beside "DC-954". It stops everything that moves by itself, and starts it again. The ride still follows the visitor's scrolling |
| Reduced motion | The board is lit from the start, and nothing moves |

## 6. Sending a message

The form writes an email, and the visitor sends it from their own address. So the site needs no mail server, no key and no limit against abuse, and my reply goes straight back to them.

- Fields: name and message. The main button says "Open in your mail app". Beside it, for people without one, "Write it in Gmail" opens a new tab. Both have the message filled in.
- After a click, rings of light leave the antenna and the board lights up. Text: "Your mail app should open with the message in it. Press send there. If nothing opens, use Gmail." The page can't know whether the app opened, so it doesn't claim that.
- Mistakes are explained next to the field, and what they typed always stays.
- A mail link holds about 2,000 characters. For a longer message, the form says how much has to go.
- My email address, LinkedIn, GitHub and résumé are always visible beside the form.

The first version sent messages from a server. It's in the history at commit `f0a6f8b`, but it needs an account with an email service.

## 7. Engineering

**Versions.** This exact set installed, built and ran together on 22 December 2026. Pin it.

| Package | Version |
| --- | --- |
| next | 16.5.3 |
| react, react-dom | 19.3.1 |
| typescript | 7.1.2 |
| @fontsource-variable/saira, @fontsource/b612-mono | 5.3.1 |
| @playwright/test, for the browser tests | 1.63.0 |

**Folders.**

```
app/            the page, the 404 page and the icons
content/        facts.ts, the only place facts live
ui/             the sections, each with its own styles beside it
board/          the pictures, the labels on them, the TinyScale drawing, and the camera that takes and films them
public/         the résumé, and films/
tests/          facts, form, ride and drawings; browser/ holds the tests in a real browser
assets/         the finished 3D the pictures and films were made from
reference/      look targets, the board's layout and the demo
```

Nothing in `assets` or `reference` is loaded by the site. From `board/camera` it takes only the list of views, to know where each part is in a picture.

**Speed.** The words are plain HTML and appear before any picture. First text visible: under 1.5 seconds on a laptop, under 2.5 seconds on a phone on 4G.

**Films.** Each film is there twice: AV1 for most browsers, H.264 for the rest. The ride is one file with all of its pictures, every eighth one first, so it works long before it's complete. The header's film starts as soon as it can, the ride loads after the page itself, and every other film when it's nearly in view. If a film doesn't come, the still picture is already there. All drawings stop while they're out of view.

**Hosting.** `npm run build` turns the whole site into plain files in `out/`. Render serves them for free as the static site `deepanshu954`, built from `main`. Plain files are always ready, while a free server would fall asleep between visitors.

**Privacy.** No tracking cookies. The site has no server of its own, so it stores nothing about a visitor.

**Sharing.** Title: "Deepanshu Chauhan, backend engineer". The preview picture is the header.

## 8. Signs that a machine made it

Avoid all of these:

- Purple and blue gradients, frosted cards, glowing blobs, star fields, floating crystals
- Every section built the same way: small label, big heading, three cards
- Objects that bob or spin forever with no cause
- Scrambled-letter effects, typewriter text, scrolling logo strips
- Skill bars, made-up statistics, fake terminals
- Emoji as icons
- "Passionate developer", "crafting digital experiences", "let's build something amazing"
- Pop-ups over the first screen

## 9. Still missing

The page leaves these out until I supply them:

- Where I used C++ and Docker. The page lists them without a use.
- Mystic India's count. Its data says 37 states and territories, but India has 28 states and 8 union territories, so the page doesn't mention a number.

## 10. Done means

- A first-time visitor can say who I am and what I do within 10 seconds.
- Every fact is readable without JavaScript, and the page prints on one A4 sheet.
- It works on a laptop, an Android phone and an iPhone.
- Three real messages written with the form reached my inbox, one of them from a phone.
- Keyboard only and reduced motion have each been tested, and so has the page without any film.
- Scrolling stays smooth on a phone.
- Nothing in section 8 is on the site.
- Every ready-made file has a line in `assets/CREDITS.md` with its maker and its licence.
