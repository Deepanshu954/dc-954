'use client';

import { type FormEvent, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';

import type { Outcome } from '../app/api/contact/answer.ts';
import { checkMessage, type Message, type Problems, SHORTEST_TIME } from '../app/api/contact/check-message.ts';
import styles from './ContactForm.module.css';
import { emailLink } from './email-link.ts';

type Status = 'empty' | 'sending' | 'offline' | Outcome['outcome'];

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

export function ContactForm({ email, linkedin }: { email: string | null; linkedin: string }) {
  const [status, setStatus] = useState<Status>('empty');
  const [problems, setProblems] = useState<Problems>({});
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = performance.now();
  }, []);

  function showProblems(form: HTMLFormElement, found: Problems) {
    setStatus('invalid');
    setProblems(found);

    const first = form.elements.namedItem(Object.keys(found)[0]!);
    if (first instanceof HTMLElement) first.focus();
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));

    const checked = checkMessage(fields);
    if (!checked.ok) return showProblems(form, checked.problems);

    setProblems({});
    setStatus('sending');

    // The server takes a very quick message for a program, so a very quick person waits a moment here.
    // The extra 100 matters: a timer can end a fraction of a millisecond early.
    const openedFor = () => performance.now() - openedAt.current;
    await wait(SHORTEST_TIME + 100 - openedFor());
    const answer = await post({ ...fields, openedFor: openedFor() });

    if (answer.outcome === 'invalid') return showProblems(form, answer.problems);

    setStatus(answer.outcome);
    if (answer.outcome === 'sent') form.reset();
  }

  // Filled in at the last moment, because they may have changed the message after it failed.
  function fillInEmail({ currentTarget: link }: MouseEvent<HTMLAnchorElement>) {
    const fields = new FormData(link.closest('form')!);
    link.href = emailLink(email!, { name: String(fields.get('name')), message: String(fields.get('message')) });
  }

  const ownWay = email ? (
    <>send it from <a href={`mailto:${email}`} onClick={fillInEmail}>your own email</a></>
  ) : (
    <a href={linkedin}>message me on LinkedIn</a>
  );

  // Each answer from the server, with its status code, in words that say what to do next.
  const lines: Partial<Record<Status, { code?: number; text: ReactNode }>> = {
    sent: { code: 201, text: <>Message sent. It&apos;s in my inbox.</> },
    blocked: { code: 400, text: <>That looked like a program, not a person. Wait a few seconds, then send it again.</> },
    limited: { code: 429, text: <>You&apos;ve sent three messages this hour, and that&apos;s the limit. Try again later, or {ownWay}.</> },
    failed: { code: 502, text: <>The email service didn&apos;t answer. Your message is still here. Try again, or {ownWay}.</> },
    offline: { text: <>Your message didn&apos;t go out. It&apos;s still here. Check your connection, then send it again.</> },
  };
  const line = lines[status];

  return (
    <form className={styles.form} onSubmit={send} noValidate data-status={status}>
      <Field name="name" label="Your name" problem={problems.name}>
        {(field) => <input {...field} type="text" autoComplete="name" />}
      </Field>

      <Field name="email" label="Your email" problem={problems.email}>
        {(field) => <input {...field} type="email" autoComplete="email" />}
      </Field>

      <Field name="message" label="Message" problem={problems.message}>
        {(field) => <textarea {...field} rows={5} />}
      </Field>

      {/* People never see this field. Programs fill it in and give themselves away. */}
      <div className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button className="button" type="submit" aria-disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending' : 'Send message'}
      </button>

      <p className={styles.status} role="status">
        {line && (
          <>
            {line.code && <span className={styles.code}>{line.code}</span>} <span>{line.text}</span>
          </>
        )}
      </p>
    </form>
  );
}

type FieldProps = {
  name: keyof Message;
  label: string;
  problem?: string;
  children: (field: { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
};

function Field({ name, label, problem, children }: FieldProps) {
  const problemId = `${name}-problem`;

  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children({ id: name, name, 'aria-invalid': Boolean(problem), 'aria-describedby': problem && problemId })}
      {problem && <p id={problemId}>{problem}</p>}
    </div>
  );
}

async function post(message: object): Promise<Outcome | { outcome: 'offline' }> {
  let answer: Response;

  try {
    answer = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(message),
    });
  } catch {
    return { outcome: 'offline' };
  }

  // If the server itself broke there's no outcome to read, and the message didn't arrive.
  return answer.json().catch(() => ({ outcome: 'failed' }));
}
