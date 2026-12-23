'use client';

import { useEffect } from 'react';

/** Marks every part with `data-arrive` once it comes into view. What happens then is up to its styles. */
export function Arrivals() {
  useEffect(() => {
    const view = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute('data-here', '');
          view.unobserve(target);
        }
      },
      // A part has arrived when it stands well inside the screen, not when its first pixel shows.
      { rootMargin: '0px 0px -18% 0px' },
    );

    for (const part of document.querySelectorAll('[data-arrive]')) view.observe(part);
    return () => view.disconnect();
  }, []);

  return null;
}
