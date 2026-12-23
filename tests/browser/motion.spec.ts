// Everything that moves: who gets to see it, when it starts and stops, and that the page works just as well without it.

import { expect, type Page, test } from '@playwright/test';

import { benchmarks, problemSolving, ride, tinyscale } from '../../content/facts.ts';
import { middles } from '../../ui/ride/stops.ts';

test.beforeEach(async ({ context }) => {
  await context.route(tinyscale.health, (route) => route.fulfill({ json: { status: 'UP' } }));
});

/** Where the light on a heading has gone once it's all lit. */
const LIT = '0% 0px';

/** Collects the films a page asks for. */
function watchFilms(page: Page) {
  const films: string[] = [];
  page.on('request', (request) => request.url().includes('/films/') && films.push(request.url().split('/films/')[1]!));
  return films;
}

/** Scrolls to a moment of the ride, from 0 to 1. */
const rideTo = (page: Page, way: number) =>
  page.evaluate((share) => {
    const stage = document.querySelector<HTMLElement>('[data-ride-stage]')!;
    const track = stage.parentElement!;
    const start = track.getBoundingClientRect().top + scrollY - Number.parseFloat(getComputedStyle(stage).top);
    scrollTo({ top: start + share * (track.offsetHeight - stage.offsetHeight), behavior: 'instant' });
  }, way);

const captions = (page: Page) => page.locator('section[aria-labelledby="ride-title"] li');
const shownCaption = (page: Page) => page.locator('section[aria-labelledby="ride-title"] li[data-now]');

test.describe('the header', () => {
  test('powers on, and then traffic runs for as long as the header is in view', async ({ page }) => {
    await page.goto('/');

    const [loop, on] = [page.locator('header video').first(), page.locator('header video').last()];
    const isPlaying = (film: typeof loop) => film.evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0);

    await expect.poll(() => isPlaying(on)).toBe(true);
    await expect.poll(() => isPlaying(loop), { timeout: 15_000 }).toBe(true);
    await expect(loop).toBeVisible();

    await page.locator('#timeline').scrollIntoViewIfNeeded();
    await expect.poll(() => isPlaying(loop)).toBe(false);
  });

  test('powers on with its film even when the page itself took long to arrive', async ({ page }) => {
    await page.route('/', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 3600));
      await route.continue();
    });
    await page.goto('/');

    const on = page.locator('header video').last();
    await expect.poll(() => on.evaluate((video: HTMLVideoElement) => !video.paused || video.ended), { timeout: 3000 }).toBe(true);
    await expect(on).toHaveAttribute('data-shown', '');
  });

  test('has its full name and every label within a few seconds, even if no film arrives', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route('**/films/**', (route) => route.abort());
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('background-position', LIT, { timeout: 8000 });
    await expect.poll(() => page.locator('header nav a').evaluateAll((links) => links.map((link) => getComputedStyle(link).opacity)), { timeout: 8000 }).toEqual(Array(6).fill('1'));
  });
});

