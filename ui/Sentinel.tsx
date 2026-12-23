import { Photo } from '../board/Photo.tsx';
import { sentinelPicture } from '../board/pictures.ts';
import { sentinel } from '../content/facts.ts';
import { Scaling } from './scaling/Scaling.tsx';
import styles from './Sentinel.module.css';

const SIZES = '(min-width: 1000px) 60vw, 100vw';

export function Sentinel() {
  return (
    <section id="sentinel" className={styles.section} aria-labelledby="sentinel-title">
      {/* The heat sink gets as hot as the traffic in the drawing below. Without the drawing, it's simply on. */}
      <div className={styles.picture} data-picture>
        <Photo picture={sentinelPicture.standby} sizes={SIZES} alt="" />
        <Photo className={styles.hot} picture={sentinelPicture.lit} sizes={SIZES} alt="" />
      </div>

      <div className={styles.words}>
        <h2 id="sentinel-title" className={styles.title} data-arrive>{sentinel.name}</h2>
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

      <Scaling note={sentinel.drawing} />
    </section>
  );
}
