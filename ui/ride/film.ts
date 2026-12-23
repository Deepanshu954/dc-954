// Plays the ride: draws the picture that belongs to the scroll position, a little behind it, so the movement is smooth.

import { isNarrow, pageLoaded, wantsLessData } from '../motion.ts';
import { createSparks } from './sparks.ts';
import { unpack } from './unpack.ts';

type Rect = { x: number; y: number; width: number; height: number };

type Parts = {
  /** The long part of the page that the ride takes, and the stage that stays in view during it. */
  track: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The header's picture. The ride's first frame is the same view, so it starts exactly there. */
  picture: HTMLElement;
};

/** By this point of the ride the film has grown from the header's picture to the whole screen. */
const FULL_SCREEN = 0.06;

/** How many pictures are kept ready to draw, behind and ahead of the current one. */
const [BEHIND, AHEAD] = [5, 14];

/** The film follows the scroll position with this delay, in milliseconds. */
const DELAY = 90;

const between = (from: number, to: number, share: number) => from + (to - from) * share;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function playRide({ track, stage, canvas, picture }: Parts, onMove: (way: number) => void) {
  const pen = canvas.getContext('2d')!;
  const sparks = createSparks();

  // The pictures as they arrived, and the ones that are unpacked and ready to draw.
  const arrived: Blob[] = [];
  const ready = new Map<number, ImageBitmap>();
  const unpacking = new Set<number>();
  let last = 0;

  let shown = 0;
  let tick = 0;
  let before = 0;
  let isOver = false;

  // ---------- where things are ----------

  let start: Rect;
  let length = 1;

  function measure() {
    stage.style.setProperty('--stage', `${stage.offsetHeight}px`);

    const screen = canvas.getBoundingClientRect();
    const { left, top, width, height } = picture.getBoundingClientRect();

    // The tall film sees the same width as the tall picture, and more above and below it.
    const filmHeight = isNarrow() ? (width * 16) / 9 : height;
    start = { x: left - screen.left, y: top - screen.top + (height - filmHeight) / 2, width, height: filmHeight };
    length = track.offsetHeight - stage.offsetHeight;

    // As sharp as the film itself, and no sharper.
    const sharpness = Math.min(devicePixelRatio, (isNarrow() ? 720 : 1600) / screen.width);
    canvas.width = Math.round(screen.width * sharpness);
    canvas.height = Math.round(screen.height * sharpness);
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
  }

  /** How far the visitor has scrolled through the ride, from 0 to 1. */
  function scrolled() {
    const stuckAt = Number.parseFloat(getComputedStyle(stage).top) || 0;
    return clamp((stuckAt - track.getBoundingClientRect().top) / length);
  }

  // ---------- pictures ----------

  async function fetchPictures() {
    await pageLoaded();
    const reply = await fetch(`/films/ride-${isNarrow() ? 'tall' : 'wide'}.bin`, { priority: 'low' });
    if (!reply.ok || !reply.body) return;

    await unpack(reply.body, (frame, blob, all) => {
      arrived[frame] = blob;
      last = all - 1;
      wake();
    });
  }

  function makeReady(frame: number) {
    const blob = arrived[frame];
    if (!blob || ready.has(frame) || unpacking.has(frame) || unpacking.size >= 6) return;

    unpacking.add(frame);
    createImageBitmap(blob)
      .then((bitmap) => (isOver ? bitmap.close() : ready.set(frame, bitmap)))
      // A browser that can't read these pictures keeps the still one. The captions work either way.
      .catch(() => delete arrived[frame])
      .finally(() => {
        unpacking.delete(frame);
        wake();
      });
  }

  function prepareAround(frame: number, isForward: boolean) {
    const [back, ahead] = isForward ? [BEHIND, AHEAD] : [AHEAD, BEHIND];

    // Two spare ones on each side, so a small move back doesn't unpack them again.
    const isNear = (kept: number) => kept >= frame - back - 2 && kept <= frame + ahead + 2;

    // The far ones can go, but only once there is a near one to show instead.
    if ([...ready.keys()].some(isNear)) {
      for (const [kept, bitmap] of ready) {
        if (isNear(kept)) continue;
        bitmap.close();
        ready.delete(kept);
      }
    }

    for (let step = 0; step <= AHEAD; step++) {
      if (step <= ahead) makeReady(frame + step);
      if (step <= back) makeReady(frame - step);
    }
  }

  /** The picture closest to this moment that is ready. While the ride is still arriving, some are missing. */
  function closest(frame: number) {
    for (let step = 0; step <= last; step++) {
      const found = ready.get(frame - step) ?? ready.get(frame + step);
      if (found) return found;
    }
  }

  // ---------- drawing ----------

  /** From the place of the header's picture to the whole screen. */
  function placeOf(way: number, { width, height }: ImageBitmap): Rect {
    const [screenWidth, screenHeight] = [canvas.clientWidth, canvas.clientHeight];
    const scale = Math.max(screenWidth / width, screenHeight / height);
    const [fullWidth, fullHeight] = [width * scale, height * scale];

    const grown = clamp(way / FULL_SCREEN);
    const share = grown * grown * (3 - 2 * grown);
    return {
      x: between(start.x, (screenWidth - fullWidth) / 2, share),
      y: between(start.y, (screenHeight - fullHeight) / 2, share),
      width: between(start.width, fullWidth, share),
      height: between(start.height, fullHeight, share),
    };
  }

  function draw(way: number) {
    const frame = way * last;
    const [first, second] = [ready.get(Math.floor(frame)), ready.get(Math.floor(frame) + 1)];
    const main = first ?? closest(Math.round(frame));
    if (!main) return false;

    const { x, y, width, height } = placeOf(way, main);
    pen.fillStyle = '#00090d';
    pen.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    pen.drawImage(main, x, y, width, height);

    // On the way from one picture to the next, both show through. That hides the steps.
    if (first && second) {
      pen.globalAlpha = frame % 1;
      pen.drawImage(second, x, y, width, height);
      pen.globalAlpha = 1;
    }

    return true;
  }

  function animate(now: number) {
    const step = now - before;
    before = now;

    // It comes to rest on a whole picture. Between two of them, everything would show twice.
    const wanted = last ? Math.round(scrolled() * last) / last : scrolled();
    const move = (wanted - shown) * (1 - Math.exp(-step / DELAY));
    shown = Math.abs(wanted - shown) < 0.0002 ? wanted : shown + move;

    prepareAround(Math.round(shown * last), move >= 0);
    const isDrawn = shown > 0 && draw(shown);
    if (isDrawn) sparks.draw(pen, canvas.clientWidth, canvas.clientHeight, step, move * 100, clamp((shown - 0.18) * 12));

    canvas.style.opacity = String(isDrawn ? clamp(shown / 0.008) : 0);
    onMove(shown);

    // Above and below the ride there is nothing to draw.
    const { bottom } = track.getBoundingClientRect();
    tick = (shown > 0 && bottom > 0) || shown !== wanted ? requestAnimationFrame(animate) : 0;
  }

  function wake() {
    if (tick || isOver) return;
    before = performance.now();
    tick = requestAnimationFrame(animate);
  }

  measure();
  const sizes = new ResizeObserver(() => {
    measure();
    wake();
  });
  sizes.observe(stage);
  addEventListener('scroll', wake, { passive: true });
  if (!wantsLessData()) fetchPictures().catch(() => {});
  wake();

  return () => {
    isOver = true;
    cancelAnimationFrame(tick);
    sizes.disconnect();
    removeEventListener('scroll', wake);
    for (const bitmap of ready.values()) bitmap.close();
  };
}