test.describe('the ride', () => {
  test('shows one caption at a time, in the order a redirect meets the parts', async ({ page }) => {
    await page.goto('/');
    await expect(shownCaption(page)).toHaveCount(0);

    const titles = [ride.title, ...ride.stops.map(({ part }) => part)];
    for (const [i, title] of titles.entries()) {
      await rideTo(page, middles[i]!);
      await expect(shownCaption(page)).toHaveCount(1);
      await expect(shownCaption(page).getByRole('heading')).toHaveText(title);
    }

    await rideTo(page, 0);
    await expect(shownCaption(page)).toHaveCount(0);
  });

  test('begins with a hint, which never gets in the way of the ride', async ({ page }) => {
    await page.goto('/');
    const hint = page.getByText('Scroll to follow one redirect');

    // Somebody who starts to scroll in the very moment in which the hint appears.
    await expect.poll(() => hint.evaluate((line) => Number(getComputedStyle(line).filter.match(/[\d.]+/)?.[0] ?? 1)), { timeout: 15_000, intervals: [50] }).toBeGreaterThan(0.2);
    await rideTo(page, middles[1]!);
    await expect(shownCaption(page)).toHaveCount(1);
    await expect(hint).toBeHidden();

    await rideTo(page, 0);
    await expect(hint).toBeVisible();
  });

  test('draws the film over the whole screen', async ({ page }) => {
    await page.goto('/');
    await rideTo(page, 0.5);

    const film = page.locator('[data-ride-stage] > canvas');
    await expect(film).toHaveCSS('opacity', '1', { timeout: 15_000 });

    // Every corner has a picture in it, and no two of these places look the same.
    const colours = await film.evaluate((canvas: HTMLCanvasElement) => {
      const pen = canvas.getContext('2d')!;
      return [[0.02, 0.02], [0.98, 0.02], [0.02, 0.98], [0.98, 0.98], [0.5, 0.5]].map(([x, y]) => [...pen.getImageData(canvas.width * x!, canvas.height * y!, 1, 1).data].join());
    });
    for (const colour of colours) expect(colour).not.toBe('0,0,0,0');
    expect(new Set(colours).size).toBeGreaterThan(2);
  });

  test('comes to rest on one whole picture, wherever the scrolling stops', async ({ page }) => {
    await page.goto('/');
    await rideTo(page, 0.5);
    await expect(page.locator('[data-ride-stage] > canvas')).toHaveCSS('opacity', '1', { timeout: 15_000 });

    // A second picture would be drawn half transparent. Count how often that happens once nothing scrolls any more.
    const blended = await page.evaluate(async () => {
      const { drawImage } = CanvasRenderingContext2D.prototype;
      let count = 0;
      CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...how: unknown[]) {
        if (this.canvas.parentElement?.matches('[data-ride-stage]') && this.globalAlpha > 0.02 && this.globalAlpha < 0.98) count++;
        return Reflect.apply(drawImage, this, how);
      };

      const middle = scrollY;
      for (const step of [3, 9, 16, 21]) {
        scrollTo({ top: middle + step, behavior: 'instant' });
        await new Promise((resolve) => setTimeout(resolve, 1200));
        count = 0;
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (count > 0) return count;
      }
      return count;
    });
    expect(blended).toBe(0);
  });

  test('stays on screen when somebody scrolls very fast', async ({ page }) => {
    await page.goto('/');
    await rideTo(page, 0.15);
    const film = page.locator('[data-ride-stage] > canvas');
    await expect(film).toHaveCSS('opacity', '1', { timeout: 15_000 });
    // Until the whole ride has arrived, there is nothing far away to jump to.
    await page.waitForFunction(() => performance.getEntriesByType('resource').some((entry) => entry.name.includes('/films/ride') && (entry as PerformanceResourceTiming).responseEnd > 0));

    await film.evaluate((canvas) => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      const look = () => {
        seen.push((canvas as HTMLElement).style.opacity);
        requestAnimationFrame(look);
      };
      look();
    });
    for (const way of [0.8, 0.3, 0.9]) {
      await rideTo(page, way);
      await page.waitForTimeout(700);
    }

    const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
    expect(seen.length).toBeGreaterThan(5);
    expect([...new Set(seen)]).toEqual(['1']);
  });

  test('can be skipped, and hides the header from the pointer but not from the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await rideTo(page, 0.5);

    const link = page.getByRole('link', { name: 'Skip the ride' });
    await expect(link).toHaveCSS('opacity', '1');
    const { x, y } = (await page.locator('header').getByRole('link', { name: 'Send a message' }).boundingBox())!;
    expect(await page.evaluate(([left, top]) => Boolean(document.elementFromPoint(left!, top!)?.closest('header')), [x + 5, y + 5])).toBe(false);

    await page.locator('header').getByRole('link', { name: 'LinkedIn' }).focus();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

    await rideTo(page, 0.5);
    await link.click();
    await expect(page.getByRole('heading', { name: tinyscale.name, exact: true })).toBeInViewport();
  });

  test('tells its story without the film too', async ({ page }) => {
    await page.route('**/films/**', (route) => route.fulfill({ status: 404 }));
    await page.goto('/');
    await rideTo(page, middles[2]!);

    await expect(shownCaption(page)).toContainText(ride.stops[1]!.text);
    await expect(page.locator('header img').first()).toBeInViewport();
  });
});

test.describe('traffic', () => {
  test('keeps arriving while parts are switched off', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-stream]').scrollIntoViewIfNeeded();

    const arrived = async () => Number((await page.locator('[data-count]').textContent())!.replace(',', ''));
    await expect.poll(arrived).toBeGreaterThan(50);

    for (const part of ['One app server', 'Redis', 'Kafka']) {
      await page.getByRole('radio', { name: part, exact: true }).check();
      const before = await arrived();
      await expect.poll(arrived).toBeGreaterThan(before + 100);
    }
  });

  test('of the load test counts up to all of its requests', async ({ page }) => {
    await page.goto('/');
    const count = page.getByText(`of ${benchmarks.results[0]!.requests.toLocaleString('en-US')}`);
    await count.scrollIntoViewIfNeeded();

    await expect.poll(async () => Number((await count.locator('b').textContent())!.replace(',', ''))).toBeGreaterThan(500);
  });
});

test('all 700 cells light up while the number counts along, and it ends on the real one', async ({ page }) => {
  await page.goto('/');
  const number = page.locator('#solved');
  await number.scrollIntoViewIfNeeded();

  await expect(number).not.toHaveText(problemSolving.solved);
  await expect(number).toHaveText(problemSolving.solved, { timeout: 15_000 });
});

test('Sentinel starts copies as traffic rises, and its picture gets hotter', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#sentinel');
  await section.locator('canvas').scrollIntoViewIfNeeded();

  const running = () => section.locator('i[data-on]').count();
  const heat = () => section.evaluate((element) => Number.parseFloat(getComputedStyle(element).getPropertyValue('--heat')));

  // Both are there from the first drawn frame on.
  await expect.poll(running).toBeGreaterThan(0);
  await expect.poll(heat).toBeGreaterThan(0);
  const [copies, warmth] = [await running(), await heat()];
  await expect.poll(running, { timeout: 25_000 }).toBeGreaterThan(copies);
  await expect.poll(heat, { timeout: 25_000 }).toBeGreaterThan(warmth + 0.1);
  expect(await running()).toBeLessThanOrEqual(6);
});

