// Who gets moving pictures: everyone, except people who asked for less movement or for less data.

type Connection = { saveData?: boolean; effectiveType?: string };

export const wantsStillness = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function wantsLessData() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? '');
}

/** Phones and small tablets get the tall pictures and films, exactly where the still picture changes too. */
export const isNarrow = () => matchMedia('(max-width: 759px)').matches;

/** Waits until the page itself is there, so films never slow down the words. */
export const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve();
    else addEventListener('load', () => resolve(), { once: true });
  });

/** The film format this browser plays: the small modern one, or the one that every browser knows. */
export const filmEnding = (video: HTMLVideoElement) => (video.canPlayType('video/webm; codecs="av01.0.08M.08"') ? 'webm' : 'mp4');
