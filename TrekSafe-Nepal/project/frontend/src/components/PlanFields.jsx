import { useId } from "react";
import { FITNESS, MAX_DAYS, SEASONS, TREKS } from "../lib/treks.js";

/* The five questions behind every plan. Used on the home page and in the planner. */
export default function PlanFields({ t, value, onChange, errors = {} }) {
  const id = useId(), set = key => e => onChange({ ...value, [key]: e.target.value });
  const Select = ({ name, options }) => <label className={`field field-${name}`}><span>{t[name]}</span>
    <select name={name} value={value[name]} onChange={set(name)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
  const number = (name, props) => <label className={`field field-${name}`}><span>{t[name]}</span>
    <input name={name} type="number" inputMode="numeric" value={value[name]} onChange={set(name)} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-${name}` : undefined} {...props} />
    {errors[name] && <small id={`${id}-${name}`} className="field-error">{errors[name]}</small>}</label>;
  return <>
    {Select({ name: "trek", options: TREKS.map(x => [x.id, x.name]) })}
    {number("days", { min: 1, max: MAX_DAYS, step: 1 })}
    {number("budget", { min: 0, max: 10000000, step: 1000 })}
    {Select({ name: "season", options: SEASONS.map(s => [s, t.seasons[s]]) })}
    {Select({ name: "fitness", options: FITNESS.map(s => [s, t.levels[s]]) })}
  </>;
}

export function planErrors(t, p) {
  const e = {}, days = Number(p.days), budget = Number(p.budget);
  if (p.days === "" || !Number.isInteger(days) || days < 1 || days > MAX_DAYS) e.days = t.daysError(MAX_DAYS);
  if (p.budget === "" || !Number.isInteger(budget) || budget < 0 || budget > 1e7) e.budget = t.budgetError;
  return e;
}
