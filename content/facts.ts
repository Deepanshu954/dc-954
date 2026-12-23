// The only place facts live. Every value comes from SPEC.md, section 2.

export const person = {
  name: 'Deepanshu Chauhan',
  nameInHindi: 'दीपांशु चौहान',
  handle: 'DC-954',
  handleStory: 'DC for Deepanshu Chauhan. 954 from the handle I use everywhere.',
  role: 'Backend engineer. Java, Spring Boot, distributed systems.',
  available: 'May 2027',
  about:
    "I enjoy solving problems and understanding how things work. I've solved more than 700 DSA problems, and that gave me a simple approach: start with a solution that works, find what makes it slow, and then improve it. I follow the same approach when building software.",

  email: 'deepanshu95488@gmail.com',
  /** A PDF in the public folder. Take the phone number out of a new one before it goes in. */
  resume: '/Deepanshu-Chauhan-Resume.pdf',
};

export const links = {
  github: 'https://github.com/Deepanshu954',
  linkedin: 'https://linkedin.com/in/deepanshu954',
  leetcode: 'https://leetcode.com/u/Deepanshu954',
};

export const site = {
  /** Where the site is online. Links shared in chat apps get their picture from here. */
  address: 'https://deepanshu954.onrender.com',
  title: 'Deepanshu Chauhan, backend engineer',
  description:
    'Backend engineer working in Java, Spring Boot and distributed systems. See TinyScale, a URL shortener that kept answering while its parts were switched off one by one.',
  code: 'https://github.com/Deepanshu954/dc-954',
};

export const identity = [
  { label: 'Type', value: 'Backend engineer' },
  { label: 'Core', value: 'Java, Spring Boot' },
  { label: 'Data', value: 'PostgreSQL, Redis' },
  { label: 'Messaging', value: 'Kafka' },
  { label: 'Runs on', value: 'Docker' },
  { label: 'Ships', value: 'May 2027 (graduation)' },
];

export const tinyscale = {
  name: 'TinyScale',
  kind: 'URL shortener, my main project',
  text: "My main project is a URL shortener in Java and Spring Boot. It looks simple from the outside, but when many people open the same link, the database becomes the slow part. So I used Redis to cache links, moved click tracking to the background so the redirect never waits for it, and added rate limiting so one user can't overload the system.",
  live: 'https://deepanshu954.me',
  health: 'https://tinyscale-api.onrender.com/actuator/health/liveness',
  code: 'https://github.com/Deepanshu954/distributed-url-shortener',

  design: [
    { part: 'Gateway', fact: 'An nginx gateway splits traffic between two app servers.' },
    { part: 'IDs', fact: 'IDs are 40 bits, made without a central counter, and shown as 7 characters.' },
    { part: 'Cache', fact: 'Redirects read Redis first. Clicks travel through Kafka and are counted in the background.' },
    {
      part: 'Databases',
      fact: 'Links are spread over two PostgreSQL databases by consistent hashing, with 150 points on the ring for each. Each database has a copy.',
    },
    { part: 'Limits', fact: 'Each client gets a token bucket: 10 new links, 100 redirects and 300 reads a minute.' },
    { part: 'Failures', fact: 'Every dependency has its own circuit breaker.' },
  ],
};

export const benchmarks = {
  conditions: 'Measured on one 4-core machine on 22 December 2026.',
  report: 'docs/load-test.md',
  results: [
    {
      name: 'Heavy traffic',
      load: '1,000 redirects a second for 60 seconds',
      requests: 60001,
      failed: 0,
      speed: '95% answered within 7.3 ms',
    },
    {
      name: 'Parts switched off',
      load: '300 redirects a second while both copies, Redis, Kafka and one app server were stopped in turn',
      requests: 13797,
      failed: 0,
      speed: null,
    },
  ],
};

// The ride over the board: the parts of TinyScale in the order a redirect meets them. Worked out from the facts above.
export const ride = {
  title: 'Follow one redirect',
  text: 'Someone has just opened a short link on TinyScale, my URL shortener. This is the way it goes.',
  stops: [
    { part: 'The gateway', text: 'An nginx gateway splits traffic between two app servers.' },
    { part: 'The app server', text: "Each client gets 100 redirects a minute, so one user can't overload the system." },
    { part: 'The cache', text: 'Redirects read Redis first. The click travels through Kafka and is counted in the background.' },
    { part: 'Sent on', text: 'With 1,000 redirects a second, 95% were answered within 7.3 ms.', note: benchmarks.conditions },
  ] as { part: string; text: string; note?: string }[],
};

