'use client';

import { useEffect, useRef } from 'react';

import { drawings, type Scenario } from '../../board/diagram.ts';
import { isPaused, onPause, wantsStillness } from '../motion.ts';
import { playStream } from './play.ts';
import styles from './Stream.module.css';

/** Real traffic on top of the drawing: one dot for every redirect. It follows the switches beside the drawing. */
export function Stream() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (wantsStillness()) return;

    const layer = canvas.current!;
    const figure = layer.closest<HTMLElement>('[data-stream]')!;
    const count = figure.querySelector('[data-count]')!;
    const chosen = () => figure.querySelector<HTMLInputElement>('input:checked')!.value as Scenario;

    // The same width at which HowItWorks.module.css changes from one drawing to the other.
    const isWide = matchMedia('(min-width: 1000px)');
    let stop: (() => void) | undefined;
    let change: ((scenario: Scenario) => void) | undefined;

    function start() {
      stop?.();
      const drawing = isWide.matches ? drawings.wide : drawings.tall;
      ({ stop, change } = playStream(layer, drawing, chosen(), (arrived) => {
        count.textContent = arrived.toLocaleString('en-US');
      }));
    }

    const follow = () => change?.(chosen());

    // While movement is paused, the drawing shows the way with a still line, as it does without JavaScript.
    const showStream = () => (figure.dataset.stream = isPaused() ? '' : 'on');
    const forget = onPause(showStream);

    showStream();
    start();
    figure.addEventListener('change', follow);
    isWide.addEventListener('change', start);

    return () => {
      stop?.();
      forget();
      figure.dataset.stream = '';
      figure.removeEventListener('change', follow);
      isWide.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={canvas} className={styles.layer} aria-hidden="true" />;
}
