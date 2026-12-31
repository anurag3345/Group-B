import { useWidth } from "../lib/hooks.js";
import { RULE_FROM, RULE_GAIN, metres } from "../lib/treks.js";

/* Two nights as ground you walk up. Green is where the rule lets you sleep tonight, red is above it.
   Names sit under a point inside the limit and over a point above it, so they never cross the limit line.
   When the ground slopes on one side of a label, the label moves to the other. */
const EDGE = 92, bare = s => s.replace(/\s*[（(][^)）]*[)）]/, "");

export default function Climb({ t, last, tonight, over, label }) {
  const [ref, w] = useWidth(), height = w < 480 ? 320 : 400;
  const limit = last == null ? RULE_FROM : Math.max(last + RULE_GAIN, RULE_FROM), known = [last, tonight, limit].filter(v => v != null);
  const low = Math.min(...known), high = Math.max(...known, low + 1), y = a => EDGE + (high - a) / (high - low) * (height - EDGE * 2);
  const x1 = w * 0.27, x2 = w * 0.74, both = last != null && tonight != null;
  const line = both ? `M0 ${y(last)}L${x1} ${y(last)}L${x2} ${y(tonight)}L${w} ${y(tonight)}` : "";
  const night = (x, a, name, up, side) => <g transform={`translate(${x} ${y(a)})`}>
    {up ? <path className="watch" d="M0 -11l11 19h-22z" /> : <circle className="night" r="8" />}
    <text className={up ? "climb-metres climb-over" : "climb-metres"} textAnchor={side} y={up ? -24 : 38}>{metres(a)}</text>
    <text className="climb-name" textAnchor={side} y={up ? -54 : 60}>{bare(name)}</text></g>;
  return <div ref={ref} className="climb" style={{ height }}>
    {w > 0 && <svg width={w} height={height} role="img" aria-label={label}>
      <rect className="climb-high" width={w} height={y(limit)} /><rect className="climb-safe" y={y(limit)} width={w} height={height - y(limit)} />
      {both && <><path className="climb-ground" d={`${line}V${height}H0Z`} /><path className="climb-line" d={line} pathLength="1" /></>}
      <line className="climb-limit" x2={w} y1={y(limit)} y2={y(limit)} /><text className="climb-limit-text" x="16" y={y(limit) - 10}>{t.limitAt(metres(limit))}</text>
      {last != null && night(x1, last, t.last, false, both && tonight < last ? "end" : "middle")}{tonight != null && night(x2, tonight, t.tonight, over, !over && both && tonight > last ? "start" : "middle")}
    </svg>}
  </div>;
}
