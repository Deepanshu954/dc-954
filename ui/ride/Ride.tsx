'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import type { ride } from '../../content/facts.ts';
import { wantsStillness } from '../motion.ts';
import { playRide } from './film.ts';
import styles from './Ride.module.css';
import { stopAt } from './stops.ts';

type Props = {
  words: typeof ride;
  /** Where "Skip the ride" leads. */
  next: string;
  /** The header. The ride starts on its picture. */
  children: ReactNode;
};

/** The header, and the ride that begins when the visitor scrolls. Without movement, the ride is a list below the header. */
export function Ride({ words, next, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const captions = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const [trackPart, stagePart, canvasPart] = [track.current!, stage.current!, canvas.current!];
    const picture = stagePart.querySelector<HTMLElement>('[data-ride-from]');
    if (wantsStillness() || !picture) return;

    let current = -2;

    return playRide({ track: trackPart, stage: stagePart, canvas: canvasPart, picture }, (way) => {
      // The header's words leave with the first bit of scrolling, and the film darkens where the next section begins.
      stagePart.style.setProperty('--leave', String(Math.min(1, way / 0.055)));
      stagePart.style.setProperty('--end', String(Math.max(0, (way - 0.94) / 0.06)));
      stagePart.toggleAttribute('data-riding', way > 0.055);

      const stop = stopAt(way);
      if (stop === current) return;
      current = stop;
      [...captions.current!.children].forEach((caption, i) => caption.toggleAttribute('data-now', i === stop));
    });
  }, []);

  /** The header is out of sight during the ride. Whoever reaches it with the keyboard gets to see it. */
  function showHeader() {
    if (stage.current?.hasAttribute('data-riding')) scrollTo({ top: 0, behavior: 'instant' });
  }

  return (
    <div ref={track} className={styles.track}>
      <div ref={stage} className={styles.stage} data-ride-stage>
        <div className={styles.header} onFocus={showHeader}>{children}</div>

        <canvas ref={canvas} className={styles.film} aria-hidden="true" />
        <p className={styles.cue} aria-hidden="true">Scroll to follow one redirect</p>

        <section className={styles.words} aria-labelledby="ride-title">
          <ol ref={captions}>
            <li>
              <h2 id="ride-title">{words.title}</h2>
              <p>{words.text}</p>
            </li>

            {words.stops.map(({ part, text, note }, i) => (
              <li key={part}>
                <Pins lit={i + 1} of={words.stops.length} />
                <h3>{part}</h3>
                <p>{text}</p>
                {note && <p className={styles.note}>{note}</p>}
              </li>
            ))}
          </ol>

          <a className={styles.skip} href={next}>Skip the ride</a>
        </section>
      </div>
    </div>
  );
}

/** One pin for each stop, like the row of pins on a chip. The ones behind us are lit. */
function Pins({ lit, of }: { lit: number; of: number }) {
  return (
    <span className={styles.pins} aria-hidden="true">
      {Array.from({ length: of }, (_, i) => <i key={i} data-lit={i < lit || undefined} />)}
    </span>
  );
}
