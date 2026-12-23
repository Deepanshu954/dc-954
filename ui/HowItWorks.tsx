import { drawings } from '../board/diagram.ts';
import { Plan } from '../board/Plan.tsx';
import { failures, failureTest, tinyscale } from '../content/facts.ts';
import styles from './HowItWorks.module.css';
import { Stream } from './stream/Stream.tsx';

// The switches are ordinary radio buttons and the drawing follows them in CSS, so this works before any JavaScript
// arrives, or without it. The stream of redirects comes on top.
export function HowItWorks() {
  return (
    <div className={styles.how}>
      <h3>How a redirect travels</h3>

      <div className={styles.figure} data-stream="">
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

        <div className={styles.drawing}>
          <Plan className={styles.wide} drawing={drawings.wide} />
          <Plan className={styles.tall} drawing={drawings.tall} />
          <Stream />
        </div>

        <div className={styles.legend}>
          <ul className={styles.key}>
            <li>The redirect</li>
            <li>The click, counted in the background</li>
          </ul>
          <p className={styles.speed}>{failureTest.replay}</p>
          <p className={styles.count} aria-hidden="true">
            <b data-count>0</b> sent on, <b>0</b> lost
          </p>
        </div>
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
