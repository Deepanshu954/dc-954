'use client';

import { useEffect, useRef } from 'react';

import { wantsStillness } from '../motion.ts';
import { fitCanvas, whileVisible } from '../while-visible.ts';
import { chance } from './timetable.ts';
import styles from './Torrent.module.css';

type Props = { rate: number; all: number; text: string };

/** The load test again, at its own speed: every dot is one redirect, until all of them are through. */
export function Torrent({ rate, all, text }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLElement>(null);

  useEffect(() => {
    if (wantsStillness()) return;
    return playTorrent(canvas.current!, rate, all, (through) => (count.current!.textContent = through.toLocaleString('en-US')));
  }, [rate, all]);

  return (
    <div className={styles.torrent} aria-hidden="true">
      <div className={styles.road}>
        <canvas ref={canvas} />
      </div>
      <p>
        <span>{text}</span> <span><b ref={count}>0</b> of {all.toLocaleString('en-US')}</span>
      </p>
    </div>
  );
}

function playTorrent(canvas: HTMLCanvasElement, rate: number, all: number, onCount: (through: number) => void) {
  const pen = canvas.getContext('2d')!;
  let time = 0;

  // Everyone needs about a second to cross, some a little less and some a little more.
  const slowest = 1.5;

  return whileVisible(canvas, (step) => {
    time += step;

    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    fitCanvas(canvas, pen, width, height);
    pen.globalCompositeOperation = 'lighter';
    pen.lineCap = 'round';

    const first = Math.max(0, Math.ceil((time - slowest) * rate));
    const last = Math.min(all, Math.floor(time * rate));
    const size = Math.max(2, height * 0.02);

    // Three groups, from calm to hot, so the stream has depth.
    for (const [group, colour] of ['#c24a12', '#ff7a33', '#ffc79a'].entries()) {
      pen.beginPath();
      for (let i = first; i < last; i++) {
        if (i % 3 !== group) continue;
        const crossing = 0.8 + chance(i, 2) * 0.7;
        const x = ((time - i / rate) / crossing) * (width + 40) - 20;
        if (x > width + 20) continue;

        // The middle of the road is busier than its sides.
        const aside = (chance(i, 3) + chance(i, 4)) / 2;
        const y = height * (0.1 + aside * 0.8);
        pen.moveTo(x, y);
        pen.lineTo(x - (size * 5) / crossing, y);
      }
      pen.strokeStyle = colour;
      pen.globalAlpha = 0.16;
      pen.lineWidth = size * 3.4;
      pen.stroke();
      pen.globalAlpha = 1;
      pen.lineWidth = size;
      pen.stroke();
    }

    onCount(Math.min(all, Math.max(0, Math.floor((time - 1) * rate))));
    return time * rate < all + slowest * rate;
  });
}
