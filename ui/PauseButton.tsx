'use client';

import { useState } from 'react';

import styles from './Header.module.css';
import { pauseMovement } from './motion.ts';

export function PauseButton() {
  const [isPaused, setIsPaused] = useState(false);
  const name = isPaused ? 'Start all movement' : 'Pause all movement';

  function change() {
    pauseMovement(!isPaused);
    setIsPaused(!isPaused);
  }

  return (
    <button className={styles.pause} type="button" aria-label={name} title={name} onClick={change}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={isPaused ? 'M3 1l12 7-12 7z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z'} />
      </svg>
    </button>
  );
}
