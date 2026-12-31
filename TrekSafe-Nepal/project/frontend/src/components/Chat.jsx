import { useEffect, useRef, useState } from "react";
import { post } from "../lib/api.js";
import { useApi, useStored } from "../lib/hooks.js";
import Icon from "./Icon.jsx";

/* The model may use **bold** and "- " lists. Everything else is shown as plain text, never as HTML. */
const bold = s => s.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
function Answer({ text }) {
  const blocks = [];
  for (const line of text.split("\n")) {
    const item = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/), last = blocks[blocks.length - 1];
    if (item) { if (Array.isArray(last)) last.push(item[1]); else blocks.push([item[1]]); }
    else if (line.trim()) blocks.push(line);
  }
  return blocks.map((b, i) => (Array.isArray(b) ? <ul key={i}>{b.map((x, j) => <li key={j}>{bold(x)}</li>)}</ul> : <p key={i}>{bold(b)}</p>));
}

export default function Chat({ t, lang, trek, first, hidden }) {
  const [msgs, setMsgs] = useStored("chat", [], "sessionStorage"), [q, setQ] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState(null);
  const { data: status } = useApi("/api/status"), log = useRef(), input = useRef(), stop = useRef(null);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, busy, error, hidden]);

  const send = async text => {
    const question = text.trim();
    if (!question || stop.current) return;
    const before = msgs.slice(-6).map(m => ({ role: m.role, text: m.text })), mine = stop.current = new AbortController();
    setMsgs(m => [...m, { role: "user", text: question }]); setQ(""); setError(null); setBusy(true);
    try {
      const r = await post("/api/chat", { question, lang, trek, history: before }, mine.signal);
      setMsgs(m => [...m, { role: "model", text: r.answer, sources: r.sources, offline: !r.ai_enabled }]);
    } catch (e) {
      if (mine.signal.aborted) return; // cleared
      setMsgs(m => m.slice(0, -1)); setQ(question); setError(e.message);
    } finally { if (stop.current === mine) { stop.current = null; setBusy(false); } }
  };
  const clear = () => { stop.current?.abort(); stop.current = null; setBusy(false); setMsgs([]); setError(null); input.current?.focus(); };
  useEffect(() => { const text = first.current; first.current = null; if (text) send(text); }, []); // a question carried over from the home page

  return <section className={`chat${hidden ? " pane-off" : ""}`} aria-label={t.guide}>
    <div className="chat-head"><h2>{t.guide}</h2>{msgs.length > 0 && <button type="button" className="text-link" onClick={clear}>{t.clear}</button>}</div>
    {status && !status.ai && <p className="chat-offline">{t.offline}</p>}
    <div className="chat-log" ref={log} role="log" aria-live="polite" tabIndex={0} aria-label={t.guide}>
      {!msgs.length && <div className="chat-start"><p>{t.greet}</p><ul>{t.examples.map(x => <li key={x}><button type="button" className="chip" onClick={() => send(x)}>{x}</button></li>)}</ul></div>}
      {msgs.map((m, i) => (m.role === "user" ? <p key={i} className="msg-user"><span className="visually-hidden">{t.you}: </span>{m.text}</p>
        : <div key={i} className="msg-guide"><Answer text={m.text} />
          {m.sources?.length > 0 && <div className="msg-sources"><span>{t.src}</span><ul>{m.sources.map(s => <li key={s.url || s.title}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}</li>)}</ul></div>}</div>))}
      {busy && <p className="chat-busy">{t.search}</p>}
      {error && <p className="chat-error" role="alert">{t.errors[error]}</p>}
    </div>
    <form className="chat-form" onSubmit={e => { e.preventDefault(); send(q); }}>
      <input ref={input} name="question" value={q} onChange={e => setQ(e.target.value)} maxLength={800} autoComplete="off" placeholder={t.ph} aria-label={t.ph} enterKeyHint="send" />
      <button type="submit" className="button" disabled={busy}>{t.ask}</button>
    </form>
    <p className="chat-disc">{t.chatDisc}</p>
  </section>;
}
