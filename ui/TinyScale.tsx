import { Photo } from '../board/Photo.tsx';
import { tinyscalePicture } from '../board/pictures.ts';
import { benchmarks, loadTest, tinyscale } from '../content/facts.ts';
import { HowItWorks } from './HowItWorks.tsx';
import { Lights } from './Lights.tsx';
import { LiveStatus } from './LiveStatus.tsx';
import { Torrent } from './stream/Torrent.tsx';
import styles from './TinyScale.module.css';

export function TinyScale() {
  return (
    <section id="tinyscale" className={styles.section} aria-labelledby="tinyscale-title">
      <div className={styles.picture} data-picture>
        <Photo picture={tinyscalePicture} sizes="max(100vw, 750px)" alt="" />
        <Lights film="lights-tinyscale" />
      </div>

      <div className={styles.content}>
        <h2 id="tinyscale-title" className={styles.title} data-arrive>{tinyscale.name}</h2>

        <div className={`row ${styles.about}`}>
          <p className={styles.kind}>{tinyscale.kind}</p>

          <div>
            <p className={styles.text}>{tinyscale.text}</p>

            <div className="links">
              <a href={tinyscale.live}>Open {tinyscale.name}</a>
              <a href={tinyscale.code}>Read the code</a>
              <LiveStatus url={tinyscale.health} />
            </div>
          </div>
        </div>

        <Torrent rate={loadTest.rate} all={benchmarks.results[0]!.requests} text={loadTest.replay} />
        <LoadTests />
        <HowItWorks />
      </div>
    </section>
  );
}

function LoadTests() {
  return (
    <div className={`row ${styles.tests}`}>
      <h3 id="load-tests">Load tests</h3>

      <div>
        <table aria-labelledby="load-tests">
          <thead>
            <tr>
              <th scope="col">Test</th>
              <th scope="col">Requests</th>
              <th scope="col">Failed</th>
            </tr>
          </thead>

          {benchmarks.results.map(({ name, load, requests, failed, speed }) => (
            <tbody key={name}>
              <tr>
                <th scope="row">{name}</th>
                <td>{requests.toLocaleString('en-US')}</td>
                <td>{failed}</td>
              </tr>
              <tr>
                <td colSpan={3}>{load}{speed && `. ${speed}`}.</td>
              </tr>
            </tbody>
          ))}
        </table>

        <p>
          {benchmarks.conditions} <a href={`${tinyscale.code}/blob/HEAD/${benchmarks.report}`}>Read the full report</a>
        </p>
      </div>
    </div>
  );
}
