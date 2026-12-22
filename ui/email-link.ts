import type { Message } from '../app/api/contact/check-message.ts';

/** Opens the visitor's own mail app with their message already in it. */
export function emailLink(to: string, { name, message }: Pick<Message, 'name' | 'message'>) {
  const subject = encodeURIComponent(`Message from ${name}`);
  const body = encodeURIComponent(message.replace(/\r?\n/g, '\r\n'));

  return `mailto:${to}?subject=${subject}&body=${body}`;
}
