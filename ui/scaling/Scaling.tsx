'use client';

import { useEffect, useRef } from 'react';

import { wantsStillness } from '../motion.ts';
import { playScaling } from './play.ts';
import { MOST } from './scaler.ts';
import styles from './Scaling.module.css';

/** Traffic comes and goes, and the copies of the server are there before it. The picture beside it heats up as well. */
export function Scaling({ note }: { note: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const copies = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (wantsStillness()) return;

    const section = canvas.current!.closest('section')!;
    return playScaling(canvas.current!, {
      onHeat: (heat) => section.style.setProperty('--heat', heat.toFixed(3)),
      onCopies: (running) => [...copies.current!.children].forEach((copy, i) => copy.toggleAttribute('data-on', i < running)),
    });
  }, []);

  return (
    <div className={styles.scaling} aria-hidden="true">
      <canvas ref={canvas} />

      <ul>
        <li>Traffic</li>
        <li>What Sentinel expects</li>
        <li>
          Copies running
          <span ref={copies} className={styles.copies}>
            {Array.from({ length: MOST }, (_, i) => <i key={i} />)}
          </span>
        </li>
        <li>{note}</li>
      </ul>
    </div>
  );
}
