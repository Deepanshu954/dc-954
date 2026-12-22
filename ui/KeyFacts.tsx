import { identity } from '../content/facts.ts';
import styles from './KeyFacts.module.css';

// The gold contacts along the edge of the board, each carrying one fact.
export function KeyFacts() {
  return (
    <dl className={styles.facts} aria-label="Key facts">
      {identity.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
