import { Photo } from '../board/Photo.tsx';
import { sentinelPicture } from '../board/pictures.ts';
import { sentinel } from '../content/facts.ts';
import styles from './Sentinel.module.css';

export function Sentinel() {
  return (
    <section id="sentinel" className={styles.section} aria-labelledby="sentinel-title">
      <Photo className={styles.picture} picture={sentinelPicture} sizes="(min-width: 1000px) 60vw, 100vw" alt="" />

      <div className={styles.words}>
        <h2 id="sentinel-title" className={styles.title}>{sentinel.name}</h2>
        <p className={styles.kind}>{sentinel.kind}</p>
        <p>{sentinel.text}</p>

        <dl className={styles.design}>
          {sentinel.design.map(({ part, fact }) => (
            <div key={part}>
              <dt>{part}</dt>
              <dd>{fact}</dd>
            </div>
          ))}
        </dl>

        <div className="links">
          <a href={sentinel.code}>Read the code</a>
        </div>
      </div>
    </section>
  );
}
