import { Photo } from '../board/Photo.tsx';
import { memoryPictures } from '../board/pictures.ts';
import { certificates, education, timeline } from '../content/facts.ts';
import styles from './Timeline.module.css';

const openSlot = timeline.length - 1;

// Four memory sticks and an open slot, one for each year.
export function Timeline() {
  return (
    <section id="timeline" className={styles.section} aria-labelledby="timeline-title">
      <h2 id="timeline-title">Timeline</h2>

      <ol className={styles.years}>
        {timeline.map(({ year, text }, i) => (
          <li key={year}>
            <div className={styles.slot}>
              {/* Each stick has its year printed on it. The open slot only has an outline. */}
              <Photo picture={memoryPictures[year]!} sizes="(min-width: 1000px) 56vw, 100vw" alt={i === openSlot ? '' : year} />
              {i === openSlot && <strong>{year}</strong>}
            </div>

            <p><span className={styles.onPaper}>{year}. </span>{text}</p>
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
