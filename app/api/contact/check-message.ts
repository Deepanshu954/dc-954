// What counts as a message. The form and the server both use this, so they always agree.

export type Message = { name: string; email: string; message: string };
export type Problems = Partial<Record<keyof Message, string>>;
export type Checked = { ok: true; message: Message } | { ok: false; problems: Problems };

/** Anything sent sooner than this after the form opened, in milliseconds, is taken for a program. */
export const SHORTEST_TIME = 3000;

const LONGEST = { name: 100, email: 254, message: 5000 };

// Something before the @, something after it, and a dot in the second part.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const tooLong = (field: keyof Message, length: number) =>
  `Keep this under ${LONGEST[field].toLocaleString('en-US')} characters. It has ${length.toLocaleString('en-US')} now.`;

export function checkMessage(input: unknown): Checked {
  const fields = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;

  const message: Message = {
    // The name ends up in the email's subject, which has to stay on one line.
    name: asText(fields.name).replace(/\s+/g, ' '),
    email: asText(fields.email),
    message: asText(fields.message),
  };

  const problems: Problems = {};

  if (!message.name) problems.name = 'Enter your name.';
  else if (message.name.length > LONGEST.name) problems.name = tooLong('name', message.name.length);

  if (!message.email) problems.email = 'Enter your email address, so I can reply.';
  else if (message.email.length > LONGEST.email) problems.email = tooLong('email', message.email.length);
  else if (!EMAIL.test(message.email)) problems.email = 'Enter a full email address, like name@example.com.';

  if (!message.message) problems.message = 'Write your message.';
  else if (message.message.length > LONGEST.message) problems.message = tooLong('message', message.message.length);

  return Object.keys(problems).length > 0 ? { ok: false, problems } : { ok: true, message };
}
