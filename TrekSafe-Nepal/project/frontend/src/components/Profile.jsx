import { useState } from "react";
import { useWidth } from "../lib/hooks.js";
import { RULE_FROM, metres } from "../lib/treks.js";

/* The altitude profile: one point for every night, on one fixed scale so treks can be compared by eye.
   A night over the limit is a triangle with its gain written on it, so colour is never the only signal. */
const LOW = 1000, HIGH = 5600;

export default function Profile({ days, t, height = 260, compact, active, onActive, walker, lap, label }) {
  const [ref, width] = useWidth(), [own, setOwn] = useState(null);
  const on = active !== undefined ? active : own, set = onActive || setOwn;
  const left = compact ? 8 : 52, right = compact ? 8 : 24, top = compact ? 20 : 34, bottom = compact ? 8 : 30;
  const w = Math.max(width, 200), step = (w - left - right) / Math.max(days.length - 1, 1);
  const x = i => left + i * step, y = a => top + (HIGH - a) / (HIGH - LOW) * (height - top - bottom);
  const line = days.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.altitude).toFixed(1)}`).join("");
  const near = e => { const box = e.currentTarget.getBoundingClientRect(); set(Math.min(days.length - 1, Math.max(0, Math.round((e.clientX - box.left - left) / step)))); };
  const shown = on != null ? days[on] : null, edge = shown ? Math.min(Math.max(x(on), left + 84), w - right - 84) : 0;
  // The reading sits above whatever the line does behind it, and never on the 3,000 m rule.
  const lineAt = X => { const f = Math.min(Math.max((X - left) / step, 0), days.length - 1), i = Math.min(Math.floor(f), days.length - 2); return i < 0 ? y(days[0].altitude) : y(days[i].altitude + (days[i + 1].altitude - days[i].altitude) * (f - i)); };
  const spot = () => { const under = days.map((_, i) => i).filter(i => Math.abs(x(i) - edge) < 96); let v = Math.min(lineAt(edge - 88), lineAt(edge + 88), ...under.map(i => y(days[i].altitude))) - 18; const rule = y(RULE_FROM); if (v > rule - 6 && v < rule + 18) v = rule - 8; return Math.max(16, v); };
  return <div ref={ref} className="profile" style={{ height }}>
    {width > 0 && <svg className="profile-chart" width={w} height={height} role="img" aria-label={label} onPointerMove={compact ? undefined : near} onPointerDown={compact ? undefined : near} onPointerLeave={compact ? undefined : () => set(null)}>
      {!compact && [2000, 4000, 5000].map(a => <g key={a}><line className="grid" x1={left} x2={w - right} y1={y(a)} y2={y(a)} /><text className="axis" x={left - 10} y={y(a) + 4} textAnchor="end">{a.toLocaleString("en-US")}</text></g>)}
      <path className="ground" d={`${line}L${x(days.length - 1)} ${height - bottom}L${left} ${height - bottom}Z`} />
      <line className="limit" x1={left} x2={w - right} y1={y(RULE_FROM)} y2={y(RULE_FROM)} />
      {!compact && <text className="axis limit-text" x={left - 10} y={y(RULE_FROM) + 4} textAnchor="end">3,000</text>}
      {shown && <line className="cursor" x1={x(on)} x2={x(on)} y1={y(shown.altitude)} y2={height - bottom} />}
      <path className="ridge" d={line} pathLength="1" />
      {days.map((d, i) => { const X = x(i), Y = y(d.altitude); return <g key={i} className="point" style={{ "--at": i / Math.max(days.length - 1, 1) }}>
        {d.status === "warn" ? <><path className="watch" d={`M${X} ${Y - 8}l8 14h-16z`} />{!(shown && !compact && (on === i || step < 90)) && <text className="gain" x={X} y={Y - 14} textAnchor="middle">+{d.gain}</text>}</>
          : <circle className={d.status === "rest" || d.status === "spare" ? "rest" : "night"} cx={X} cy={Y} r={compact ? 3.5 : 5} />}
        {!compact && (step > 26 || i % 2 === 0) && <text className={on === i ? "axis axis-on" : "axis"} x={X} y={height - 8} textAnchor="middle">{i === 0 && step > 60 ? t.dayN(d.day) : d.day}</text>}
      </g>; })}
      {shown && !compact && <text className="reading" x={edge} y={spot()} textAnchor="middle">{shown.place} {metres(shown.altitude)}{shown.status === "warn" && <tspan className="reading-gain"> +{shown.gain}</tspan>}</text>}
      {walker != null && days[walker] && <g key={lap} className="walker" style={{ transform: `translate(${x(walker)}px, ${y(days[walker].altitude)}px)` }}><circle className="walker-ring" r="9" /><circle className="walker-dot" r="7" /></g>}
    </svg>}
  </div>;
}

export const profileLabel = (t, name, days) => {
  const watch = days.filter(d => d.status === "warn");
  return `${name}. ${t.topNight}: ${metres(Math.max(...days.map(d => d.altitude)))}. ${watch.length ? t.watchNights(watch.length) + ": " + watch.map(d => `${d.place} +${d.gain} m`).join(", ") : t.noWatch}`;
};
