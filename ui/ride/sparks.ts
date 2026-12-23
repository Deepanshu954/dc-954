// Sparks in front of the film. They keep drifting when the scrolling stops, and shoot past when it goes fast.

const COUNT = 34;
const COLOURS = ['255 122 40', '255 160 90', '190 225 245'];

type Spark = { x: number; y: number; near: number; colour: string; phase: number };

const born = (): Spark => ({
  // From the middle of the screen, which is where the road comes from.
  x: Math.random() * 2 - 1,
  y: Math.random() * 2 - 1,
  near: 0.25 + Math.random() * 0.75,
  colour: COLOURS[Math.floor(Math.random() ** 1.7 * COLOURS.length)]!,
  phase: Math.random() * 7,
});

export function createSparks() {
  const sparks = Array.from({ length: COUNT }, born);
  let time = 0;

  /** `speed` is how fast the ride goes, forwards or backwards, and `strength` fades all of them in. */
  function draw(pen: CanvasRenderingContext2D, width: number, height: number, since: number, speed: number, strength: number) {
    if (strength <= 0) return;
    // After a pause they go on from where they were.
    const step = Math.min(50, since);
    time += step / 1000;
    pen.globalCompositeOperation = 'lighter';

    for (const spark of sparks) {
      const rush = 1 + speed * spark.near * 0.09;
      const [fromX, fromY] = [spark.x, spark.y];
      spark.x = spark.x * rush + Math.sin(time * 0.6 + spark.phase) * 0.0006;
      spark.y = spark.y * rush - 0.00035 * spark.near * step * 0.12;

      const isGone = Math.abs(spark.x) > 1.15 || Math.abs(spark.y) > 1.15 || Math.hypot(spark.x, spark.y) < 0.03;
      if (isGone) {
        // Forwards, new ones come out of the distance. Backwards, they come in from the sides.
        const far = speed >= 0 ? 0.12 + Math.random() * 0.5 : 1;
        const angle = Math.random() * Math.PI * 2;
        Object.assign(spark, born(), { x: Math.cos(angle) * far, y: Math.sin(angle) * far });
        continue;
      }

      const place = (x: number, y: number) => [(x + 1) * 0.5 * width, (y + 1) * 0.5 * height] as const;
      const [x, y] = place(spark.x, spark.y);
      const [tailX, tailY] = place(fromX, fromY);
      const size = spark.near * 1.7;
      const bright = strength * (0.35 + 0.45 * Math.sin(time * 1.7 + spark.phase) ** 2);

      pen.strokeStyle = `rgb(${spark.colour} / ${bright.toFixed(3)})`;
      pen.lineCap = 'round';
      pen.lineWidth = size;
      pen.beginPath();
      pen.moveTo(tailX, tailY);
      pen.lineTo(x + 0.01, y);
      pen.stroke();

      pen.fillStyle = `rgb(${spark.colour} / ${(bright * 0.16).toFixed(3)})`;
      pen.beginPath();
      pen.arc(x, y, size * 3.4, 0, 7);
      pen.fill();
    }

    pen.globalCompositeOperation = 'source-over';
  }

  return { draw };
}
