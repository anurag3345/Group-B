import Profile, { profileLabel } from "../components/Profile.jsx";
import { TREKS, metres, photo, rupees } from "../lib/treks.js";

const SORTED = [...TREKS].sort((a, b) => a.topNight - b.topNight);

export default function Treks({ t }) {
  return <div className="wrap page">
    <div className="page-head"><h1 className="display-s">{t.tH}</h1><p className="lead">{t.tLead}</p></div>
    <ol className="routes">{SORTED.map((x, i) => { const p = photo(x.id); return <li key={x.id} className="route">
      <span className="route-photo"><img src={p.small} width={p.width} height={p.height} alt="" loading={i ? "lazy" : "eager"} /></span>
      <div className="route-text"><h2>{x.name}</h2><p>{t.blurb[x.id]}</p>
        {x.id === "langtang" && <div className="notice"><b>{t.trailT}</b><p>{t.trailP}</p><a href="https://english.onlinekhabar.com/langtang-and-manaslu-trekking-routes-reopen-taan-issues-safety-advisory.html" target="_blank" rel="noreferrer">{t.trailLink}</a></div>}
        <a className="button button-line" href={`#/planner?trek=${x.id}`}>{t.plan(x.name)}</a></div>
      <div className="route-data"><Profile days={x.days} t={t} height={190} compact label={profileLabel(t, x.name, x.days)} />
        <dl><div><dt>{t.topNight}</dt><dd>{metres(x.topNight)}</dd></div><div><dt>{t.highPoint}</dt><dd>{metres(x.high_point)}</dd></div>
          <div><dt>{t.shortest}</dt><dd>{t.daysN(x.minDays)}</dd></div><div><dt>{t.perDay}</dt><dd>{rupees(x.per_day)}</dd></div>
          <div><dt>{t.grade}</dt><dd>{t.grades[x.level]}</dd></div><div><dt>{t.region}</dt><dd>{x.region}</dd></div></dl></div>
    </li>; })}</ol>
  </div>;
}
