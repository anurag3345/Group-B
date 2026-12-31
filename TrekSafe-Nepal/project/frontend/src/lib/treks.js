import list from "../../../backend/data/treks.json";
import credits from "../photos.json";

/* The WMS rule in one place: above 3,000 m, sleep no more than 500 m higher than the night before. */
export const RULE_FROM = 3000, RULE_GAIN = 500, MAX_DAYS = 21;
export const breaksRule = (last, tonight) => tonight > RULE_FROM && tonight - last > RULE_GAIN;

export const metres = n => `${Math.round(n).toLocaleString("en-US")}\u00a0m`;
export const rupees = n => `NPR\u00a0${n.toLocaleString("en-US")}`;

function check(stops) {
  return stops.map(([place, altitude], i) => {
    const last = i ? stops[i - 1][1] : altitude, gain = altitude - last;
    const status = i && !gain ? "rest" : gain < 0 ? "down" : i && breaksRule(last, altitude) ? "warn" : "safe";
    return { day: i + 1, place, altitude, gain, status };
  });
}

export const TREKS = list.map(t => {
  const days = check([...t.stops, ...t.back]);
  return { ...t, days, minDays: days.length, topNight: Math.max(...days.map(d => d.altitude)), watch: days.filter(d => d.status === "warn") };
});
export const byId = id => TREKS.find(t => t.id === id);

export const photo = id => ({ ...credits[id], small: `/photos/${id}-960.webp`, large: `/photos/${id}-1920.webp` });
export const CREDITS = Object.values(credits);

export const SEASONS = ["spring", "autumn", "winter", "monsoon"], FITNESS = ["beginner", "intermediate", "fit"];
export const DEFAULT_PLAN = { trek: "langtang", days: 7, budget: 40000, season: "spring", fitness: "beginner" };

/* A plan lives in the address, so it survives a refresh and can be sent to a friend. */
export function planFrom(params) {
  const pick = (key, allowed) => (allowed.includes(params.get(key)) ? params.get(key) : DEFAULT_PLAN[key]);
  const num = (key, lo, hi) => { const n = parseInt(params.get(key), 10); return n >= lo && n <= hi ? n : null; };
  const trek = pick("trek", TREKS.map(t => t.id));
  return {
    trek, season: pick("season", SEASONS), fitness: pick("fitness", FITNESS),
    days: num("days", 1, MAX_DAYS) ?? (params.has("trek") ? byId(trek).minDays : DEFAULT_PLAN.days),
    budget: num("budget", 0, 1e7) ?? DEFAULT_PLAN.budget,
  };
}
export const planQuery = p => new URLSearchParams({ trek: p.trek, days: p.days, budget: p.budget, season: p.season, fitness: p.fitness }).toString();
