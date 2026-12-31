import { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import { post } from "../lib/api.js";
import { useApi } from "../lib/hooks.js";
import { CREDITS } from "../lib/treks.js";

const licenceUrl = name => name === "CC0" ? "https://creativecommons.org/publicdomain/zero/1.0/" : `https://creativecommons.org/licenses/${name.replace("CC ", "").toLowerCase().replace(" ", "/")}/`;

function Feedback({ t }) {
  const [rating, setRating] = useState(0), [comment, setComment] = useState(""), [state, setState] = useState("idle");
  const send = async e => {
    e.preventDefault();
    if (!rating) { setState("pick"); e.currentTarget.elements.rating[0].focus(); return; }
    setState("busy");
    try { await post("/api/feedback", { rating, comment }); setState("sent"); } catch (err) { setState(err.message); }
  };
  if (state === "sent") return <p className="fb-done" role="status">{t.fbOk}</p>;
  return <form className="fb-form" onSubmit={send}>
    <fieldset><legend className="visually-hidden">{t.fbT}</legend>{[1, 2, 3, 4, 5].map(n => <label key={n} className="star" data-on={n <= rating}><input type="radio" name="rating" value={n} checked={rating === n} onChange={() => { setRating(n); setState("idle"); }} /><span className="visually-hidden">{t.fbStars(n)}</span><Icon n="star" size={32} fill={n <= rating} /></label>)}</fieldset>
    <textarea name="comment" rows="3" maxLength={1000} value={comment} onChange={e => setComment(e.target.value)} placeholder={t.fbPh} aria-label={t.fbPh} />
    <p className="field-error" role="alert">{state === "pick" ? t.fbPick : t.errors[state] || ""}</p>
    <button type="submit" className="button" disabled={state === "busy"}>{t.fbSend}</button>
  </form>;
}

export default function Sources({ t, params }) {
  const { data, error, retry } = useApi("/api/sources"), to = params.get("to"), settled = !!(data || error);
  useEffect(() => { // footer links can point at a section; scroll again once the table above it has its real height
    if (!to) return;
    const frame = requestAnimationFrame(() => document.getElementById(to)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [to, settled]);
  return <div className="wrap page">
    <div className="page-head"><h1 className="display-s">{t.sH}</h1>{data && <p className="lead">{t.sLead(data.length, data.reduce((n, s) => n + s.passages, 0))}</p>}</div>
    {error && <div className="problem" role="alert"><p>{t.errors[error]}</p><button type="button" className="button button-line" onClick={retry}>{t.retry}</button></div>}
    {!data && !error && <div className="skeleton" role="status"><span className="visually-hidden">{t.loading}</span><i /><i /><i /></div>}
    {data && <table className="table sources"><thead><tr>{t.sCols.map((c, i) => <th key={c} scope="col" className={i === 2 ? "right" : ""}>{c}</th>)}</tr></thead>
      <tbody>{data.map(s => <tr key={s.title + s.url}><th scope="row"><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a><small>{s.verified ? t.checked : s.source}</small></th><td>{t.topics[s.topic] || s.topic}</td><td className="num right">{s.passages}</td></tr>)}</tbody></table>}
    <p className="after">{t.sNote}</p>
    <section className="section feedback" id="feedback"><h2>{t.fbT}</h2><Feedback t={t} /></section>
    <section className="section feedback" id="photos"><div><h2>{t.photos}</h2><p className="after">{t.photosNote}</p></div>
      <ul className="photo-list">{CREDITS.map(c => <li key={c.page}><a href={c.page} target="_blank" rel="noreferrer">{c.title.replace(/\.\w+$/, "")}</a><span>{c.by}, <a href={licenceUrl(c.licence)} target="_blank" rel="license noreferrer">{c.licence}</a></span></li>)}</ul></section>
  </div>;
}
