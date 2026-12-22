// Sends a message to the owner's inbox with Resend.

import { createHash } from 'node:crypto';

import { Resend } from 'resend';

import { type Delivery, DeliveryProblem } from './answer.ts';

const LONGEST_WAIT = 10_000;

export async function deliver(message: Delivery) {
  const { RESEND_API_KEY: key, CONTACT_TO: to } = process.env;
  if (!key || !to) throw new DeliveryProblem('RESEND_API_KEY or CONTACT_TO is not set');

  // Resend's own test address works at once, but only delivers to the Resend account's own inbox.
  const from = process.env.CONTACT_FROM ?? 'onboarding@resend.dev';

  const sending = new Resend(key).emails.send(
    {
      from: `DC-954 <${from}>`,
      to,
      replyTo: message.email,
      subject: `Message from ${message.name}`,
      text: `${message.message}\n\n${message.name}\n${message.email}`,
    },
    // The same message sent twice within a day arrives once, so trying again is always safe.
    { idempotencyKey: createHash('sha256').update(JSON.stringify(message)).digest('hex') },
  );

  let timer: NodeJS.Timeout | undefined;
  const tooSlow = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new DeliveryProblem('no answer in time')), LONGEST_WAIT);
  });

  try {
    const { error } = await Promise.race([sending, tooSlow]);
    if (error) throw new DeliveryProblem(error.name);
  } finally {
    clearTimeout(timer);
  }
}
