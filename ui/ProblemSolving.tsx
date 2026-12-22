import { Photo } from '../board/Photo.tsx';
import { cellsPicture } from '../board/pictures.ts';
import { person, problemSolving } from '../content/facts.ts';
import styles from './ProblemSolving.module.css';

export function ProblemSolving() {
  return (
    <section id="problem-solving" className={styles.section} aria-labelledby="problem-solving-title">
      <Photo className={styles.picture} picture={cellsPicture} sizes="(min-width: 1000px) 62vw, 100vw" alt="" />

      <div className={styles.words}>
        <h2 id="problem-solving-title">Problem solving</h2>
        <p className={styles.about}>{person.about}</p>

        <dl className={styles.numbers}>
          <div>
            <dt>{problemSolving.solvedText}</dt>
            <dd>{problemSolving.solved}</dd>
          </div>

          {problemSolving.ratings.map(({ place, rating }) => (
            <div key={place}>
              <dt>{place}</dt>
              <dd>{rating}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
