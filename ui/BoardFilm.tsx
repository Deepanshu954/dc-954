'use client';

import { useEffect, useRef } from 'react';

import styles from './Header.module.css';
import { filmEnding, isNarrow, isPaused, onPause, wantsLessData, wantsStillness } from './motion.ts';

/** The header lights up by itself after this time, in milliseconds: `--power-at` in Header.module.css.
    If the film is there sooner, everything starts with the film. */
const POWER_AT = 3200;

/** How long the board takes to light up. */
const POWER_ON = 2800;

/** The machine comes on, and then traffic runs over its roads for as long as the header is in view. */
export function BoardFilm() {
  const [on, loop] = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)];

  useEffect(() => {
    if (wantsStillness() || wantsLessData()) return;
    return playHeader(on.current!, loop.current!);
  }, [on, loop]);

  return (
    <div className={styles.films} aria-hidden="true">
      <video ref={loop} loop muted playsInline preload="none" tabIndex={-1} />
      <video ref={on} muted playsInline preload="none" tabIndex={-1} />
    </div>
  );
}

function playHeader(on: HTMLVideoElement, loop: HTMLVideoElement) {
  const header = on.closest('header')!;
  const stage = on.closest<HTMLElement>('[data-ride-stage]');
  const listening = new AbortController();
  const { signal } = listening;

  // React leaves this out of the HTML, and without it browsers won't start a film by themselves.
  on.muted = true;
  loop.muted = true;

  /** The header's own clock, in milliseconds since it appeared. Everything in it waits for the same moment. */
  const clock = () => Number(header.querySelector('h1')!.getAnimations()[0]?.currentTime ?? 0);

  const address = (name: string) => `/films/header-${name}-${isNarrow() ? 'tall' : 'wide'}.${filmEnding(on)}`;

  // ---------- traffic ----------

  let isLit = false;
  let isInView = true;

  function updateTraffic() {
    const isCovered = stage?.hasAttribute('data-riding') ?? false;
    if (isLit && isInView && !isCovered && !isPaused()) loop.play().catch(() => {});
    else loop.pause();
  }

  function startTraffic() {
    isLit = true;
    updateTraffic();
  }

  // The film of the traffic begins where the other one ends, so nobody sees the change.
  loop.addEventListener('playing', () => {
    loop.dataset.shown = '';
    delete on.dataset.shown;
  }, { signal, once: true });

  const view = new IntersectionObserver(([entry]) => {
    isInView = entry!.isIntersecting;
    updateTraffic();
  });
  view.observe(loop);

  const forget = onPause(updateTraffic);
  const riding = new MutationObserver(updateTraffic);
  if (stage) riding.observe(stage, { attributeFilter: ['data-riding'] });

  // ---------- power ----------

  /** Everything in the header, and the hint below it, waits for the same moment. This brings that moment to now. */
  function powerUp() {
    for (const animation of (stage ?? header).getAnimations({ subtree: true })) animation.currentTime = POWER_AT;
  }

  let film = '';

  /** The whole film first, and only then the start. So it never stops halfway, on any browser. */
  async function start() {
    const reply = await fetch(address('on'), { signal });
    if (!reply.ok) return;
    film = URL.createObjectURL(await reply.blob());

    // Too late: the still picture is lighting up already. Or the visitor has scrolled on.
    if (signal.aborted || clock() > POWER_AT || scrollY > innerHeight / 2) return;

    on.src = film;
    await on.play();
    clearTimeout(byItself);
    on.dataset.shown = '';
    powerUp();
    loop.preload = 'auto';
  }

  const byItself = setTimeout(startTraffic, Math.max(0, POWER_AT + POWER_ON - clock()));
  on.addEventListener('ended', startTraffic, { signal });
  loop.src = address('loop');
  // Without the film, the still picture lights up by itself.
  start().catch(() => {});

  return () => {
    clearTimeout(byItself);
    listening.abort();
    URL.revokeObjectURL(film);
    view.disconnect();
    forget();
    riding.disconnect();
  };
}
