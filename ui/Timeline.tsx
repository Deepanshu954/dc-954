import type { CSSProperties } from 'react';

import { Photo } from '../board/Photo.tsx';
import { memory } from '../board/pictures.ts';
import { certificates, education, timeline } from '../content/facts.ts';
import { Lights } from './Lights.tsx';
import styles from './Timeline.module.css';

// The picture looks along five memory slots, one for each year. The last one is still open.
// They light up one after another. On wide screens a line runs from each slot down to its year.
export function Timeline() {
  return (
    <section id="timeline" className={styles.section} aria-labelledby="timeline-title">
      <h2 id="timeline-title" data-arrive>Timeline</h2>

      <div className={styles.slots} data-arrive>
        <Photo picture={memory.wide.standby} tall={memory.tall.standby} sizes="100vw" alt="" />
        <Photo className={styles.lit} picture={memory.wide.lit} tall={memory.tall.lit} sizes="100vw" alt="" />
        <Lights film="lights-memory-wide" tall="lights-memory-tall" />
      </div>

      <ol className={styles.years}>
        {timeline.map(({ year, text }, i) => (
          <li key={year} style={{ '--turn': i } as CSSProperties} data-arrive>
            <time dateTime={year}>{year}</time>
            <p>{text}</p>
          </li>
        ))}
      </ol>

      <div className={styles.papers}>
        <div>
          <h3>Education</h3>
          <p>{education.degree}</p>
          <p>{education.place}</p>
          <p>{education.years}. {education.grade}</p>
        </div>

        <div>
          <h3>Certificates</h3>
          <ul>
            {certificates.map((certificate) => <li key={certificate}>{certificate}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
