'use client';

import { useState } from 'react';

export function CopyEmail({ email }: { email: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(email);
    setIsCopied(true);
  }

  return (
    <button className="quiet" type="button" onClick={copy}>
      <span role="status">{isCopied ? 'Email copied' : 'Copy email'}</span>
    </button>
  );
}
