import { useEffect, useMemo, useRef, useState } from "react";
import Chat from "../components/Chat.jsx";
import Icon from "../components/Icon.jsx";
import PlanFields, { planErrors } from "../components/PlanFields.jsx";
import Profile, { profileLabel } from "../components/Profile.jsx";
import { post } from "../lib/api.js";
import { useApi, useStored } from "../lib/hooks.js";
import { byId, metres, planFrom, planQuery, rupees } from "../lib/treks.js";

function usePlan(values, valid) {
  const [state, setState] = useState({ plan: null, error: null, loading: true }), [tries, setTries] = useState(0), key = planQuery(values);
  useEffect(() => {
    if (!valid) return;
    const stop = new AbortController();
    setState(s => ({ ...s, error: null, loading: true }));
    const wait = setTimeout(() => post("/api/itinerary", { ...values, days: Number(values.days), budget: Number(values.budget) }, stop.signal)
      .then(plan => setState({ plan, error: null, loading: false }))
      .catch(e => { if (!stop.signal.aborted) setState({ plan: null, error: e.message, loading: false }); }), 250);
    return () => { clearTimeout(wait); stop.abort(); };
  }, [key, valid, tries]);
  return { ...state, retry: () => setTries(n => n + 1) };
}

function Packing({ t, trek, season }) {
  const { data, error, retry } = useApi(`/api/packing/${trek}?season=${season}`), [done, setDone] = useStored("packed", {});
  if (error) return <p className="after">{t.errors[error]} <button type="button" className="text-link" onClick={retry}>{t.retry}</button></p>;
  if (!data) return null;
  const count = data.filter(i => done[i.id]).length;
  return <section className="packing"><div className="head-split"><h2>{t.pack}</h2><p className="num" role="status">{t.packed(count, data.length)}</p></div>
    <ul>{data.map(i => <li key={i.id}><label><input type="checkbox" name={`pack-${i.id}`} checked={!!done[i.id]} onChange={e => setDone({ ...done, [i.id]: e.target.checked })} /><span>{t.items[i.id] || i.text}</span></label></li>)}</ul></section>;
}

function Share({ t }) {
  const [said, setSaid] = useState("");
  useEffect(() => { if (!said) return; const wait = setTimeout(() => setSaid(""), 4000); return () => clearTimeout(wait); }, [said]);
  const copy = async () => { try { await navigator.clipboard.writeText(location.href); setSaid(t.copied); } catch { setSaid(t.copyFail); } };
  return <><button type="button" className="button button-line" onClick={copy}><Icon n={said === t.copied ? "check" : "link"} />{t.share}</button><span role="status" className={said === t.copyFail ? "" : "visually-hidden"}>{said}</span></>;
}

export default function Planner({ t, lang, params }) {
  const [values, setValues] = useState(() => planFrom(params)), [tab, setTab] = useState(params.has("ask") ? "ask" : "plan"), [active, setActive] = useState(null);
  const errors = useMemo(() => planErrors(t, values), [t, values]), valid = !Object.keys(errors).length;
  const { plan, error, loading, retry } = usePlan(values, valid), ask = useRef(params.get("ask")), own = useRef(null);

  // A new address (a shared link, the Back button) wins; our own rewrites of it do not.
  useEffect(() => { if (location.hash !== own.current && params.has("trek")) setValues(planFrom(params)); }, [params]);
  useEffect(() => { if (valid) { own.current = `#/planner?${planQuery(values)}`; history.replaceState(null, "", own.current); } }, [values, valid]);
  const change = next => setValues(next.trek === values.trek ? next : { ...next, days: byId(next.trek).minDays });

  return <div className="wrap planner">
    <h1 className="visually-hidden">{t.nav[3]}</h1>
    <div className="tabs" role="group" aria-label={t.nav[3]}>{[["plan", t.tabPlan], ["ask", t.tabAsk]].map(([k, text]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{text}</button>)}</div>
    <div className={`plan-pane${tab === "plan" ? "" : " pane-off"}`}>
      <form className="plan-form" onSubmit={e => e.preventDefault()} noValidate><PlanFields t={t} value={values} onChange={change} errors={errors} /></form>
      {error && <div className="problem" role="alert"><p>{t.errors[error]}</p><button type="button" className="button button-line" onClick={retry}>{t.retry}</button></div>}
      {!plan && loading && <div className="skeleton" role="status"><span className="visually-hidden">{t.loading}</span><i /><i /><i /></div>}
      {plan && <div className="plan" aria-busy={loading}>
        <div className="plan-head"><div><h2>{plan.trek}, {t.daysN(plan.days)}</h2>
          <p className="cost num">{rupees(plan.estimate_npr)}</p>
          <p className={plan.within_budget ? "" : "flag"}>{(plan.within_budget ? t.within : t.over)(rupees(Math.abs(plan.budget_npr - plan.estimate_npr)))}</p>
          <p className="quiet">{t.costs(rupees(plan.per_day_npr), rupees(plan.permits_npr))}</p></div>
          <div className="plan-actions"><a className="button" href={`/api/itinerary.pdf?${planQuery(values)}`} download><Icon n="down" />{t.dl}</a><Share t={t} /></div></div>
        {plan.notes.length > 0 && <ul className="plan-notes">{plan.notes.filter(n => t.notes[n.code]).map(n => <li key={n.code}>{t.notes[n.code](n.params)}</li>)}</ul>}
        <Profile days={plan.plan} t={t} height={270} active={active} onActive={setActive} label={profileLabel(t, plan.trek, plan.plan)} />
        <table className="table nights"><thead><tr>{t.cols.map((c, i) => <th key={c} scope="col" className={i === 2 || i === 3 ? "right" : ""}>{c}</th>)}</tr></thead>
          <tbody>{plan.plan.map((d, i) => <tr key={d.day} data-status={d.status} data-on={active === i} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
            <td className="num">{d.day}</td><th scope="row">{d.place}</th><td className="num right">{metres(d.altitude)}</td><td className="num right">{d.gain > 0 ? "+" : d.gain < 0 ? "−" : ""}{metres(Math.abs(d.gain))}</td><td><span className={`status status-${d.status}`}>{t.status[d.status]}</span></td></tr>)}</tbody></table>
        {plan.altitude.length > 0 && <p className="after">{t.watchHelp}</p>}
      </div>}
      <Packing t={t} trek={values.trek} season={values.season} />
      <p className="after quiet">{t.disc}</p>
    </div>
    <Chat t={t} lang={lang} trek={values.trek} first={ask} hidden={tab !== "ask"} />
  </div>;
}
