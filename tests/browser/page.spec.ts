import { expect, type Page, test } from '@playwright/test';

import { failures, person, ride, site, timeline, tinyscale } from '../../content/facts.ts';

// TinyScale's own server is never called from a test. This answers in its place.
test.beforeEach(async ({ context }) => {
  await context.route(tinyscale.health, (route) => route.fulfill({ json: { status: 'UP' } }));
});

const loadPictures = (page: Page) =>
  page.evaluate(async () => {
    for (const picture of document.images) picture.loading = 'eager';
    await Promise.all([...document.images].map((picture) => picture.decode()));
  });

test('the page opens without errors, and every picture loads', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (line) => line.type() === 'error' && errors.push(line.text()));
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await loadPictures(page);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(person.name);
  await expect(page.getByText('TinyScale is up right now')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`nothing runs off the side at ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    // Whatever sticks out is cut off, so ask each piece of text and each control where it really is.
    const outside = await page.evaluate(() =>
      [...document.querySelectorAll('h1, h2, h3, p, a, dt, dd, td, th, input, textarea, button, label')]
        .filter((element) => element.checkVisibility({ visibilityProperty: true }) && !element.closest('[aria-hidden]'))
        .filter((element) => {
          const { left, right } = element.getBoundingClientRect();
          return left < -0.5 || right > document.documentElement.clientWidth + 0.5;
        })
        .map((element) => element.textContent),
    );

    expect(outside).toEqual([]);
  });
}

test('no text is smaller than 16 pixels, and every label in the drawing fits on its part', async ({ page }) => {
  await page.goto('/');

  for (const width of [360, 390, 768, 1000, 1200, 1440]) {
    await page.setViewportSize({ width, height: 800 });

    const tooSmall = await page.evaluate(() =>
      [...document.querySelectorAll('body *')]
        .filter((element) => element.checkVisibility({ visibilityProperty: true }))
        .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
        .map((element) => {
          // A drawing shrinks and grows with the screen, and its text with it.
          const zoom = element instanceof SVGGraphicsElement ? element.getScreenCTM()!.a : 1;
          return { text: element.textContent, size: parseFloat(getComputedStyle(element).fontSize) * zoom };
        })
        .filter(({ size }) => size < 15.99),
    );

    expect(tooSmall, `at ${width} pixels wide`).toEqual([]);

    const tooWide = await page.evaluate(() =>
      [...document.querySelectorAll('#tinyscale svg text')]
        .filter((label) => label.checkVisibility())
        .filter((label) => label.getBoundingClientRect().width > label.previousElementSibling!.getBoundingClientRect().width * 0.92)
        .map((label) => label.textContent),
    );

    expect(tooWide, `at ${width} pixels wide`).toEqual([]);
  }
});

test('the board at the end of the page reaches both sides of the screen', async ({ page }) => {
  await page.goto('/');

  for (const width of [320, 640, 768, 999, 1000, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const { left, right } = await page.locator('#contact img').first().evaluate((picture) => picture.getBoundingClientRect().toJSON());

    expect(left, `left side at ${width} pixels wide`).toBeLessThanOrEqual(0.5);
    expect(right, `right side at ${width} pixels wide`).toBeGreaterThanOrEqual(width - 0.5);
  }
});

test('it prints on one A4 page, with the pictures left out', async ({ page }) => {
  await page.goto('/');

  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(1);

  await page.emulateMedia({ media: 'print' });
  for (const { year, text } of timeline) await expect(page.getByText(`${year}${text}`)).toBeVisible();
  await expect(page.getByText(tinyscale.text)).toBeVisible();
  await expect(page.getByText('github.com/Deepanshu954', { exact: true })).toBeVisible();
  await expect(page.locator('img').first()).toBeHidden();
});

test('on paper, the name is set wide even when somebody prints at once', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-stretch', '125%');
});

test('on paper, a label is smaller than the fact it belongs to', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });

  const sizeOf = (text: string) => page.getByText(text, { exact: true }).first().evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

  expect(await sizeOf('Core')).toBeLessThan(await sizeOf('Java, Spring Boot'));
  expect(await sizeOf('Requests')).toBeLessThan(await sizeOf('60,001'));
});

test('switching a part off puts it out and says what happens', async ({ page }) => {
  await page.goto('/');

  for (const { id, label, text } of failures) {
    await page.getByRole('radio', { name: label, exact: true }).check();

    await expect(page.getByText(text)).toBeVisible();
    for (const other of failures) if (other.id !== id) await expect(page.getByText(other.text)).toBeHidden();

    // What is stopped goes dark, and everything else stays on.
    for (const part of await page.locator('[data-stream] svg:visible [data-stops]').all()) {
      const isStopped = (await part.getAttribute('data-stops')) === id;
      await expect(part).toHaveCSS('opacity', isStopped ? '0.28' : '1');
    }
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('everything can be read, the switches work, and the other ways to make contact are there', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(person.name);
    await expect(page.getByText(person.about)).toBeVisible();

    await page.getByRole('radio', { name: 'Redis' }).check();
    await expect(page.getByText(failures[1].text)).toBeVisible();
    await expect(page.locator('svg [data-when="redis"]:visible').first()).toBeVisible();
    for (const { text } of ride.stops) await expect(page.getByText(text).first()).toBeVisible();

    await expect(page.getByRole('link', { name: 'Open in your mail app' })).toBeHidden();
    await expect(page.getByText('The form needs JavaScript')).toBeVisible();
    await expect(page.locator('#contact').getByRole('link', { name: 'LinkedIn' })).toBeVisible();
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing moves, and the board is lit from the start', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('radio', { name: 'Kafka' }).check();

    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test('a keyboard reaches every link and control in reading order, with a ring around it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const names: string[] = [];
  let lastTop = -Infinity;

  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');

    const stop = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;

      const ringed = element.closest('label') ?? element;
      const label = element.getAttribute('aria-label') ?? (element as HTMLInputElement).labels?.[0]?.textContent;
      return {
        name: label ?? element.textContent ?? '',
        top: element.getBoundingClientRect().top + scrollY,
        ring: [element, ringed].some((e) => getComputedStyle(e).outlineStyle === 'solid'),
        inCallouts: Boolean(element.closest('nav')),
      };
    });

    if (!stop) break;
    names.push(stop.name);
    expect(stop.ring, `no ring around "${stop.name}"`).toBe(true);

    // The labels around the board stand in all sorts of places. Everything else runs down the page.
    if (!stop.inCallouts) {
      expect(stop.top, `"${stop.name}" comes too late`).toBeGreaterThan(lastTop - 700);
      lastTop = Math.max(lastTop, stop.top);
    }
  }

  expect(names.slice(0, 6)).toEqual(['Pause all movement', 'GitHub', 'LinkedIn', 'LeetCode', 'Résumé', 'Send a message']);
  expect(names).toContain('Nothing');
  expect(names).toContain('Open in your mail app');
});

test('an address with no page says so and leads back', async ({ page }) => {
  const answer = await page.goto('/nowhere');
  expect(answer?.status()).toBe(404);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This trace goes nowhere');
  await page.getByRole('link', { name: 'Back to the board' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(person.name);
});

test('a shared link shows a picture with the name, and every icon loads', async ({ page, request }) => {
  await page.goto('/');

  const shared = (name: string) => page.locator(`meta[property="${name}"]`).getAttribute('content');
  expect(await shared('og:title')).toContain(person.name);
  expect(await shared('og:image:alt')).toContain(person.name);
  expect([await shared('og:image:width'), await shared('og:image:height')]).toEqual(['1200', '630']);
  expect(await shared('og:image')).toContain(`${site.address}/`);

  // Some chat apps leave out a picture larger than 300 KB.
  const picture = await request.get(new URL((await shared('og:image'))!).pathname);
  expect(picture.headers()['content-type']).toBe('image/jpeg');
  expect((await picture.body()).length).toBeLessThan(300_000);

  for (const rel of ['icon', 'apple-touch-icon']) {
    const icon = await page.locator(`link[rel="${rel}"]`).first().getAttribute('href');
    expect((await request.get(icon!)).ok()).toBe(true);
  }
});
