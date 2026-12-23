import { isPaused, onPause } from './motion.ts';

/** Calls `draw` for every frame while the element is on screen, with the seconds since the last one.
    A pause doesn't count, so everything goes on where it stopped. Once `draw` returns false, it's over. */
export function whileVisible(element: Element, draw: (step: number) => unknown) {
  let [tick, before] = [0, 0];
  let isInView = false;

  function next(now: number) {
    const step = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (draw(step) === false) return stop();
    tick = requestAnimationFrame(next);
  }

  function run() {
    cancelAnimationFrame(tick);
    if (!isInView) return;
    // While everything is paused, one still frame is enough.
    if (isPaused()) return void draw(0);

    before = performance.now();
    tick = requestAnimationFrame(next);
  }

  const view = new IntersectionObserver(([entry]) => {
    isInView = entry!.isIntersecting;
    run();
  });
  const forget = onPause(run);

  function stop() {
    cancelAnimationFrame(tick);
    view.disconnect();
    forget();
  }

  view.observe(element);
  return stop;
}

/** Makes a canvas as sharp as the screen, and lets the drawing use its own measure for width and height. */
export function fitCanvas(canvas: HTMLCanvasElement, pen: CanvasRenderingContext2D, width: number, height: number, sharpest = 2) {
  const sharpness = Math.min(devicePixelRatio, sharpest);
  const [w, h] = [Math.round(canvas.clientWidth * sharpness), Math.round(canvas.clientHeight * sharpness)];
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });

  pen.setTransform(w / width, 0, 0, h / height, 0, 0);
  pen.clearRect(0, 0, width, height);
}