// Both tests are shown at their own speed: the first as a stream of dots, the second in the drawing.
export const loadTest = {
  rate: 1000,
  replay: 'One dot is one redirect, at the speed of the load test: 1,000 a second.',
};

export const failureTest = {
  replay: 'One dot is one redirect, at the speed of the failure test: 300 a second.',
};

// What a redirect does when a part is stopped. Worked out from the design facts above,
// for the switches on the TinyScale diagram.
export const failures = [
  {
    id: 'none',
    label: 'Nothing',
    text: 'The app server finds the link in Redis and sends the visitor on. The click goes to Kafka and is counted later.',
  },
  { id: 'redis', label: 'Redis', text: "Redis's circuit breaker opens, and the app server reads the link from PostgreSQL instead." },
  { id: 'kafka', label: 'Kafka', text: 'A redirect never waits for Kafka, so visitors are still sent on.' },
  { id: 'app', label: 'One app server', text: 'The gateway sends everyone to the other app server.' },
  { id: 'copies', label: 'Both copies', text: "The two main databases don't need their copies to answer." },
] as const;

export const sentinel = {
  name: 'Sentinel',
  kind: 'Team project, Smart India Hackathon 2025',
  text: 'Sentinel watches API traffic, predicts load and changes the number of servers before users feel it. I led the team at Smart India Hackathon 2025 and built part of the backend.',
  code: 'https://github.com/Deepanshu954/sentinel',
  drawing: 'A drawing of how it scales, with made-up traffic',

  design: [
    { part: 'Gateway', fact: 'Written in Go' },
    { part: 'Orchestrator', fact: 'Java and Spring Boot' },
    { part: 'Prediction', fact: 'A Python service that reads 26 traffic features' },
    { part: 'Scaling', fact: 'Runs 1 to 6 copies of a server, moves by two at most, then waits before moving again' },
  ],
};

export const mysticIndia = {
  name: 'Mystic India',
  kind: 'Small front-end project',
  text: "A site for exploring India's states, food and festivals, built with React and TypeScript.",
  live: 'https://mystic-india.netlify.app',
  code: 'https://github.com/Deepanshu954/Mystic_India',
};

export const tools = [
  { name: 'Java', use: "TinyScale, Sentinel's orchestrator, and most of the problems I've solved" },
  { name: 'Spring Boot', use: "TinyScale's app servers and Sentinel's orchestrator" },
  { name: 'PostgreSQL', use: 'Two databases, each with a copy, in TinyScale' },
  { name: 'Redis', use: 'Link cache and rate limiter in TinyScale' },
  { name: 'Kafka', use: 'Click tracking in TinyScale' },
];

// Listed without a use, because SPEC.md doesn't say where they were used.
export const otherTools = ['C++', 'Docker'];

export const problemSolving = {
  solved: '700+',
  solvedText: 'problems solved, most of them in Java',
  ratings: [
    { place: 'LeetCode', rating: 'Contest rating 1600+' },
    { place: 'CodeChef', rating: '3-star' },
  ],
};

export const timeline = [
  { year: '2023', text: 'Started B.Tech Computer Science at Bennett University.' },
  { year: '2024', text: 'Smart India Hackathon, team member. We worked on cutting carbon emissions from coal mining.' },
  { year: '2025', text: 'Smart India Hackathon, team leader, with Sentinel. Built Mystic India.' },
  { year: '2026', text: 'Rebuilt TinyScale, then load tested and failure tested it.' },
  { year: '2027', text: 'Graduating in May. This slot is open.' },
];

export const education = {
  degree: 'B.Tech Computer Science, final year',
  place: 'Bennett University, Greater Noida',
  years: '2023 to 2027',
  grade: 'CGPA 8.33',
};

export const certificates = ['AWS Cloud Practitioner', 'Operating Systems (Google)', 'Linux System Programming', 'Algorithmic Toolbox'];

// The board pictures show changed parts from this library, and its licence asks for the credit in the footer.
export const pictureCredit = {
  library: 'https://github.com/KiCad/kicad-packages3D',
  licence: 'https://creativecommons.org/licenses/by-sa/4.0/',
};
