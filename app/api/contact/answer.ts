// Takes one message from the form: checks it, keeps spam out, delivers it.
// The parts that reach the outside world are passed in, so the tests can replace them.

import { checkMessage, type Message, type Problems, SHORTEST_TIME } from './check-message.ts';
import type { Limiter } from './limit.ts';

export type Delivery = Message;

export type Outcome =
  | { outcome: 'sent' | 'blocked' | 'limited' | 'failed' }
  | { outcome: 'invalid'; problems: Problems };

/** Why a delivery failed. The code is short and never repeats anything the visitor wrote. */
export class DeliveryProblem extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

const LARGEST_BODY = 40_000;

const reply = (status: number, outcome: Outcome) => Response.json(outcome, { status });

// Vercel sets both headers itself, so a visitor can't invent an address.
const visitorOf = (request: Request) =>
  request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

type Tools = { limiter: Limiter; deliver: (message: Delivery) => Promise<void> };

export function createAnswer({ limiter, deliver }: Tools) {
  return async function answer(request: Request): Promise<Response> {
    if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { outcome: 'blocked' });

    const body = await request.text();
    if (body.length > LARGEST_BODY) return reply(413, { outcome: 'blocked' });

    let input: Record<string, unknown> | null;
    try {
      input = JSON.parse(body);
    } catch {
      return reply(400, { outcome: 'blocked' });
    }

    // Programs fill in the field people can't see, and they're quicker than people.
    const openedFor = typeof input?.openedFor === 'number' ? input.openedFor : 0;
    if (input?.website || !(openedFor >= SHORTEST_TIME)) return reply(400, { outcome: 'blocked' });

    const checked = checkMessage(input);
    if (!checked.ok) return reply(400, { outcome: 'invalid', problems: checked.problems });

    const visitor = visitorOf(request);
    if (!(await limiter.take(visitor))) return reply(429, { outcome: 'limited' });

    try {
      await deliver(checked.message);
      return reply(201, { outcome: 'sent' });
    } catch (error) {
      await limiter.giveBack(visitor);

      // Only the code: an email service may repeat the message inside its error text.
      console.error('Contact form: not delivered.', error instanceof DeliveryProblem ? error.code : 'unexpected error');
      return reply(502, { outcome: 'failed' });
    }
  };
}
