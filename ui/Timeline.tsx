import { Photo } from '../board/Photo.tsx';
import { memory } from '../board/pictures.ts';
import { certificates, education, timeline } from '../content/facts.ts';
import styles from './Timeline.module.css';

// The picture looks along five memory slots, one for each year. The last one is still open.
// On wide screens a line runs from each slot down to its year.
export function Timeline() {
  return (
    <section id="timeline" className={styles.section} aria-labelledby="timeline-title">
      <h2 id="timeline-title">Timeline</h2>

      <div className={styles.slots}>
        <Photo picture={memory.wide} tall={memory.tall} sizes="100vw" alt="" />
      </div>

      <ol className={styles.years}>
        {timeline.map(({ year, text }) => (
          <li key={year}>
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
