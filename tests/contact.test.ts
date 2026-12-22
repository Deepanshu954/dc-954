// The contact form's rules: what counts as a message, and what the server does with one.

import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import { createAnswer, type Delivery } from '../app/api/contact/answer.ts';
import { checkMessage } from '../app/api/contact/check-message.ts';
import { deliver } from '../app/api/contact/deliver.ts';
import { createLimiter, createMemoryLimiter } from '../app/api/contact/limit.ts';
import { emailLink } from '../ui/email-link.ts';

const good = { name: 'Asha Rao', email: 'asha@example.com', message: 'We have a backend role open in June.' };

// What the browser sends: the three fields, the hidden one, and how long the form was open.
const filled = { ...good, website: '', openedFor: 9000 };

function post(body: unknown, visitor = '203.0.113.7') {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': visitor },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function setUp({ emailWorks = true } = {}) {
  const delivered: Delivery[] = [];
  const service = { works: emailWorks };

  const answer = createAnswer({
    limiter: createMemoryLimiter(),
    async deliver(message) {
      if (!service.works) throw new Error('the email service is down');
      delivered.push(message);
    },
  });

  return { answer, delivered, service };
}

afterEach(() => mock.restoreAll());

// ---------- what counts as a message ----------

test('a complete message is accepted, without the spaces around it', () => {
  const result = checkMessage({ name: '  Asha Rao ', email: ' asha@example.com ', message: ' Hello \n' });

  assert.deepEqual(result, { ok: true, message: { name: 'Asha Rao', email: 'asha@example.com', message: 'Hello' } });
});

test('each empty field gets its own explanation', () => {
  const result = checkMessage({ name: ' ', email: '', message: '\n' });

  assert.ok(!result.ok);
  assert.deepEqual(Object.keys(result.problems), ['name', 'email', 'message']);
});

test('an incomplete email address is refused', () => {
  for (const email of ['asha', 'asha@', 'asha@example', '@example.com', 'asha rao@example.com', 'a@b@example.com']) {
    const result = checkMessage({ ...good, email });
    assert.ok(!result.ok && result.problems.email, `accepted ${email}`);
  }
});

test('an unusual but real email address is accepted', () => {
  for (const email of ['first.last+jobs@mail.example.co.in', "o'neil@example.com", '1@example.io']) {
    assert.ok(checkMessage({ ...good, email }).ok, `refused ${email}`);
  }
});

test('a message that is too long says how long it is', () => {
  const result = checkMessage({ ...good, message: 'a'.repeat(5240) });

  assert.ok(!result.ok);
  assert.match(result.problems.message ?? '', /5,000.*5,240/);
});

test('values that are not text count as empty', () => {
  for (const input of [null, undefined, 'text', 7, [], {}, { name: 5, email: ['a@example.com'], message: { text: 'hi' } }]) {
    const result = checkMessage(input);
    assert.ok(!result.ok && result.problems.name && result.problems.email && result.problems.message);
  }
});

test('a line break in the name becomes a space, so it cannot split the email subject', () => {
  const result = checkMessage({ ...good, name: 'Asha\r\nBcc: everyone' });

  assert.ok(result.ok);
  assert.equal(result.message.name, 'Asha Bcc: everyone');
});

// ---------- what the server does ----------

test('a good message is delivered once and answered with 201', async () => {
  const { answer, delivered } = setUp();
  const reply = await answer(post(filled));

  assert.equal(reply.status, 201);
  assert.deepEqual(await reply.json(), { outcome: 'sent' });
  assert.deepEqual(delivered, [good]);
});

test('a message with mistakes is answered with 400 and not delivered', async () => {
  const { answer, delivered } = setUp();
  const reply = await answer(post({ ...filled, email: 'asha' }));
  const body = await reply.json();

  assert.equal(reply.status, 400);
  assert.equal(body.outcome, 'invalid');
  assert.deepEqual(Object.keys(body.problems), ['email']);
  assert.equal(delivered.length, 0);
});

test('a message that fills in the hidden field is not delivered, and says so', async () => {
  const { answer, delivered } = setUp();
  const reply = await answer(post({ ...filled, website: 'https://spam.example' }));

  assert.equal(reply.status, 400);
  assert.deepEqual(await reply.json(), { outcome: 'blocked' });
  assert.equal(delivered.length, 0);
});

test('a message sent within three seconds of opening the form is not delivered', async () => {
  const { answer, delivered } = setUp();

  for (const openedFor of [0, 2999, undefined, '9000', Number.NaN]) {
    const reply = await answer(post({ ...filled, openedFor }));
    assert.equal(reply.status, 400);
    assert.deepEqual(await reply.json(), { outcome: 'blocked' });
  }

  assert.equal(delivered.length, 0);
  assert.equal((await answer(post({ ...filled, openedFor: 3000 }))).status, 201);
});

test('the fourth message in an hour from one visitor is answered with 429', async () => {
  const { answer, delivered } = setUp();
  const statuses = [];

  for (let i = 0; i < 4; i++) statuses.push((await answer(post(filled))).status);

  assert.deepEqual(statuses, [201, 201, 201, 429]);
  assert.equal(delivered.length, 3);
  assert.equal((await answer(post(filled, '198.51.100.4'))).status, 201, 'another visitor can still write');
});

