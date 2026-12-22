// The contact form writes an email that the visitor sends from their own address.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { writeEmail } from '../ui/write-email.ts';

const to = 'name@example.com';
const good = { name: 'Asha Rao', message: 'We have a backend role open in June.' };

/** Reads an address back the way a mail app does. */
function partsOf(address: string) {
  const { protocol, host, pathname, search } = new URL(address);
  const values = search.slice(1).split('&').map((part) => part.split('=').map(decodeURIComponent));

  return { goesTo: `${protocol}${host}${pathname}`, ...Object.fromEntries(values) };
}

test('the mail app and Gmail get the same email', () => {
  const email = writeEmail(to, good);
  assert.ok(email.isReady);

  assert.deepEqual(partsOf(email.mailApp), {
    goesTo: 'mailto:name@example.com',
    subject: 'Message from Asha Rao',
    body: good.message,
  });

  assert.deepEqual(partsOf(email.gmail), {
    goesTo: 'https:mail.google.com/mail/',
    view: 'cm',
    fs: '1',
    to: 'name@example.com',
    su: 'Message from Asha Rao',
    body: good.message,
  });
});

test('every character arrives as it was typed', () => {
  const email = writeEmail(to, { name: 'Asha & co', message: 'Q&A at 5? 100% yes + coffee #1\nनमस्ते' });
  assert.ok(email.isReady);

  assert.equal(partsOf(email.mailApp).subject, 'Message from Asha & co');
  assert.equal(partsOf(email.mailApp).body, 'Q&A at 5? 100% yes + coffee #1\r\nनमस्ते');
  assert.doesNotMatch(email.mailApp, /\+/, 'mail apps show a plus sign instead of a space');
});

test('spaces around the text go, and the name stays on one line', () => {
  const email = writeEmail(to, { name: '  Asha\n Rao ', message: ' Hello \n' });
  assert.ok(email.isReady);

  assert.equal(partsOf(email.mailApp).subject, 'Message from Asha Rao');
  assert.equal(partsOf(email.mailApp).body, 'Hello');
});

test('each empty field gets its own explanation', () => {
  const email = writeEmail(to, { name: ' ', message: '\n' });
  assert.ok(!email.isReady);

  assert.deepEqual(email.problems, { name: 'Enter your name.', message: 'Write your message.' });
});

test('a message that is too long for a mail link says how much has to go', () => {
  for (const letter of ['a', 'न']) {
    const message = letter.repeat(3000);
    const email = writeEmail(to, { ...good, message });
    assert.ok(!email.isReady);

    // Do what it says, and it fits.
    const tooMany = Number(email.problems.message?.match(/by ([\d,]+) characters/)?.[1]?.replace(',', ''));
    assert.ok(tooMany > 0, email.problems.message);

    const shorter = writeEmail(to, { ...good, message: message.slice(tooMany) });
    assert.ok(shorter.isReady && shorter.mailApp.length <= 2048);
    assert.ok(shorter.mailApp.length > 1900, 'it asked for more than needed');
  }
});
