import { allRoads, type Drawing, holesBeside, type Part, pinDepth, pinRow, routePath, routes, stoppedParts, takesOver } from './diagram.ts';
import type { PartId } from './diagram.ts';
import styles from './Plan.module.css';

// TinyScale from above, drawn like the board it lives on: roads with gold edges and dark chips.
// Everything marked data-when shows only while that switch is chosen.
export function Plan({ drawing, className }: { drawing: Drawing; className?: string }) {
  const { width, height, road, flows, parts } = drawing;
  const [roads, holes] = [`roads-${flows}`, `holes-${flows}`];

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <path id={roads} d={allRoads(drawing)} />
        {/* A line of almost no length, with round ends, is a dot. */}
        <path id={holes} d={holesBeside(drawing).map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('')} />
      </defs>

      {/* The same roads, each time a little narrower and in another colour. */}
      <g className={styles.roads}>
        <use href={`#${roads}`} className={styles.edge} strokeWidth={road * 1.19} />
        <use href={`#${roads}`} className={styles.surface} strokeWidth={road} />
        <use href={`#${roads}`} className={styles.trace} strokeWidth={road * 0.78} />
        <use href={`#${roads}`} className={styles.surface} strokeWidth={road * 0.78 - 2} />
      </g>

      <g className={styles.holes}>
        <use href={`#${holes}`} className={styles.edge} strokeWidth={road * 0.2} />
        <use href={`#${holes}`} className={styles.surface} strokeWidth={road * 0.08} />
      </g>

      {Object.entries(routes).map(([scenario, { redirect, click }]) => (
        <g key={scenario} data-when={scenario} strokeWidth={road / 4}>
          <path
            d={routePath(drawing, click)}
            className={styles.click}
            strokeWidth={road * 0.22}
            strokeDasharray={`.01 ${road * 0.46}`}
          />
          <path d={routePath(drawing, redirect)} className={styles.redirect} />
          <path d={routePath(drawing, redirect)} className={styles.pulse} pathLength="100" />
        </g>
      ))}

      {Object.entries(parts).map(([id, part]) => {
        const stoppedBy = Object.entries(stoppedParts).find(([, stopped]) => (stopped as string[]).includes(id))?.[0];

        return (
          <g key={id} data-stops={stoppedBy} data-takes-over={takesOver[id as PartId]} className={id === 'visitor' ? styles.contact : styles.chip}>
            <Chip part={part} drawing={drawing} />
          </g>
        );
      })}
    </svg>
  );
}

function Chip({ part: { label, x, y, w, h }, drawing: { flows, road } }: { part: Part; drawing: Drawing }) {
  const [left, top, right, bottom] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];

  // Pins go on the sides without a road.
  const { from, to, dash } = flows === 'across' ? pinRow(x, w) : pinRow(y, h);
  const pins =
    flows === 'across'
      ? `M${from} ${top}H${to}M${from} ${bottom}H${to}`
      : `M${left} ${from}V${to}M${right} ${from}V${to}`;

  // Long labels on narrow chips take two lines.
  const lines = w < 100 ? label.split(' ') : [label];

  return (
    <>
      <path className={styles.pins} d={pins} strokeWidth={pinDepth(road) * 2} strokeDasharray={dash.join(' ')} />

      {/* One cut corner, top left. Real chips mark pin 1 the same way. */}
      <path className={styles.body} d={`M${left + 10} ${top}H${right}V${bottom}H${left}V${top + 10}Z`} />

      <text x={x} y={y} className={flows === 'across' ? styles.large : styles.small}>
        {lines.map((line, i) => (
          <tspan key={line} x={x} dy={`${i === 0 ? 0.34 - (lines.length - 1) * 0.55 : 1.1}em`}>
            {line}
          </tspan>
        ))}
      </text>
    </>
  );
}
