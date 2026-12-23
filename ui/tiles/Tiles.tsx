'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import { wantsStillness } from '../motion.ts';
import { playTiles } from './play.ts';
import styles from './Tiles.module.css';

/** The display on the board. Its tiles come on one by one, and shine where the pointer is. */
export function Tiles({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!wantsStillness()) return playTiles(canvas.current!);
  }, []);

  return (
    <div className={styles.tiles} data-picture>
      {children}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
