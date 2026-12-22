// The form, the server code and the email library together, with a stand-in email service at the end.

import { randomUUID } from 'node:crypto';

import { expect, type Page, test } from '@playwright/test';

import { tinyscale } from '../../content/facts.ts';

// Each test counts as its own visitor, so they don't use up each other's three messages an hour.
test.use({ extraHTTPHeaders: async ({}, use) => use({ 'x-forwarded-for': randomUUID() }) });

test.beforeEach(async ({ context, page }) => {
  await context.route(tinyscale.health, (route) => route.abort());
  await page.goto('/#contact');
});

const message = (page: Page) => page.getByRole('textbox', { name: 'Message' });
const send = (page: Page) => page.getByRole('button', { name: 'Send message' }).click();
const answer = (page: Page) => page.locator('#contact form').getByRole('status');

async function fillIn(page: Page, text: string) {
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Your email').fill('asha@example.com');
  await message(page).fill(text);
}

async function inbox(text: string) {
  const emails = await (await fetch('http://localhost:3955')).json();
  return emails.filter((email: { text: string }) => email.text.includes(text));
}

test('mistakes are explained next to the fields, and the first one gets the cursor', async ({ page }) => {
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Your email').fill('asha@');
  await send(page);

  await expect(page.getByLabel('Your email')).toBeFocused();
  await expect(page.getByLabel('Your email')).toHaveAccessibleDescription('Enter a full email address, like name@example.com.');
  await expect(message(page)).toHaveAccessibleDescription('Write your message.');
  await expect(page.getByLabel('Your name')).toHaveAccessibleDescription('');
});

test('a message arrives, and a reply to it would go to the visitor', async ({ page }) => {
  const text = `Could we talk this week? ${randomUUID()}`;
  await fillIn(page, text);
  await send(page);

  await expect(answer(page)).toHaveText("201 Message sent. It's in my inbox.");
  await expect(message(page)).toHaveValue('');

  const [email, ...more] = await inbox(text);
  expect(more).toEqual([]);
  expect(email).toMatchObject({ subject: 'Message from Asha Rao', reply_to: 'asha@example.com', to: 'name@example.com' });
});

test('pressing the button twice sends one message', async ({ page }) => {
  const text = `Only once, please. ${randomUUID()}`;
  await fillIn(page, text);
  await page.getByRole('button', { name: 'Send message' }).dblclick();

  await expect(answer(page)).toContainText('201');
  expect(await inbox(text)).toHaveLength(1);
});

test('when the email service is down, the message is still there and can be sent again', async ({ page }) => {
  await fillIn(page, 'Please break the email service.');
  await send(page);

  await expect(answer(page)).toContainText("502 The email service didn't answer. Your message is still here.");
  await expect(message(page)).toHaveValue('Please break the email service.');
  await expect(answer(page).getByRole('link', { name: 'message me on LinkedIn' })).toBeVisible();

  await message(page).fill(`Working again? ${randomUUID()}`);
  await send(page);
  await expect(answer(page)).toContainText('201');
});

test('without a connection, the form says so and keeps the message', async ({ page, context }) => {
  await fillIn(page, 'Are you there?');
  await context.setOffline(true);
  await send(page);

  await expect(answer(page)).toContainText("Your message didn't go out. It's still here.");
  await expect(message(page)).toHaveValue('Are you there?');
});

test('the fourth message in an hour is refused, with another way to get in touch', async ({ page }) => {
  for (let i = 1; i <= 4; i++) {
    await fillIn(page, `Message ${i}. ${randomUUID()}`);
    await send(page);
    await expect(answer(page)).toContainText(i <= 3 ? '201' : '429');
    if (i <= 3) await expect(message(page)).toHaveValue('');
  }

  await expect(answer(page).getByRole('link', { name: 'message me on LinkedIn' })).toBeVisible();
});
