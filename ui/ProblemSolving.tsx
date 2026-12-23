import { Photo } from '../board/Photo.tsx';
import { cellsPicture } from '../board/pictures.ts';
import { person, problemSolving } from '../content/facts.ts';
import { Cells } from './cells/Cells.tsx';
import styles from './ProblemSolving.module.css';

const SIZES = '(min-width: 1000px) 62vw, 100vw';

export function ProblemSolving() {
  return (
    <section id="problem-solving" className={styles.section} aria-labelledby="problem-solving-title">
      <Cells
        className={styles.picture}
        dark={<Photo picture={cellsPicture.dark} sizes={SIZES} alt="" />}
        lit={<Photo picture={cellsPicture.lit} sizes={SIZES} alt="" />}
        counts="solved"
      />

      <div className={styles.words}>
        <h2 id="problem-solving-title" data-arrive>Problem solving</h2>
        <p className={styles.about}>{person.about}</p>

        <dl className={styles.numbers}>
          <div>
            <dt>{problemSolving.solvedText}</dt>
            <dd id="solved">{problemSolving.solved}</dd>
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
