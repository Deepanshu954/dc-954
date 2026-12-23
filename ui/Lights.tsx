'use client';

import { useEffect, useRef } from 'react';

import styles from './Lights.module.css';
import { filmEnding, isNarrow, isPaused, onPause, wantsLessData, wantsStillness } from './motion.ts';

type Props = {
  /** The film's name in public/films. */
  film: string;
  /** Another one for phones, where the picture is a different one too. */
  tall?: string;
};

/** Traffic on top of a still picture: a film of nothing but lights. It loads when it's nearly in view, and only runs while it is. */
export function Lights({ film, tall }: Props) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (wantsStillness() || wantsLessData()) return;

    const player = video.current!;
    // React leaves this out of the HTML, and without it browsers won't start a film by themselves.
    player.muted = true;

    let isNear = false;
    function run() {
      if (!isNear || isPaused()) return player.pause();
      if (!player.src) player.src = `/films/${tall && isNarrow() ? tall : film}.${filmEnding(player)}`;
      player.play().catch(() => {});
    }

    const view = new IntersectionObserver(
      ([entry]) => {
        isNear = entry!.isIntersecting;
        run();
      },
      { rootMargin: '25% 0px' },
    );
    view.observe(player);
    const forget = onPause(run);

    return () => {
      view.disconnect();
      forget();
    };
  }, [film, tall]);

  return (
    <video
      ref={video}
      className={styles.lights}
      loop
      muted
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
      onPlaying={({ currentTarget }) => (currentTarget.dataset.shown = '')}
    />
  );
}
