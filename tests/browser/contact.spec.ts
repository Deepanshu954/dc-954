// The contact form, up to the moment the visitor's own mail app takes over.

import { expect, type Locator, type Page, test } from '@playwright/test';

import { person, tinyscale } from '../../content/facts.ts';

test.beforeEach(async ({ context, page }) => {
  await context.route(tinyscale.health, (route) => route.abort());
  await context.route('https://mail.google.com/**', (route) => route.fulfill({ contentType: 'text/html', body: 'Gmail' }));
  await page.goto('/#contact');
});

const name = (page: Page) => page.getByLabel('Your name');
const message = (page: Page) => page.getByRole('textbox', { name: 'Message' });
const mailApp = (page: Page) => page.getByRole('link', { name: 'Open in your mail app' });
const gmail = (page: Page) => page.locator('#contact form').getByRole('link', { name: 'Write it in Gmail' });
const answer = (page: Page) => page.locator('#contact form').getByRole('status');

/** Clicks a link without leaving the page, because a test has no mail app to open, and gives the address it leads to. */
async function follow(link: Locator) {
  await link.evaluate((element) => element.addEventListener('click', (event) => event.preventDefault(), { once: true }));
  await link.click();

  return link.getAttribute('href');
}

test('mistakes are explained next to the fields, and the first one gets the cursor', async ({ page }) => {
  await name(page).fill('Asha Rao');
  await mailApp(page).click();

  await expect(message(page)).toBeFocused();
  await expect(message(page)).toHaveAccessibleDescription('Write your message.');
  await expect(name(page)).toHaveAccessibleDescription('');
  await expect(answer(page)).toBeEmpty();
});

test('the mail app opens with the message in it, and the board lights up', async ({ page }) => {
  await name(page).fill('Asha Rao');
  await message(page).fill('Could we talk this week?');

  expect(await follow(mailApp(page))).toBe(
    `mailto:${person.email}?subject=Message%20from%20Asha%20Rao&body=Could%20we%20talk%20this%20week%3F`,
  );
  await expect(answer(page)).toContainText('Press send there.');

  const reach = () => page.locator('#contact img').last().evaluate((litPicture) => getComputedStyle(litPicture).getPropertyValue('--reach'));
  await expect.poll(reach).toBe('126%');
});

test('a change made after opening it goes along the next time', async ({ page }) => {
  await name(page).fill('Asha Rao');
  await message(page).fill('Could we talk this week?');
  await follow(mailApp(page));

  await message(page).fill('Next week is better.');
  expect(await follow(mailApp(page))).toContain('&body=Next%20week%20is%20better.');
});

test('Enter in the name field works like the button', async ({ page }) => {
  await message(page).fill('Could we talk this week?');
  await name(page).press('Enter');
  await expect(name(page)).toHaveAccessibleDescription('Enter your name.');
});

test('Gmail opens in its own tab with the same message', async ({ page }) => {
  await name(page).fill('Asha Rao');
  await message(page).fill('Could we talk this week?');

  const [tab] = await Promise.all([page.waitForEvent('popup'), gmail(page).click()]);
  const sent = new URL(tab.url()).searchParams;

  expect(sent.get('to')).toBe(person.email);
  expect(sent.get('su')).toBe('Message from Asha Rao');
  expect(sent.get('body')).toBe('Could we talk this week?');
});

test('the email address can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy email' }).click();

  await expect(page.getByRole('button', { name: 'Email copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(person.email);
});

test('the résumé opens, and it has no phone number in it', async ({ page, request }) => {
  const link = page.locator('#contact').getByRole('link', { name: 'Résumé (PDF)' });
  const file = await request.get((await link.getAttribute('href'))!);

  expect(file.headers()['content-type']).toBe('application/pdf');
  expect((await file.body()).toString('latin1')).not.toMatch(/tel:/);
});
