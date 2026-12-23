import type { CSSProperties } from 'react';

import { Photo } from '../board/Photo.tsx';
import { skyline } from '../board/pictures.ts';
import { links, person } from '../content/facts.ts';
import { ContactForm } from './ContactForm.tsx';
import { CopyEmail } from './CopyEmail.tsx';
import { Lights } from './Lights.tsx';
import styles from './Contact.module.css';

export function Contact() {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <div className={styles.side}>
        <h2 id="contact-title" data-arrive>Send a message</h2>

        <ul className={styles.ways}>
          <li>
            <a href={`mailto:${person.email}`}>{person.email}</a> <CopyEmail email={person.email} />
          </li>
          <li><a href={links.linkedin}>LinkedIn</a></li>
          <li><a href={links.github}>GitHub</a></li>
          <li><a href={person.resume}>Résumé (PDF)</a></li>
        </ul>
      </div>

      <div className={styles.message}>
        <ContactForm email={person.email} />

        <p className={styles.noForm}>The form needs JavaScript, and it&apos;s switched off in this browser. The links here work without it.</p>
      </div>

      {/* The end of the page: the antenna, with the board on standby behind it. When a message leaves for the
          visitor's mail app, rings of light leave the antenna and the board comes on. */}
      <div className={styles.scene}>
        <div className={styles.view}>
          <Photo picture={skyline.standby} sizes="max(100vw, 640px)" alt="" />
          <Photo className={styles.lit} picture={skyline.lit} sizes="max(100vw, 640px)" alt="" />
          <Lights film="lights-skyline" />
          <b data-antenna />
          {[0, 1, 2, 3].map((turn) => <i key={turn} style={{ '--turn': turn } as CSSProperties} />)}
        </div>
      </div>
    </section>
  );
}
