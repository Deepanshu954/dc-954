import { otherTools, tools } from '../content/facts.ts';
import styles from './Tools.module.css';

export function Tools() {
  return (
    <section id="tools" className={`row ${styles.section}`} aria-labelledby="tools-title">
      <h2 id="tools-title" data-arrive>Tools and where I used them</h2>

      <div>
        <dl className={styles.tools}>
          {tools.map(({ name, use }) => (
            <div key={name} data-arrive>
              <dt>{name}</dt>
              <dd>{use}</dd>
            </div>
          ))}
        </dl>

        <p className={styles.others}>I also use {otherTools.join(' and ')}.</p>
      </div>
    </section>
  );
}
