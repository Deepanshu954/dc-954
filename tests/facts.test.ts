// Facts live in one file, match SPEC.md word for word, and appear nowhere else in the code.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { inflateSync } from 'node:zlib';

import {
  benchmarks,
  certificates,
  education,
  failureTest,
  links,
  loadTest,
  mysticIndia,
  person,
  problemSolving,
  ride,
  sentinel,
  site,
  tinyscale,
} from '../content/facts.ts';

const root = join(import.meta.dirname, '..');
const spec = readFileSync(join(root, 'SPEC.md'), 'utf8');

function sourceFiles(...folders: string[]) {
  return folders.flatMap((folder) =>
    readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(ts|tsx|css)$/.test(file))
      .map((file) => join(folder, file)),
  );
}

test('the paragraphs are used exactly as the owner wrote them in SPEC.md', () => {
  for (const text of [person.about, person.role, tinyscale.text, sentinel.text, mysticIndia.text]) {
    assert.ok(spec.includes(text), `not in SPEC.md: "${text.slice(0, 60)}..."`);
  }
});

test('names, numbers, certificates and links are the ones in SPEC.md', () => {
  const about = [person.name, person.nameInHindi, person.handleStory, person.email, person.available, education.place, education.years, education.grade];
  const numbers = [problemSolving.solved, ...problemSolving.ratings.map(({ rating }) => rating)];
  const addresses = [...Object.values(links), site.address, tinyscale.live, tinyscale.code, tinyscale.health, sentinel.code, mysticIndia.live, mysticIndia.code];

  for (const fact of [...about, ...numbers, ...certificates, ...addresses]) {
    const written = fact.replace('https://', '').toLowerCase();
    assert.ok(spec.toLowerCase().includes(written), `not in SPEC.md: "${fact}"`);
  }
});

test('every design detail of TinyScale is written in SPEC.md', () => {
  for (const { fact } of tinyscale.design) {
    assert.ok(spec.includes(fact), `not in SPEC.md: "${fact}"`);
  }
});

test('a benchmark is never shown without its conditions', () => {
  assert.match(benchmarks.conditions, /4-core machine on 22 December 2026/);
  assert.equal(benchmarks.results.length, 2);

  for (const result of benchmarks.results) {
    assert.ok(result.load.length > 0);
    assert.ok(spec.includes(`${result.failed} of ${result.requests.toLocaleString('en-US')} failed`));
  }
});

test('the ride and the moving drawings use no number that is not a fact already', () => {
  const known = JSON.stringify([tinyscale, benchmarks]);

  for (const words of [JSON.stringify(ride), loadTest.replay, failureTest.replay]) {
    for (const number of words.match(/\d[\d,.]*\d|\d/g) ?? []) assert.ok(known.includes(number), `${number} in "${words.slice(0, 60)}" is not a fact about TinyScale`);
  }
});

test('Sentinel makes no speed or request-count claims', () => {
  assert.doesNotMatch(JSON.stringify(sentinel), /\bms\b|millisecond|latency|requests? (a|per) second|\d+ requests/i);
});

test('facts are written in content/facts.ts and nowhere else', () => {
  const facts = [/Deepanshu/i, /Chauhan/, /Bennett/, /github\.com/, /linkedin\.com/, /leetcode\.com/, /60,?001/, /13,?797/, /7\.3 ms/, /8\.33/, /700\+/, /1600\+/];

  for (const file of sourceFiles('app', 'ui', 'board')) {
    const code = readFileSync(join(root, file), 'utf8');

    for (const fact of facts) {
      assert.doesNotMatch(code, fact, `${file} repeats a fact that belongs in content/facts.ts`);
    }
  }
});

test('no email address is written in the code, except one published on purpose in facts.ts', () => {
  const allowed = [person.email];

  for (const file of sourceFiles('app', 'ui', 'board', 'content')) {
    const found = readFileSync(join(root, file), 'utf8').match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [];

    for (const address of found) {
      assert.ok(allowed.includes(address), `${file} holds an email address`);
    }
  }
});

/** The text of a PDF's pages. Its parts are packed, and its letters are often spaced out one by one, like (12)-3(34). */
function textOf(pdf: Buffer) {
  const parts = [...pdf.toString('latin1').matchAll(/stream\r?\n(.*?)endstream/gs)].map(([, packed]) => {
    try {
      return inflateSync(Buffer.from(packed!, 'latin1')).toString('latin1');
    } catch {
      return '';
    }
  });

  return parts.filter((part) => part.includes(' Tf ')).join('\n').replace(/\)-?[\d.]+\(/g, '');
}

test('the résumé gives away no phone number', () => {
  const pdf = readFileSync(join(root, 'public', person.resume));
  const text = textOf(pdf);

  assert.match(text, /Chauhan/, "the résumé's text can't be read, so check it by hand");
  assert.doesNotMatch(text, /\+\d{2}[ -]?\d{4}|\d{10}/);
  assert.doesNotMatch(pdf.toString('latin1'), /tel:/);
});
