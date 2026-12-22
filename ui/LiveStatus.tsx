'use client';

import { useEffect, useState } from 'react';

import styles from './TinyScale.module.css';

const LONGEST_WAIT = 90_000;

// Asks TinyScale if it's running, which also wakes its free server while the visitor reads.
// It only ever says "up", and only after hearing so. No answer may just mean it's still waking.
export function LiveStatus({ url }: { url: string }) {
  const [isUp, setIsUp] = useState(false);

  useEffect(() => {
    let isShown = true;

    fetch(url, { signal: AbortSignal.timeout(LONGEST_WAIT) })
      .then((answer) => answer.json())
      .then((answer) => isShown && setIsUp(answer.status === 'UP'))
      .catch(() => {});

    return () => {
      isShown = false;
    };
  }, [url]);

  return (
    <p className={styles.status} role="status">
      {isUp && 'TinyScale is up right now'}
    </p>
  );
}
