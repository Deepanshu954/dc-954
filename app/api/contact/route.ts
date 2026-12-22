import { createAnswer } from './answer.ts';
import { deliver } from './deliver.ts';
import { createLimiter } from './limit.ts';

export const POST = createAnswer({ limiter: createLimiter(), deliver });
