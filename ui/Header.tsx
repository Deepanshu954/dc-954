import type { CSSProperties } from 'react';

import { callouts } from '../board/callouts.ts';
import { boardTall, boardWide, widthsOf } from '../board/pictures.ts';
import { links, person } from '../content/facts.ts';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <p className={styles.handle}>{person.handle}</p>

        <ul className={styles.links}>
          <li><a href={links.github}>GitHub</a></li>
          <li><a href={links.linkedin}>LinkedIn</a></li>
          <li><a href={links.leetcode}>LeetCode</a></li>
          {person.resume && <li><a href={person.resume}>Résumé</a></li>}
        </ul>
      </div>

      <div className={styles.nameLine}>
        <h1 className={styles.name}>{person.name}</h1>
      </div>

      {/* Only on paper, where a link can't be clicked. */}
      <ul className={styles.addresses}>
        {[person.email, ...Object.values(links)].map((address) => address && <li key={address}>{address.replace('https://', '')}</li>)}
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

      <div className={styles.board}>
        <Board mood="standby" />
        <Board mood="lit" />
        <Callouts />
      </div>
    </header>
  );
}

// Two pictures of the same view. The lit one spreads over the standby one as the page opens.
function Board({ mood }: { mood: 'standby' | 'lit' }) {
  const wide = boardWide[mood];
  const tall = boardTall[mood];

  return (
    <picture className={mood === 'lit' ? `${styles.picture} ${styles.lit}` : styles.picture}>
      <source
        media="(max-width: 759px)"
        srcSet={widthsOf(tall)}
        sizes="100vw"
        width={tall[1]!.width}
        height={tall[1]!.height}
      />
      <img
        src={wide[0]!.src}
        srcSet={widthsOf(wide)}
        sizes="100vw"
        width={wide[1]!.width}
        height={wide[1]!.height}
        alt=""
        fetchPriority={mood === 'standby' ? 'high' : undefined}
      />
    </picture>
  );
}

function Callouts() {
  return (
    <nav className={styles.callouts} aria-label="Sections of this page">
      <ul>
        {callouts.map(({ text, section, part, label }) => (
          <li key={section}>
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
