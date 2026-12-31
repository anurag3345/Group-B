import { TREKS } from "../lib/treks.js";
import { useSeen, useWidth } from "../lib/hooks.js";
import Icon, { Mark } from "./Icon.jsx";

const top = x => Math.max(...x.days.map(d => d.altitude));
const CLIMB = [...TREKS].sort((a, b) => top(a) - top(b)); // lowest trek first, so the ridge climbs to Everest Base Camp

/* The footer's edge is the five treks side by side: every point is a real night's altitude. */
function Ridge() {
  const [size, width] = useWidth(), [see, seen] = useSeen(), height = width < 640 ? 64 : 104, slice = width / CLIMB.length;
  const y = a => 6 + (5200 - a) / 4200 * (height - 6);
  const points = CLIMB.flatMap((x, n) => x.days.map((d, i) => [(n + (i + 0.5) / x.days.length) * slice, y(d.altitude)]));
  const line = width ? `M0 ${points[0][1].toFixed(1)}${points.map(([a, b]) => `L${a.toFixed(1)} ${b.toFixed(1)}`).join("")}L${width} ${points.at(-1)[1].toFixed(1)}` : "";
  return <div ref={see} className="footer-ridge" data-seen={seen}><div ref={size}>
    {width > 0 && <svg aria-hidden="true" width={width} height={height}><path className="ridge-ground" d={`${line}V${height}H0Z`} /><path className="ridge-line" d={line} pathLength="1" /></svg>}
  </div></div>;
}

const OFFICIAL = [
  ["Nepal Tourism Board", "https://ntb.gov.np"],
  ["Trekking Agencies’ Association of Nepal", "https://www.taan.org.np"],
  ["Himalayan Rescue Association", "https://www.himalayanrescue.org"],
  ["CDC: high-altitude illness", "https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html"],
];

// A link to the address already open changes nothing, so scroll there by hand.
const again = e => { if (e.currentTarget.hash === location.hash) document.getElementById(new URLSearchParams(location.hash.split("?")[1]).get("to"))?.scrollIntoView(); };

export default function Footer({ t, theme, setTheme }) {
  return <footer className="footer"><Ridge />
    <div className="wrap">
      <div className="footer-cols">
        <div className="footer-brand"><a href="#/home" className="wordmark"><Mark size={40} /><span>TrekSafe Nepal</span></a><p>{t.sub}</p></div>
        <nav aria-labelledby="foot-explore"><h2 id="foot-explore">{t.explore}</h2><ul>{["home", "treks", "tools", "planner", "sources"].map((p, i) => <li key={p}><a href={`#/${p}`}>{t.nav[i]}</a></li>)}</ul></nav>
        <nav aria-labelledby="foot-treks"><h2 id="foot-treks">{t.nav[1]}</h2><ul className="footer-treks">{CLIMB.map(x => <li key={x.id}><a href={`#/planner?trek=${x.id}`}>{x.name}</a></li>)}</ul></nav>
        <nav aria-labelledby="foot-official"><h2 id="foot-official">{t.official}</h2><ul>{OFFICIAL.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul></nav>
      </div>
      <p className="footer-disc">{t.disc}</p>
      <div className="footer-bar">
        <p>© {new Date().getFullYear()} TrekSafe Nepal</p>
        <ul><li><a href="#/sources?to=feedback" onClick={again}>{t.giveFb}</a></li><li><a href="#/sources?to=photos" onClick={again}>{t.photos}</a></li></ul>
        <fieldset className="theme-pick"><legend className="visually-hidden">{t.theme}</legend>{["light", "dark"].map(x => <label key={x}><input type="radio" name="theme" value={x} checked={theme === x} onChange={() => setTheme(x)} /><span><Icon n={x === "dark" ? "moon" : "sun"} size={16} />{t.themes[x]}</span></label>)}</fieldset>
      </div>
    </div></footer>;
}
