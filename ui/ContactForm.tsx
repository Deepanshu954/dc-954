'use client';

import { type FormEvent, type MouseEvent, type ReactNode, useRef, useState } from 'react';

import styles from './ContactForm.module.css';
import { wantsStillness } from './motion.ts';
import { type Field, type Problems, writeEmail } from './write-email.ts';

export function ContactForm({ email }: { email: string }) {
  const [problems, setProblems] = useState<Problems>({});
  const [openedIn, setOpenedIn] = useState<'mailApp' | 'gmail'>();
  const mailApp = useRef<HTMLAnchorElement>(null);

  // The links are filled in at the last moment, so they always hold what's in the form right then.
  function handOver(event: MouseEvent<HTMLAnchorElement>, to: 'mailApp' | 'gmail') {
    const link = event.currentTarget;
    const form = link.closest('form')!;
    const fields = new FormData(form);
    const written = writeEmail(email, { name: String(fields.get('name')), message: String(fields.get('message')) });

    if (written.isReady) {
      link.href = written[to];
      setProblems({});
      setOpenedIn(to);
      return;
    }

    event.preventDefault();
    setProblems(written.problems);
    setOpenedIn(undefined);

    const first = form.elements.namedItem(Object.keys(written.problems)[0]!);
    if (first instanceof HTMLElement) first.focus();
  }

  /** Every letter lights up the tip of the antenna. */
  function charge() {
    if (wantsStillness()) return;
    document.querySelector('[data-antenna]')!.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.5 }], { duration: 520, easing: 'ease-out' });
  }

  function pressEnter(event: FormEvent) {
    event.preventDefault();
    mailApp.current?.click();
  }

  return (
    <form className={styles.form} onSubmit={pressEnter} onInput={charge} data-status={openedIn && 'opened'}>
      <FormField name="name" label="Your name" problem={problems.name}>
        {(field) => <input {...field} type="text" autoComplete="name" maxLength={100} />}
      </FormField>

      <FormField name="message" label="Message" problem={problems.message}>
        {(field) => <textarea {...field} rows={6} />}
      </FormField>

      <div className={styles.ways}>
        <a ref={mailApp} className="button" href={`mailto:${email}`} onClick={(event) => handOver(event, 'mailApp')}>
          Open in your mail app
        </a>
        <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${email}`} target="_blank" rel="noreferrer" onClick={(event) => handOver(event, 'gmail')}>
          Write it in Gmail
        </a>
      </div>

      <p className={styles.status} role="status">
        {openedIn === 'mailApp' && <>Your mail app should open with the message in it. Press send there. If nothing opens, use Gmail.</>}
        {openedIn === 'gmail' && <>Gmail has your message in a new tab. Press send there.</>}
      </p>
    </form>
  );
}

type FormFieldProps = {
  name: Field;
  label: string;
  problem?: string;
  children: (field: { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
};

function FormField({ name, label, problem, children }: FormFieldProps) {
  const problemId = `${name}-problem`;

  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children({ id: name, name, 'aria-invalid': Boolean(problem), 'aria-describedby': problem && problemId })}
      {problem && <p id={problemId}>{problem}</p>}
    </div>
  );
}
