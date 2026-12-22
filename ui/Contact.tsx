import { Photo } from '../board/Photo.tsx';
import { antenna } from '../board/pictures.ts';
import { links, person } from '../content/facts.ts';
import { ContactForm } from './ContactForm.tsx';
import { CopyEmail } from './CopyEmail.tsx';
import styles from './Contact.module.css';

export function Contact() {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <div className={styles.side}>
        <h2 id="contact-title">Send a message</h2>

        <ul className={styles.ways}>
          {person.email && (
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a> <CopyEmail email={person.email} />
            </li>
          )}
          <li><a href={links.linkedin}>LinkedIn</a></li>
          <li><a href={links.github}>GitHub</a></li>
          {person.resume && <li><a href={person.resume}>Résumé (PDF)</a></li>}
        </ul>
      </div>

      <div className={styles.message}>
        <ContactForm email={person.email} linkedin={links.linkedin} />

        <p className={styles.noForm}>The form needs JavaScript, and it&apos;s switched off in this browser. The links here work without it.</p>
      </div>

      {/* The antenna lights up when a message goes out. */}
      <div className={styles.antenna}>
        <Photo picture={antenna.standby} sizes="(min-width: 1100px) 28vw, 320px" alt="" />
        <Photo className={styles.lit} picture={antenna.lit} sizes="(min-width: 1100px) 28vw, 320px" alt="" />
        <i />
      </div>
    </section>
  );
}
