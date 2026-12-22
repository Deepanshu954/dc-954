import { Photo } from '../board/Photo.tsx';
import { mysticPicture } from '../board/pictures.ts';
import { mysticIndia } from '../content/facts.ts';
import styles from './MysticIndia.module.css';

export function MysticIndia() {
  return (
    <section id="mystic-india" className={styles.section} aria-labelledby="mystic-india-title">
      <div className={styles.words}>
        <h2 id="mystic-india-title">{mysticIndia.name}</h2>
        <p className={styles.kind}>{mysticIndia.kind}</p>
        <p>{mysticIndia.text}</p>

        <div className="links">
          <a href={mysticIndia.live}>Open {mysticIndia.name}</a>
          <a href={mysticIndia.code}>Read the code</a>
        </div>
      </div>

      <Photo className={styles.picture} picture={mysticPicture} sizes="(min-width: 760px) 50vw, 100vw" alt="" />
    </section>
  );
}