test('the display shines under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const display = page.locator('#mystic-india canvas');
  await display.scrollIntoViewIfNeeded();

  // How bright the light around the middle of the display is, from 0 to 1. A tile that's still off is dark, not bright.
  const light = () =>
    display.evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext('2d')!.getImageData(canvas.width * 0.45, canvas.height * 0.45, canvas.width * 0.1, canvas.height * 0.1);
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += (Math.max(data[i]!, data[i + 1]!, data[i + 2]!) * data[i + 3]!) / 255 ** 2;
      return sum / (data.length / 4);
    });

  // A flash or the passing band of light reaches 0.31 for a moment. Under the pointer it's 0.42, for as long as it stays.
  const BRIGHT = 0.36;
  const box = (await display.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(light, { timeout: 15_000 }).toBeGreaterThan(BRIGHT);
  await page.waitForTimeout(1500);
  expect(await light()).toBeGreaterThan(BRIGHT);

  await page.mouse.move(5, 5);
  await expect.poll(light, { timeout: 15_000 }).toBeLessThan(0.1);
});

test('the antenna flashes with every letter, and sending never makes the page longer', async ({ page }) => {
  await page.goto('/#contact');

  // A flash is over in half a second, so count them as they start.
  const antenna = page.locator('[data-antenna]');
  await antenna.evaluate((tip) => {
    const { animate } = tip;
    let flashes = 0;
    tip.animate = (...how) => {
      tip.setAttribute('data-flashes', String(++flashes));
      return animate.apply(tip, how);
    };
  });
  await page.getByLabel('Your name').pressSequentially('Asha');
  await expect(antenna).toHaveAttribute('data-flashes', '4');

  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  await page.getByRole('textbox', { name: 'Message' }).fill('Could we talk this week?');
  const link = page.getByRole('link', { name: 'Open in your mail app' });
  await link.evaluate((element) => element.addEventListener('click', (event) => event.preventDefault(), { once: true }));
  const before = await height();
  await link.click();

  for (let i = 0; i < 8; i++) {
    expect(await height()).toBeLessThan(before + 120); // The form's own answer takes a line or two.
    await page.waitForTimeout(150);
  }
});

test('headings and years are lit once they have been in view', async ({ page }) => {
  await page.goto('/');

  for (const heading of await page.locator('h2[data-arrive]').all()) {
    await heading.scrollIntoViewIfNeeded();
    await page.evaluate(() => scrollBy({ top: 260, behavior: 'instant' }));
    await expect(heading).toHaveCSS('background-position', LIT);
  }
});

test('one button stops everything that moves by itself, and starts it again', async ({ page }) => {
  await page.goto('/');
  const loop = page.locator('header video').first();
  const isPlaying = () => loop.evaluate((video: HTMLVideoElement) => !video.paused);
  await expect.poll(isPlaying, { timeout: 15_000 }).toBe(true);

  await page.getByRole('button', { name: 'Pause all movement' }).click();
  await expect.poll(isPlaying).toBe(false);

  const count = page.locator('[data-count]');
  await page.locator('[data-stream]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const paused = await count.textContent();
  await page.waitForTimeout(1200);
  expect(await count.textContent()).toBe(paused);

  // What the visitor does still works: the ride follows the scrolling.
  await rideTo(page, middles[1]!);
  await expect(shownCaption(page)).toHaveCount(1);

  await rideTo(page, 0);
  await page.getByRole('button', { name: 'Start all movement' }).click();
  await expect.poll(isPlaying).toBe(true);
  await page.locator('[data-stream]').scrollIntoViewIfNeeded();
  await expect.poll(() => count.textContent()).not.toBe(paused);
});

test.describe('for people who asked for less movement', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('no film is loaded, and the ride is a list that can be read at once', async ({ page }) => {
    const films = watchFilms(page);
    await page.goto('/');

    for (const caption of await captions(page).all()) await expect(caption).toHaveCSS('opacity', '1');
    await expect(page.getByRole('link', { name: 'Skip the ride' })).toBeHidden();
    for (const heading of await page.locator('h2').all()) await expect(heading).toHaveCSS('color', 'rgb(227, 231, 224)');

    // From top to bottom, so that everything which waits for its turn gets it.
    for (const part of await page.locator('main > *').all()) await part.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(films).toEqual([]);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});

test('with data saver on, no film is loaded', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const films = watchFilms(page);
  await page.goto('/');

  for (const part of await page.locator('main > *').all()) await part.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(films).toEqual([]);
});

test('films wait until the page itself is there', async ({ page }) => {
  let isLoaded = false;
  const early: string[] = [];
  page.on('load', () => (isLoaded = true));
  page.on('request', (request) => !isLoaded && request.url().includes('/films/ride') && early.push(request.url()));

  await page.goto('/');
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some(({ name }) => name.includes('/films/ride')))).toBe(true);
  expect(early).toEqual([]);
});
