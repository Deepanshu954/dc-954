import type { Metadata } from 'next';
import Link from 'next/link';

import { Photo } from '../board/Photo.tsx';
import { boardWide } from '../board/pictures.ts';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="lost">
      <Photo picture={boardWide.standby} sizes="max(100vw, 178vh)" alt="" />

      <div>
        <p>404</p>
        <h1>This trace goes nowhere</h1>
        <p>There&apos;s no page at this address.</p>
        <Link className="button" href="/">Back to the board</Link>
      </div>
    </main>
  );
}
