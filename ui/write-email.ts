// Turns what's in the form into an email that the visitor sends from their own address.
// The site needs no mail server for that, and my reply goes straight back to them.

export type Field = 'name' | 'message';
export type Problems = Partial<Record<Field, string>>;
export type Email = { isReady: true; mailApp: string; gmail: string } | { isReady: false; problems: Problems };

/** Chrome on Windows ignores a mail link that is longer than this, without saying so. */
const LONGEST_LINK = 2048;

/** Mail apps expect both of the old line-ending characters. */
const encode = (text: string) => encodeURIComponent(text).replaceAll('%0A', '%0D%0A');

export function writeEmail(to: string, fields: Record<Field, string>): Email {
  // The name ends up in the subject, which has to stay on one line.
  const name = fields.name.trim().replace(/\s+/g, ' ');
  const message = fields.message.trim().replaceAll('\r\n', '\n');

  const subject = encode(`Message from ${name}`);
  const mailApp = `mailto:${to}?subject=${subject}&body=`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encode(to)}&su=${subject}&body=`;

  const tooMany = lettersPast(LONGEST_LINK - mailApp.length, message);
  const problems: Problems = {};

  if (!name) problems.name = 'Enter your name.';
  if (!message) problems.message = 'Write your message.';
  else if (tooMany > 0) {
    problems.message = `Shorten this by ${tooMany.toLocaleString('en-US')} characters. Mail apps can't take over a longer message.`;
  }

  if (Object.keys(problems).length > 0) return { isReady: false, problems };
  return { isReady: true, mailApp: mailApp + encode(message), gmail: gmail + encode(message) };
}

/** How many letters of the text don't fit in the room there is. In a link, one Hindi letter takes as much as nine English ones. */
function lettersPast(room: number, text: string): number {
  const letters = [...text];
  let used = 0;

  const fitting = letters.findIndex((letter) => {
    used += encode(letter).length;
    return used > room;
  });

  return fitting === -1 ? 0 : letters.length - fitting;
}
