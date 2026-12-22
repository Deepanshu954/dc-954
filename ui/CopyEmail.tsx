'use client';

import { useState } from 'react';

export function CopyEmail({ email }: { email: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(email);
    setIsCopied(true);
  }

  return (
    <>
      <button className="quiet" type="button" onClick={copy}>
        {isCopied ? 'Email copied' : 'Copy email'}
      </button>

      {/* A screen reader doesn't notice that a button's words have changed. This tells it. */}
      <span className="only-heard" role="status">{isCopied && 'Email copied'}</span>
    </>
  );
}
