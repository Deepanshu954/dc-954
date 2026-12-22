import { drawings } from '../board/diagram.ts';
import { Plan } from '../board/Plan.tsx';
import { failures, tinyscale } from '../content/facts.ts';
import styles from './HowItWorks.module.css';

// The switches are ordinary radio buttons and the drawing follows them in CSS,
// so this works before any JavaScript arrives, or without it.
export function HowItWorks() {
  return (
    <div className={styles.how}>
      <h3>How a redirect travels</h3>

      <div className={styles.figure}>
        <div className={styles.controls}>
          <fieldset className={styles.switches}>
            <legend>Switch a part off</legend>

            {failures.map(({ id, label }) => (
              <label key={id}>
                <input type="radio" name="stopped" value={id} defaultChecked={id === 'none'} aria-describedby={`stopped-${id}`} />
                {label}
              </label>
            ))}
          </fieldset>

          <div className={styles.answers}>
            {failures.map(({ id, text }) => (
              <p key={id} id={`stopped-${id}`} data-when={id}>{text}</p>
            ))}
          </div>
        </div>

        <Plan className={styles.wide} drawing={drawings.wide} />
        <Plan className={styles.tall} drawing={drawings.tall} />

        <ul className={styles.key}>
          <li>The redirect</li>
          <li>The click, counted in the background</li>
        </ul>
      </div>

      <dl className={styles.design}>
        {tinyscale.design.map(({ part, fact }) => (
          <div key={part}>
            <dt>{part}</dt>
            <dd>{fact}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
