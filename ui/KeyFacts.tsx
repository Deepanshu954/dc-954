import type { CSSProperties } from 'react';

import { identity } from '../content/facts.ts';
import styles from './KeyFacts.module.css';

// The gold contacts along the edge of the board, each carrying one fact.
export function KeyFacts() {
  return (
    <dl className={styles.facts} aria-label="Key facts" data-arrive>
      {identity.map(({ label, value }, i) => (
        <div key={label} style={{ '--turn': i } as CSSProperties}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
