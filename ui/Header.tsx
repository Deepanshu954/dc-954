import type { CSSProperties } from 'react';

import { callouts } from '../board/callouts.ts';
import { Photo } from '../board/Photo.tsx';
import { boardTall, boardWide } from '../board/pictures.ts';
import { links, person } from '../content/facts.ts';
import { BoardFilm } from './BoardFilm.tsx';
import styles from './Header.module.css';
import { PauseButton } from './PauseButton.tsx';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <p className={styles.handle}>{person.handle}</p>
        <PauseButton />

        <ul className={styles.links}>
          <li><a href={links.github}>GitHub</a></li>
          <li><a href={links.linkedin}>LinkedIn</a></li>
          <li><a href={links.leetcode}>LeetCode</a></li>
          <li><a href={person.resume}>Résumé</a></li>
        </ul>
      </div>

      <div className={styles.nameLine}>
        <h1 className={styles.name}>{person.name}</h1>
      </div>

      {/* Only on paper, where a link can't be clicked. */}
      <ul className={styles.addresses}>
        {[person.email, ...Object.values(links)].map((address) => <li key={address}>{address.replace('https://', '')}</li>)}
      </ul>

      <div className={styles.intro}>
        <p className={styles.role}>
          {/* One line for the job, one for the tools. */}
          {person.role.split(/(?<=\.) /).map((line) => <span key={line}>{line} </span>)}
        </p>

        <div className={styles.start}>
          <a className="button" href="#contact">Send a message</a>
          <p>Available from {person.available}</p>
        </div>
      </div>

      {/* Two pictures of the same view. The lit one spreads over the standby one as the page opens,
          unless the film of it is there in time. */}
      <div className={styles.board}>
        <div className={styles.picture} data-ride-from>
          <Photo picture={boardWide.standby} tall={boardTall.standby} sizes="100vw" alt="" loading="eager" fetchPriority="high" />
        </div>
        <div className={`${styles.picture} ${styles.lit}`}>
          <Photo picture={boardWide.lit} tall={boardTall.lit} sizes="100vw" alt="" loading="eager" />
        </div>
        <BoardFilm />
        <Callouts />
      </div>
    </header>
  );
}

function Callouts() {
  return (
    <nav className={styles.callouts} aria-label="Sections of this page">
      <ul>
        {callouts.map(({ text, section, part, label }, i) => (
          <li key={section} style={{ '--turn': i } as CSSProperties}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M${part.x} ${part.y}L${label.x} ${label.y}`} />
            </svg>

            <i style={{ left: `${part.x}%`, top: `${part.y}%` }} />

            <a href={`#${section}`} data-runs={label.runs} style={{ '--x': `${label.x}%`, '--y': `${label.y}%` } as CSSProperties}>
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
