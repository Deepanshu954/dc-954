// Stands in for Resend during the browser tests. It keeps every email it's given, so a test can read
// what would have arrived, and it breaks on purpose when a message asks it to.

import { createServer } from 'node:http';

const port = Number(process.argv[2]);
const sent: { text: string }[] = [];

createServer(async (request, response) => {
  const reply = (status: number, body: unknown) => {
    response.writeHead(status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  };

  if (request.method !== 'POST') return reply(200, sent);

  let body = '';
  for await (const chunk of request) body += chunk;
  const email = JSON.parse(body);

  if (email.text.includes('break the email service')) {
    return reply(500, { name: 'application_error', message: 'Broken on purpose' });
  }

  sent.push(email);
  reply(200, { id: `email-${sent.length}` });
}).listen(port);
