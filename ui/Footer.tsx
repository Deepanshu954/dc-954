import { person, site } from '../content/facts.ts';
import styles from './Footer.module.css';
import { Signature } from './Signature.tsx';

const LICENCE = 'https://creativecommons.org/licenses/by-sa/4.0/';

export function Footer() {
  // This page is built once for each update, so the day it was built is the day it last changed.
  const updated = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

  return (
    <footer className={styles.footer}>
      <Signature className={styles.signature} />

      <div className={styles.notes}>
        <p>
          <strong>{person.handle}</strong> {person.handleStory}
        </p>
        <p>
          Designed by me, built with AI coding tools. <a href={site.code}>Read this site&apos;s code</a>
        </p>
        <p>
          The board pictures contain parts from the KiCad libraries, changed, and are shared under <a href={LICENCE}>CC BY-SA 4.0</a>.
        </p>
        <p>Last updated {updated}</p>
      </div>
    </footer>
  );
}