test('mistakes do not use up the three messages', async () => {
  const { answer } = setUp();

  for (let i = 0; i < 5; i++) await answer(post({ ...filled, name: '' }));

  assert.equal((await answer(post(filled))).status, 201);
});

test('when the email service fails the answer is 502, and trying again still works', async () => {
  const { answer, delivered, service } = setUp({ emailWorks: false });
  mock.method(console, 'error', () => {});

  for (let i = 0; i < 4; i++) {
    const reply = await answer(post(filled));
    assert.equal(reply.status, 502);
    assert.deepEqual(await reply.json(), { outcome: 'failed' });
  }

  service.works = true;
  assert.equal((await answer(post(filled))).status, 201);
  assert.equal(delivered.length, 1);
});

test('nothing the visitor wrote is ever logged', async () => {
  const lines: unknown[] = [];
  for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
    mock.method(console, level, (...parts: unknown[]) => lines.push(parts.map(String).join(' ')));
  }

  const answer = createAnswer({
    limiter: createMemoryLimiter(),
    async deliver(message) {
      // Some services repeat the message inside their error text.
      throw new Error(`could not deliver ${JSON.stringify(message)}`);
    },
  });
  await answer(post(filled));

  const log = lines.join('\n');
  assert.ok(log.length > 0, 'the owner should see that something failed');
  for (const secret of Object.values(good)) assert.ok(!log.includes(secret), `logged "${secret}"`);
});

test('anything that is not a small JSON message is refused', async () => {
  const { answer, delivered } = setUp();

  assert.equal((await answer(post('{"name":'))).status, 400);
  assert.equal((await answer(post({ ...filled, message: 'a'.repeat(60_000) }))).status, 413);

  const asForm = new Request('http://localhost/api/contact', { method: 'POST', body: new URLSearchParams(good) });
  assert.equal((await answer(asForm)).status, 415);
  assert.equal(delivered.length, 0);
});

test('the limit resets an hour after the first message', async () => {
  let now = 1_000_000;
  const limiter = createMemoryLimiter(() => now);

  for (let i = 0; i < 3; i++) assert.equal(await limiter.take('a'), true);
  assert.equal(await limiter.take('a'), false);

  now += 59 * 60_000;
  assert.equal(await limiter.take('a'), false);

  now += 60_000;
  assert.equal(await limiter.take('a'), true);
});

// ---------- when the form can't send ----------

test("the visitor's own mail app opens with the message in it, whatever characters it has", () => {
  const message = 'Q&A at 5? 100% yes + coffee #1\nनमस्ते';
  const link = new URL(emailLink('name@example.com', { name: 'Asha & co', message }));

  assert.equal(link.protocol + link.pathname, 'mailto:name@example.com');
  assert.doesNotMatch(link.search, /\+/, 'mail apps show a plus sign instead of a space');

  const parts = Object.fromEntries(link.search.slice(1).split('&').map((part) => part.split('=').map(decodeURIComponent)));
  assert.deepEqual(parts, { subject: 'Message from Asha & co', body: message.replace('\n', '\r\n') });
});

// ---------- settings ----------

// Vercel lets you save a setting with nothing in it. That has to mean the same as no setting at all.

/** Runs with these settings, and catches every request before it leaves this computer. */
async function withSettings(settings: Record<string, string>, reply: Response, run: () => Promise<unknown>) {
  const before = { ...process.env };
  const requests: { address: string; body: string }[] = [];

  mock.method(globalThis, 'fetch', async (address: string | URL, options?: RequestInit) => {
    requests.push({ address: String(address), body: String(options?.body) });
    return reply.clone();
  });
  Object.assign(process.env, settings);

  try {
    await run();
  } finally {
    process.env = before;
  }

  return requests;
}

test('with an empty sender setting, messages still come from the test address', async () => {
  const settings = { RESEND_API_KEY: 'stand-in', CONTACT_TO: 'name@example.com', CONTACT_FROM: '' };
  const [request] = await withSettings(settings, Response.json({ id: 'email-1' }), () => deliver(good));

  assert.equal(JSON.parse(request?.body ?? '{}').from, 'DC-954 <onboarding@resend.dev>');
});

test('with empty Upstash settings, the ones from the Vercel Marketplace are used', async () => {
  const settings = {
    UPSTASH_REDIS_REST_URL: '',
    UPSTASH_REDIS_REST_TOKEN: '',
    KV_REST_API_URL: 'https://count.example.com',
    KV_REST_API_TOKEN: 'stand-in',
  };
  const refused = Response.json({ error: 'stand-in' }, { status: 400 });
  const requests = await withSettings(settings, refused, async () => {
    assert.equal(await createLimiter().take('a'), true, 'a message still goes out when the count fails');
  });

  assert.match(requests[0]?.address ?? 'no request', /^https:\/\/count\.example\.com/);
});
