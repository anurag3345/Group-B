import { useState } from "react";
import Climb from "../components/Climb.jsx";
import Icon from "../components/Icon.jsx";
import { photo, RULE_FROM, RULE_GAIN, TREKS, breaksRule, metres } from "../lib/treks.js";

const STEPS = ["rest", "descend", "medical"], number = v => (v !== "" && Number(v) >= 0 && Number(v) <= 9000 ? Number(v) : null);
const CDC = "https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html";

function verdict(t, last, tonight) {
  const a = Number(last), b = Number(tonight), ok = v => v !== "" && Number(v) >= 0 && Number(v) <= 9000;
  if (!ok(last) || !ok(tonight)) return ["empty", t.cEmpty];
  if (b <= a) return ["ok", t.cDown];
  // 500 m above last night, but never less than 3,000 m: the rule only starts there.
  if (breaksRule(a, b)) return ["watch", t.cWatch(metres(b - a), metres(Math.max(a + RULE_GAIN, RULE_FROM)))];
  return ["ok", b <= RULE_FROM ? t.cLow : t.cOk(metres(b - a))];
}

export default function Tools({ t }) {
  const [last, setLast] = useState("2470"), [tonight, setTonight] = useState("3430"), [state, text] = verdict(t, last, tonight);
  const permit = x => (x.id === "langtang" ? t.pLang : x.id === "ebc" ? t.pSag : t.pAcap);
  const sky = photo("abc"), limits = { min: "0", max: "9000", step: "10", type: "number", inputMode: "numeric" };
  return <>
    <section className="hero hero-small"><div className="hero-frame"><img className="hero-photo" src={sky.large} srcSet={`${sky.small} 960w, ${sky.large} 1920w`} sizes="(max-width: 60rem) 190vw, 100vw" width={sky.width} height={sky.height} alt="" /></div>
      <div className="wrap hero-text"><h1>{t.cT}</h1><p className="lead">{t.ruleT}</p></div></section>
    <div className="wrap page page-tools">
    <section className="check"><div className="check-form">
      <div className="check-fields">
        <label className="field"><span>{t.last}</span><input name="last" {...limits} value={last} onChange={e => setLast(e.target.value)} /></label>
        <label className="field"><span>{t.tonight}</span><input name="tonight" {...limits} value={tonight} onChange={e => setTonight(e.target.value)} /></label></div>
      <div className={`verdict verdict-${state}`}>{state !== "empty" && <Icon n={state === "watch" ? "alert" : "check"} size={32} />}<p className="verdict-text" role="status">{text}</p><p className="verdict-note">{t.cNote}</p></div></div>
      <Climb t={t} last={number(last)} tonight={number(tonight)} over={state === "watch"} label={text} /></section>

    <section className="section"><div className="head-split"><h2>{t.uT}</h2><a className="text-link" href={CDC} target="_blank" rel="noreferrer">{t.uSource}</a></div>
      <ol className="unwell">{t.uRows.map(([sign, act], i) => <li key={sign} className={`step step-${STEPS[i]}`}><Icon n={STEPS[i]} size={36} /><p>{sign}</p><h3>{act}</h3></li>)}</ol></section>

    <section className="section"><h2>{t.pT}</h2>
      <table className="table permits"><thead><tr>{t.pHead.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{TREKS.map(x => <tr key={x.id}><th scope="row"><span className="permit-trek"><img src={photo(x.id).small} width="96" height="64" alt="" loading="lazy" />{x.name}</span></th><td data-label={t.pHead[1]}>{permit(x)}</td><td data-label={t.pHead[2]} className="num">NPR&nbsp;3,000{x.id === "ebc" && ` ${t.pPlus}`}</td></tr>)}</tbody></table>
      <p className="after">{t.pNote} <a href="https://ntb.gov.np/plan-your-trip/before-you-come/tims-card" target="_blank" rel="noreferrer">{t.pLink}</a></p></section>
    </div>
  </>;
}
