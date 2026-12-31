import { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import PlanFields, { planErrors } from "../components/PlanFields.jsx";
import Profile, { profileLabel } from "../components/Profile.jsx";
import { DEFAULT_PLAN, TREKS, byId, metres, photo, planQuery } from "../lib/treks.js";
import { LANGS, T } from "../i18n/index.js";

const ORDER = ["ebc", "poon-hill", "langtang", "mardi-himal", "abc"];
const ASK = { ne: 0, ja: 2, en: 1, ko: 0, zh: 2 }; // one example question from each language

/* A marker walks the trek one night at a time, then starts again. Pointing at the chart holds it. */
function Walk({ trek, t, playing, setPlaying }) {
  const [tick, setTick] = useState(-1), [held, setHeld] = useState(null), last = trek.days.length - 1, lap = last + 3; // two beats of rest at the end
  useEffect(() => {
    if (!playing || held != null) return;
    const timer = setInterval(() => { if (!document.hidden) setTick(n => n + 1); }, 1100);
    return () => clearInterval(timer);
  }, [playing, held]);
  const day = tick < 0 ? null : Math.min(tick % lap, last);
  return <figure className="console-chart"><Profile days={trek.days} t={t} height={200} label={profileLabel(t, trek.name, trek.days)} active={held ?? day} onActive={setHeld} walker={day} lap={Math.floor(tick / lap)} />
    <figcaption><b>{trek.name}</b><span>{t.daysN(trek.minDays)}</span><span className={trek.watch.length ? "flag" : ""}>{trek.watch.length ? t.watchNights(trek.watch.length) : t.noWatch}</span>
      <button type="button" className="walk-button" onClick={() => setPlaying(!playing)}><Icon n={playing ? "pause" : "play"} size={16} />{playing ? t.pause : t.walk}</button></figcaption></figure>;
}

export default function Home({ t, setLang }) {
  const [plan, setPlan] = useState(DEFAULT_PLAN), [errors, setErrors] = useState({}), [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches), trek = byId(plan.trek), hero = photo("hero");
  const change = next => { setPlan(next.trek === plan.trek ? next : { ...next, days: byId(next.trek).minDays }); setErrors({}); };
  const submit = e => {
    e.preventDefault();
    const found = planErrors(t, plan); setErrors(found);
    const bad = Object.keys(found)[0];
    if (bad) e.currentTarget.elements[bad].focus(); else location.hash = `/planner?${planQuery(plan)}`;
  };
  return <>
    <section className="hero" data-playing={playing}>
      <div className="hero-frame"><img className="hero-photo" src={hero.large} srcSet={`${hero.small} 960w, ${hero.large} 1920w, /photos/hero-2880.webp 2880w`} sizes="(max-width: 60rem) 190vw, 100vw" width={hero.width} height={hero.height} alt="" fetchpriority="high" /></div>
      <div className="wrap hero-text"><h1>{t.h1}</h1><p className="lead">{t.sub}</p></div>
      <div className="hero-console"><div className="wrap"><div className="console-card">
        <form className="console-form" onSubmit={submit} noValidate><PlanFields t={t} value={plan} onChange={change} errors={errors} /><button className="button" type="submit">{t.gen}</button></form>
        <Walk key={trek.id} trek={trek} t={t} playing={playing} setPlaying={setPlaying} />
      </div></div></div>
    </section>

    <section className="wrap section"><div className="head-split"><h2>{t.treksT}</h2><a href="#/treks" className="text-link">{t.seeAll}</a></div>
      <ul className="mosaic">{ORDER.map(id => { const x = byId(id), p = photo(id); return <li key={id} className={`tile tile-${id}`}><a href={`#/planner?trek=${id}`}>
        <span className="tile-photo"><img src={p.large} srcSet={`${p.small} 960w, ${p.large} 1920w`} sizes="(max-width: 60rem) 100vw, 55vw" width={p.width} height={p.height} alt="" loading="lazy" /></span>
        <h3>{x.name}</h3><p>{t.grades[x.level]}. {t.minDays(x.minDays)}.</p></a></li>; })}</ul></section>

    <section className="ask-band"><div className="wrap ask"><div><h2>{t.askT}</h2><p className="lead">{t.askLead}</p></div>
      <ul className="ask-list">{Object.entries(ASK).map(([l, i]) => { const q = T[l].examples[i]; return <li key={l}><a href={`#/planner?ask=${encodeURIComponent(q)}`} onClick={() => setLang(l)}><span lang={l} className="ask-q">{q}</span><span lang={l} className="ask-lang">{LANGS[l]}</span></a></li>; })}</ul></div></section>

    <section className="rule-band"><div className="wrap"><h2 className="rule-text">{t.ruleT}</h2>
      <div className="rule-foot"><a href="https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html" target="_blank" rel="noreferrer">{t.ruleSource}</a><a className="button button-line" href="#/tools">{t.ruleTry}</a></div></div></section>
  </>;
}
