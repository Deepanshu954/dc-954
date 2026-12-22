import { allRoads, type Drawing, type Part, routePath, routes, stoppedParts } from './diagram.ts';
import styles from './Plan.module.css';

// TinyScale from above, drawn like the board it lives on: roads with gold edges and dark chips.
// Everything marked data-when shows only while that switch is chosen.
export function Plan({ drawing, className }: { drawing: Drawing; className?: string }) {
  const { width, height, road, flows, parts } = drawing;
  const roads = allRoads(drawing);

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <g className={styles.roads}>
        <path d={roads} className={styles.vias} strokeWidth={road * 1.75} />
        <path d={roads} className={styles.board} strokeWidth={road * 1.45} />
        <path d={roads} className={styles.edge} strokeWidth={road + 5} />
        <path d={roads} className={styles.surface} strokeWidth={road} />
        <path d={roads} className={styles.trace} strokeWidth={road * 0.78} />
        <path d={roads} className={styles.surface} strokeWidth={road * 0.78 - 2} />
      </g>

      {Object.entries(routes).map(([scenario, { redirect, click }]) => (
        <g key={scenario} data-when={scenario} strokeWidth={road / 4}>
          <path d={routePath(drawing, click)} className={styles.click} />
          <path d={routePath(drawing, redirect)} className={styles.redirect} />
          <path d={routePath(drawing, redirect)} className={styles.pulse} pathLength="100" />
        </g>
      ))}

      {Object.entries(parts).map(([id, part]) => {
        const stoppedBy = Object.entries(stoppedParts).find(([, stopped]) => (stopped as string[]).includes(id))?.[0];

        return (
          <g key={id} data-stops={stoppedBy} className={id === 'visitor' ? styles.contact : styles.chip}>
            <Chip part={part} flows={flows} />
          </g>
        );
      })}
    </svg>
  );
}

function Chip({ part: { label, x, y, w, h }, flows }: { part: Part; flows: Drawing['flows'] }) {
  const [left, top, right, bottom] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];

  // Pins go on the sides without a road.
  const pins =
    flows === 'across'
      ? `M${left + 14} ${top}H${right - 8}M${left + 14} ${bottom}H${right - 8}`
      : `M${left} ${top + 12}V${bottom - 6}M${right} ${top + 12}V${bottom - 6}`;

  // Long labels on narrow chips take two lines.
  const lines = w < 100 ? label.split(' ') : [label];

  return (
    <>
      <path className={styles.pins} d={pins} />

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
