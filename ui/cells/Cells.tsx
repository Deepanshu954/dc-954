'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import { wantsStillness } from '../motion.ts';
import styles from './Cells.module.css';
import { playCells } from './play.ts';

type Props = {
  className?: string;
  /** The same picture twice: all cells dark, and all of them lit. */
  dark: ReactNode;
  lit: ReactNode;
  /** The id of the number that counts along. */
  counts: string;
};

/** 700 cells, one for each solved problem. They light up one by one, and the ones under the pointer glow. */
export function Cells({ className = '', dark, lit, counts }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (wantsStillness()) return;

    const number = document.getElementById(counts)!;
    const final = number.textContent!;
    const stop = playCells(canvas.current!, box.current!.querySelector<HTMLImageElement>('[data-lit] img')!, (lit) => {
      number.textContent = lit < 700 ? String(lit) : final;
    });

    return () => {
      stop();
      number.textContent = final;
    };
  }, [counts]);

  return (
    <div ref={box} className={`${styles.cells} ${className}`} data-picture>
      {dark}
      <div className={styles.lit} data-lit>{lit}</div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
