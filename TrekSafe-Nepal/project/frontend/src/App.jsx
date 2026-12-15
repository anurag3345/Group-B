import { useEffect, useRef, useState } from "react";
import { LANGS, T as T0 } from "./i18n.js"; import { X } from "./i18n2.js";
const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, { ...v, ...X[k] }]));
const post = (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(r => r.json());
const KEYS = ["home", "treks", "tools", "planner", "stories"];
const nav = l => KEYS.map((k, i) => [T[l].nav[i], "#/" + k]);

/* ---------- photos: /public/photos/<id>.jpg first, then Wikimedia Commons (live), then Flickr, then painted fallback ---------- */
const FL = (p, s = "_b") => `https://live.staticflickr.com/${p}${s}.jpg`;
const REMOTE = { hero: [FL("7461/15880241280_2a39885009")], "poon-hill": [FL("7541/16032720911_ddfde4bf5c")], "mardi-himal": [FL("65535/52387000585_9c92714760")], abc: [FL("5687/23139393536_247b9c18e4")], langtang: [], ebc: [] };
const CQ = { hero: "Poon Hill sunrise Annapurna", "poon-hill": "Ghorepani Poon Hill Nepal", "mardi-himal": "Mardi Himal trek", langtang: "Langtang Valley Kyanjin Gompa", abc: "Annapurna Base Camp trek", ebc: "Everest Base Camp trek Khumbu" };
async function commons(id) {
  const k = "cm1_" + id; try { const c = localStorage.getItem(k); if (c) return JSON.parse(c); } catch {}
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=40&gsrsearch=${encodeURIComponent(CQ[id] + " filetype:bitmap")}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400`;
  const pages = Object.values((await (await fetch(u)).json()).query?.pages || {});
  const ok = pages.filter(p => { const i = p.imageinfo?.[0]; return i && i.mime === "image/jpeg" && i.width >= 1600 && i.width > i.height * 1.25 && !/map|logo|flag|diagram|poster|stamp|panorama of/i.test(p.title); }).sort((x, y) => x.index - y.index)[0];
  const i = ok?.imageinfo?.[0], r = i ? { url: i.thumburl } : null; try { if (r) localStorage.setItem(k, JSON.stringify(r)); } catch {} return r;
}
const PAL = { hero: ["#f7c59f", "#e98a6b", "#8a6f93", "#4a4a6a", "#1d2b3a"], "poon-hill": ["#f7c59f", "#e98a6b", "#8a6f93", "#4a4a6a", "#1d2b3a"], "mardi-himal": ["#cfe6ee", "#8fbfd0", "#6c9ab0", "#3d6f86", "#1d4457"],
  langtang: ["#dcebd2", "#a6cf9f", "#6fa382", "#3f7863", "#1f4a45"], abc: ["#fbe3c4", "#f2a974", "#b77d8a", "#6a5a7f", "#2c3050"], ebc: ["#e4ecf2", "#b7c9d9", "#8da3b8", "#5c748c", "#2a3a4d"] };
function Art({ id, cls }) {
  const p = PAL[id] || PAL.hero;
  return <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={cls} role="img"><defs><linearGradient id={"g" + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p[0]} /><stop offset="1" stopColor={p[1]} /></linearGradient></defs>
    <rect width="400" height="300" fill={`url(#g${id})`} /><circle cx="300" cy="90" r="26" fill="#fff" opacity=".55" /><path fill={p[2]} d="M0 210l70-90 50 60 60-110 80 130 50-60 90 100v70H0z" /><path fill={p[3]} d="M0 250l90-70 70 50 90-90 70 70 80-40v130H0z" /><path fill={p[4]} d="M0 290l110-40 110 20 90-30 90 30v30H0z" /></svg>;
}
function Photo({ id, alt, cls = "", eager }) {
  const [cm, setCm] = useState(null), [bad, setBad] = useState([]);
  useEffect(() => { let on = true; commons(id).then(r => on && r && setCm(r.url)).catch(() => {}); return () => { on = false; }; }, [id]);
  const list = [`/photos/${id}.jpg`, cm, ...(REMOTE[id] || [])].filter(u => u && !bad.includes(u));
  return list.length ? <img key={list[0]} src={list[0]} alt={alt} loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" onError={() => setBad(b => [...b, list[0]])} className={cls} /> : <Art id={id} cls={cls} />;
}
const IC = { arrow: "M5 12h14M13 6l6 6-6 6", chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z", route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6", mountain: "M3 20l6-11 4 6 3-4 5 9z",
  ticket: "M3 9V6h18v3a2 2 0 0 0 0 6v3H3v-3a2 2 0 0 0 0-6zM13 6v12", bag: "M8 7V5a4 4 0 0 1 8 0v2M5 7h14l-1 13H6z", shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", send: "M4 12l16-8-6 16-3-7z", dl: "M12 4v11M7 11l5 5 5-5M5 20h14", pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" };
const Ic = ({ n, c = "h-5 w-5" }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={c}><path d={IC[n]} /></svg>;
const Logo = () => <svg viewBox="0 0 32 32" className="h-9 w-9"><rect width="32" height="32" rx="9" fill="#f26b4f" /><path d="M5 24l7-12 4 6 3-4 8 10z" fill="#fff" /><circle cx="22" cy="9" r="2.4" fill="#fff" opacity=".8" /></svg>;

function Counter({ to, suffix = "" }) {
  const [n, setN] = useState(0);
  useEffect(() => { let i = 0; const t = setInterval(() => { i++; setN(Math.round(to * i / 30)); if (i >= 30) clearInterval(t); }, 35); return () => clearInterval(t); }, [to]);
  return <span>{n}{suffix}</span>;
}
const TREKS = [["poon-hill", "Poon Hill", "Beginner", "3,210 m", "Annapurna"], ["mardi-himal", "Mardi Himal", "Moderate", "4,500 m", "Annapurna"], ["langtang", "Langtang Valley", "Moderate", "3,870 m", "Langtang"], ["abc", "Annapurna Base Camp", "Moderate", "4,130 m", "Annapurna"], ["ebc", "Everest Base Camp", "High altitude", "5,364 m", "Khumbu"]];
const D = i => ({ animationDelay: `${i * 90}ms` });

function Header({ page, lang, setLang }) {
  const [open, setOpen] = useState(false), home = page === 0;
  return <header className={`absolute inset-x-0 top-0 z-50 h-[72px] transition-colors duration-500 ${home ? "text-white" : "bg-white/95 text-ink shadow-[0_1px_0_rgba(0,0,0,.08)] backdrop-blur"}`}>
    <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5">
      <a href="#/home" className="flex items-center gap-2.5"><Logo /><span className="font-display text-xl font-bold leading-none">TrekSafe<small className="block font-sans text-[10px] font-medium uppercase tracking-[.18em] opacity-70">Nepal</small></span></a>
      <nav className="hidden h-full gap-7 text-sm font-medium lg:flex">{nav(lang).map(([n, h], i) => <a key={h} href={h} className={`relative flex h-full items-center transition ${page === i ? "" : "opacity-75 hover:opacity-100"}`}>{n}{page === i && <span className="grow absolute inset-x-0 bottom-0 h-[3px] rounded-t bg-coral" />}</a>)}</nav>
      <div className="flex items-center gap-3">
        <div className={`hidden rounded-full p-1 text-xs md:flex ${home ? "bg-white/15 backdrop-blur" : "bg-aqua"}`}>{Object.entries(LANGS).map(([k, v]) => <button key={k} onClick={() => setLang(k)} className={`rounded-full px-2.5 py-1 transition ${lang === k ? "bg-brand text-white" : "opacity-80 hover:opacity-100"}`}>{v}</button>)}</div>
        <a href="#/planner" className="hidden items-center gap-1.5 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:flex">{T[lang].askAi.replace(" →", "")}<Ic n="arrow" c="h-4 w-4" /></a>
        <button aria-label="menu" className="lg:hidden" onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
      </div></div>
    {open && <div className="mx-4 rounded-2xl bg-white p-4 text-ink shadow-xl lg:hidden">{nav(lang).map(([n, h], i) => <a key={h} href={h} onClick={() => setOpen(false)} className={`block border-l-4 py-2.5 pl-3 font-medium ${page === i ? "border-coral text-brand" : "border-transparent"}`}>{n}</a>)}<select value={lang} onChange={e => setLang(e.target.value)} className="mt-2 w-full rounded-lg border p-2">{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>}
  </header>;
}

const Title = ({ k, t, sm }) => <div className="up shrink-0"><p className="text-xs font-semibold uppercase tracking-[.2em] text-coral">{k}</p><h2 className={`mt-1 max-w-3xl font-display font-bold leading-tight text-deep ${sm ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl"}`}>{t}</h2></div>;

function Home({ t, onPlan }) {
  const [f, setF] = useState({ trek: "langtang", days: 7, budget: 40000, season: "spring", fitness: "beginner" });
  const set = k => e => setF({ ...f, [k]: e.target.value }), box = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20", lab = "text-[11px] font-semibold uppercase tracking-wider text-brand";
  return <div className="relative flex h-full min-h-[600px] flex-col overflow-hidden bg-deep text-white">
    <Photo id="hero" alt="Sunrise over the Annapurna range" cls="kb absolute inset-0 h-full w-full object-cover" eager />
    <div className="absolute inset-0 bg-gradient-to-r from-deep/85 via-deep/40 to-transparent" /><div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/70 to-transparent" />
    <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pt-20">
      <p className="up mb-4 flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur"><Ic n="shield" c="h-4 w-4" />{t.tag}</p>
      <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.05] md:text-6xl">{t.h1.split(" ").map((w, i) => <span key={i} className="word mr-[.25em]" style={{ animationDelay: `${.2 + i * .07}s` }}>{w}</span>)}</h1>
      <p className="up mt-5 max-w-xl text-base text-white/85 md:text-lg" style={{ animationDelay: ".8s" }}>{t.sub}</p>
      <div className="up mt-6 flex flex-wrap gap-3" style={{ animationDelay: "1s" }}><a href="#/planner" className="flex items-center gap-2 rounded-full bg-coral px-7 py-3.5 font-semibold shadow-lg transition hover:-translate-y-1">{t.cta}<Ic n="arrow" c="h-4 w-4" /></a><a href="#/treks" className="rounded-full border border-white/60 px-7 py-3.5 font-medium transition hover:bg-white hover:text-deep">{t.explore}</a></div>
    </div>
    <form onSubmit={e => { e.preventDefault(); onPlan(f); }} className="up relative mx-auto mb-5 grid w-[calc(100%-2.5rem)] max-w-6xl gap-3 rounded-2xl bg-white p-4 text-ink shadow-2xl md:grid-cols-6" style={{ animationDelay: "1.2s" }}>
      <label className="md:col-span-2"><span className={lab}>Trek</span><select className={box} value={f.trek} onChange={set("trek")}>{TREKS.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select></label>
      <label><span className={lab}>Days</span><input className={box} type="number" min="3" max="14" value={f.days} onChange={set("days")} /></label>
      <label><span className={lab}>Budget (NPR)</span><input className={box} type="number" step="1000" value={f.budget} onChange={set("budget")} /></label>
      <label><span className={lab}>Fitness</span><select className={box} value={f.fitness} onChange={set("fitness")}><option>beginner</option><option>intermediate</option><option>fit</option></select></label>
      <button className="self-end rounded-lg bg-coral px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#e05a3e]">{t.gen}</button></form>
  </div>;
}

function Treks({ t }) {
  return <div className="flex h-full min-h-[560px] flex-col gap-5 px-5 pb-5 pt-24"><Title k={t.treksK} t={t.treksT} />
    <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-cols-2 gap-4 lg:grid-cols-5">{TREKS.map(([id, n, lv, alt, reg], i) =>
      <a key={id} href="#/planner" onClick={() => window.__pick?.(id)} style={D(i)} className="up group relative min-h-[220px] overflow-hidden rounded-2xl shadow-md">
        <Photo id={id} alt={n} cls="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" /><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-deep">{lv}</span>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white"><p className="flex items-center gap-1 text-xs opacity-80"><Ic n="pin" c="h-3.5 w-3.5" />{reg} · {alt}</p><h3 className="font-display text-xl font-bold leading-tight">{n}</h3><span className="mt-1 flex items-center gap-1 text-sm font-medium text-coral opacity-0 transition group-hover:opacity-100">{t.alt}<Ic n="arrow" c="h-4 w-4" /></span></div></a>)}</div>
    <div className="up mx-auto grid w-full max-w-7xl shrink-0 gap-4 rounded-2xl bg-aqua p-4 text-sm md:grid-cols-3" style={D(5)}>{[["ticket", "Standard permits", "TIMS + park/ACAP entry (confirm with NTB)"], ["mountain", "Best trekking windows", "Spring (Mar–May) and autumn (Oct–Nov)"], ["shield", "AMS threshold", "Above 3,000 m: sleeping gain ≤ 500 m/day"]].map(([i, h, d]) => <div key={h} className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand"><Ic n={i} /></span><span><b className="text-deep">{h}</b><br /><span className="text-slate-600">{d}</span></span></div>)}</div>
  </div>;
}

function Tools({ t }) {
  const f = ["chat", "route", "mountain", "ticket", "bag"].map((e, i) => [e, ...t.feat[i]]);
  return <div className="flex h-full min-h-[560px] flex-col gap-6 bg-aqua px-5 pb-6 pt-24"><Title k={t.toolsK} t={t.toolsT} />
    <div className="mx-auto grid w-full max-w-7xl flex-1 content-center gap-4 sm:grid-cols-2 lg:grid-cols-5">{f.map(([i, h, d], k) => <div key={h} style={D(k)} className="up rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1.5 hover:shadow-xl"><span className="grid h-14 w-14 place-items-center rounded-full bg-aqua text-brand"><Ic n={i} c="h-7 w-7" /></span><h3 className="mt-5 font-display text-xl font-bold text-deep">{h}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></div>)}</div>
    <div className="up mx-auto grid w-full max-w-7xl shrink-0 grid-cols-2 gap-4 border-t border-brand/15 pt-5 text-center md:grid-cols-4" style={D(5)}>{[[5, "", t.st[0]], [5, "", t.st[1]], [100, "%", t.st[2]], [500, " m", t.st[3]]].map(([n, s, l]) => <div key={l}><div className="font-display text-4xl font-bold text-brand"><Counter to={n} suffix={s} /></div><div className="text-sm text-slate-600">{l}</div></div>)}</div>
  </div>;
}

function Profile({ days }) {
  const W = 340, H = 130, max = Math.max(...days.map(d => d.altitude)) + 300, min = 1000, n = days.length;
  const P = days.map((d, i) => [20 + i * (W - 40) / Math.max(n - 1, 1), H - 22 - (d.altitude - min) / (max - min) * (H - 44)]), line = P.map((p, i) => (i ? "L" : "M") + p.join(" ")).join(" ");
  const y3 = H - 22 - (3000 - min) / (max - min) * (H - 44), col = { safe: "#0e5e6f", warn: "#f26b4f", rest: "#7aa7b3" };
  return <svg viewBox={`0 0 ${W} ${H}`} className="w-full"><path d={`${line} L${P[n - 1][0]} ${H - 22} L${P[0][0]} ${H - 22}Z`} fill="#0e5e6f" opacity=".08" /><line x1="20" x2={W - 20} y1={y3} y2={y3} stroke="#f26b4f" strokeDasharray="4 4" opacity=".6" /><text x={W - 22} y={y3 - 4} textAnchor="end" fontSize="9" fill="#f26b4f">3,000 m</text>
    <path d={line} pathLength="1" className="draw" fill="none" stroke="#0e5e6f" strokeWidth="2.5" strokeLinejoin="round" />{days.map((d, i) => <g key={i}><circle cx={P[i][0]} cy={P[i][1]} r="5" fill="#fff" stroke={col[d.status]} strokeWidth="3" /><text x={P[i][0]} y={H - 6} textAnchor="middle" fontSize="9" fill="#64748b">D{d.day}</text></g>)}</svg>;
}

function Planner({ t, lang, trek, setTrek, plan }) {
  const [msgs, setMsgs] = useState([]), [q, setQ] = useState(""), [busy, setBusy] = useState(false), [alt, setAlt] = useState(null), [pack, setPack] = useState(null), [st, setSt] = useState(null), box = useRef();
  useEffect(() => { fetch("/api/status").then(r => r.json()).then(setSt).catch(() => setSt({ ai: false, reason: "Backend not reachable on port 8000" })); }, []);
  useEffect(() => { fetch(`/api/altitude/${trek}`).then(r => r.json()).then(setAlt).catch(() => setAlt(null)); fetch(`/api/packing/${trek}?season=${plan?.season || "spring"}`).then(r => r.json()).then(setPack).catch(() => setPack(null)); }, [trek, plan]);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  const CH = { en: ["Which trek suits a beginner?", "Permits for Langtang?"], ne: ["सुरुआतीका लागि कुन ट्रेक राम्रो?", "लाङटाङका लागि अनुमति?"], ja: ["初心者に合うトレックは？", "ランタンの許可証は？"], zh: ["新手适合哪条路线？", "兰当需要什么许可证？"], ko: ["초보자에게 맞는 트레킹은?", "랑탕 허가증은?"] };
  const send = async text => {
    if (!text.trim() || busy) return; const hist = msgs.slice(-6).map(m => ({ role: m.u ? "user" : "model", text: m.u || m.a }));
    setMsgs(m => [...m, { u: text }]); setQ(""); setBusy(true);
    try { const r = await post("/api/chat", { question: text, lang, history: hist }); setMsgs(m => [...m, { a: r.answer, s: r.sources, d: r.disclaimer, e: r.ai_error }]); } catch { setMsgs(m => [...m, { a: "The server is not reachable. Please start the backend on port 8000." }]); }
    setBusy(false);
  };
  const badge = { safe: "bg-emerald-50 text-emerald-700", warn: "bg-orange-50 text-orange-700", rest: "bg-sky-50 text-sky-700" };
  return <div className="flex h-full min-h-[600px] flex-col gap-3 px-5 pb-4 pt-20"><Title k={t.plK} t={t.plT} sm />
    <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 gap-5 lg:grid-cols-5">
      <div className="up flex min-h-0 flex-col overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-black/5 lg:col-span-3">
        <div className="flex shrink-0 items-center gap-3 bg-deep px-5 py-3 text-white"><span className="grid h-10 w-10 place-items-center rounded-full bg-coral"><Ic n="mountain" /></span><div className="flex-1"><b>TrekSafe Guide</b><p className="flex items-center gap-1.5 text-xs text-white/70"><i className={`h-2 w-2 rounded-full ${st?.ai ? "bg-emerald-400" : "bg-orange-400"}`} />{st?.ai ? `Gemini connected · ${st.model}` : "Gemini not connected"} · RAG {st?.chunks ?? "…"} passages{st && !st.embeddings ? " (keyword mode)" : ""}</p></div></div>
        {st && !st.ai && <p className="shrink-0 bg-orange-50 px-5 py-2 text-xs text-orange-800">AI is offline: {st.reason}. Only document sentences are shown until this is fixed.</p>}
        <div ref={box} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-paper p-5">
          {!msgs.length && <div className="up max-w-[85%] rounded-2xl rounded-tl-sm bg-white p-4 text-sm shadow-sm ring-1 ring-black/5">{({ en: "Namaste! Ask me anything about trekking in Nepal, or just say hi.", ne: "नमस्ते! नेपालमा ट्रेकिङबारे जे पनि सोध्नुहोस्।", ja: "ナマステ！ネパールのトレッキングについて何でも聞いてください。", zh: "Namaste！关于尼泊尔徒步的问题都可以问我。", ko: "나마스테! 네팔 트레킹에 대해 무엇이든 물어보세요." })[lang]}</div>}
          {msgs.map((m, i) => m.u ? <div key={i} className="up ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-brand px-4 py-2.5 text-sm text-white">{m.u}</div> :
            <div key={i} className="up max-w-[88%] rounded-2xl rounded-tl-sm bg-white p-4 text-sm leading-relaxed shadow-sm ring-1 ring-black/5"><p className="whitespace-pre-wrap">{m.a}</p>
              {m.s?.length > 0 && <p className="mt-3 border-t pt-2 text-xs text-slate-500"><span className="mr-2 rounded bg-aqua px-1.5 py-0.5 font-medium text-brand">RAG</span>{m.s.map((s, j) => s.url ? <a key={j} href={s.url} target="_blank" rel="noreferrer" className="mr-2 text-brand underline">{s.title}</a> : <span key={j} className="mr-2">{s.title}</span>)}</p>}
              {m.e && <p className="mt-1 text-[11px] text-orange-600">AI offline: {m.e}</p>}{m.d && <p className="mt-1 text-[11px] text-slate-400">{m.d}</p>}</div>)}
          {busy && <div className="flex w-fit gap-1.5 rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">{[0, 1, 2].map(i => <i key={i} className="dot h-2 w-2 rounded-full bg-brand" />)}</div>}
        </div>
        <div className="shrink-0 border-t bg-white p-3"><div className="mb-2 flex flex-wrap gap-2">{CH[lang].map(c => <button key={c} onClick={() => send(c)} className="rounded-full border border-brand/30 px-3 py-1 text-xs text-brand transition hover:bg-brand hover:text-white">{c}</button>)}</div>
          <form onSubmit={e => { e.preventDefault(); send(q); }} className="flex gap-2"><input value={q} onChange={e => setQ(e.target.value)} placeholder={t.ph} className="flex-1 rounded-full border border-slate-200 px-5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" /><button aria-label={t.ask} className="grid h-11 w-11 place-items-center rounded-full bg-coral text-white transition hover:scale-105"><Ic n="send" /></button></form></div>
      </div>
      <div className="up min-h-0 overflow-y-auto rounded-3xl bg-white p-5 shadow-xl ring-1 ring-black/5 lg:col-span-2" style={D(1)}>
        <div className="flex items-center justify-between gap-2"><h3 className="font-display text-xl font-bold text-deep">{t.alt}</h3><select value={trek} onChange={e => setTrek(e.target.value)} className="rounded-lg border bg-white px-2 py-1.5 text-sm">{TREKS.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select></div>
        {alt?.days && <div key={trek}><div className="mt-2"><Profile days={alt.days} /></div>
          <div className="mt-1 space-y-1">{alt.days.map(d => <div key={d.day} className="flex items-center justify-between rounded-lg bg-paper px-3 py-1.5 text-sm"><span className="text-slate-700">D{d.day} · {d.place}</span><span className="text-slate-500">{d.altitude.toLocaleString()} m</span><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge[d.status]}`}>{d.status === "warn" ? `+${d.gain} m` : d.status === "rest" ? t.rest : t.safe}</span></div>)}</div>
          {alt.warnings.length > 0 && <p className="mt-2 rounded-lg border border-orange-200 bg-orange-50 p-2.5 text-sm text-orange-800">AMS watch: {alt.warnings.map(w => `D${w.day} (+${w.gain} m)`).join(", ")}</p>}</div>}
        {plan && <div className="mt-3 rounded-xl bg-aqua p-3 text-sm"><b className="font-display text-base text-deep">{plan.trek}</b> · NPR {plan.estimate_npr.toLocaleString()} <span className={plan.within_budget ? "text-emerald-700" : "text-orange-700"}>{plan.within_budget ? "✓" : "✗"}</span>{plan.notes.map((n, i) => <p key={i} className="mt-1 text-xs text-slate-600">• {n}</p>)}
          {plan.plan_id && <a href={`/api/plans/${plan.plan_id}/pdf`} className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-coral py-2 font-semibold text-white transition hover:bg-[#e05a3e]"><Ic n="dl" c="h-4 w-4" />{t.dl.replace("⬇ ", "")}</a>}</div>}
        {Array.isArray(pack) && <details className="mt-3 rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-semibold text-deep">{t.pack.replace("🎒 ", "")}</summary><ul className="mt-2 grid list-disc gap-x-5 gap-y-1 pl-5 text-xs text-slate-600 sm:grid-cols-2">{pack.map(i => <li key={i}>{i}</li>)}</ul></details>}
      </div></div></div>;
}

function Feedback({ t }) {
  const [r, setR] = useState(0), [c, setC] = useState(""), [ok, setOk] = useState(false);
  const send = async e => { e.preventDefault(); if (!r) return; try { await post("/api/feedback", { rating: r, comment: c }); } catch {} setOk(true); };
  return <div className="mx-auto flex w-full max-w-7xl shrink-0 items-center justify-center rounded-2xl bg-white px-5 py-3 shadow-sm ring-1 ring-black/5">{ok ? <p className="font-medium text-brand">{t.fbOk}</p> : <form onSubmit={send} className="flex w-full flex-wrap items-center justify-center gap-3"><b className="font-display text-deep">{t.fbT}</b>
    <span className="text-2xl">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} onClick={() => setR(n)} className={`transition hover:scale-125 ${n <= r ? "text-amber-400" : "text-slate-300"}`}>★</button>)}</span>
    <input value={c} onChange={e => setC(e.target.value)} placeholder={t.fbPh} className="min-w-[180px] flex-1 rounded-full border px-4 py-2 text-sm outline-none focus:border-brand" /><button className="rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white transition hover:bg-deep">{t.fbSend}</button></form>}</div>;
}

function Stories({ t, lang, setLang }) {
  const s = [["Kenji T.", "Tokyo", "ネパール語がわからなくても、日本語で許可証の費用を確認できて安心でした。"], ["Ji-yoon P.", "Seoul", "고도 계획에서 쉬어야 할 날을 정확히 알려줬어요."], ["Aarav G.", "Kathmandu", "First trek, and the budget and altitude plan made me feel ready."]];
  return <div className="flex h-full min-h-[600px] flex-col gap-4 bg-aqua pt-20"><div className="flex min-h-0 flex-1 flex-col gap-4 px-5"><div className="mx-auto w-full max-w-7xl"><Title k={t.stK} t={t.stT} sm /></div>
    <div className="mx-auto grid w-full max-w-7xl gap-4 md:grid-cols-3">{s.map(([n, c, q], i) => <figure key={n} style={D(i)} className="up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl"><div className="text-amber-400">★★★★★</div><blockquote className="mt-2 text-sm text-slate-700">“{q}”</blockquote><figcaption className="mt-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-display font-bold text-white">{n[0]}</span><span className="text-sm"><b>{n}</b><br /><span className="text-slate-500">{c}</span></span></figcaption></figure>)}</div>
    <Feedback t={t} /></div>
    <footer className="shrink-0 rounded-t-3xl bg-deep px-5 pb-4 pt-6 text-white/75"><div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-12">
      <div className="md:col-span-4"><div className="flex items-center gap-2.5 text-white"><Logo /><span className="font-display text-xl font-bold">TrekSafe Nepal</span></div><p className="mt-2 text-sm">Safe Himalayan trek planning in your own language. Group B · Code-IT.</p><div className="mt-3 flex flex-wrap gap-2">{Object.entries(LANGS).map(([k, v]) => <button key={k} onClick={() => setLang(k)} className={`rounded-full border px-3 py-1 text-xs transition ${lang === k ? "border-coral bg-coral text-white" : "border-white/25 hover:border-white"}`}>{v}</button>)}</div></div>
      <div className="md:col-span-2"><b className="text-white">Explore</b>{nav(lang).map(([n, h]) => <a key={h} href={h} className="mt-1.5 block w-fit text-sm transition hover:translate-x-1 hover:text-white">{n}</a>)}</div>
      <div className="md:col-span-3"><b className="text-white">Sources</b>{["Nepal Tourism Board", "TAAN", "Wilderness Medical Society", "Wikivoyage"].map(x => <p key={x} className="mt-1.5 text-sm">{x}</p>)}</div>
      <div className="md:col-span-3"><b className="text-white">Trail updates</b><div className="mt-2 flex overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15 focus-within:ring-coral"><input placeholder="Your email" className="w-full bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/50" /><button className="bg-coral px-5 py-2 text-sm font-semibold text-white">Join</button></div></div></div>
      <p className="mx-auto mt-4 max-w-7xl border-t border-white/10 pt-3 text-center text-[11px] text-white/45">Photos: Wikimedia Commons contributors (CC licences) and Flickr; use /public/photos for your own.</p></footer></div>;
}

export default function App() {
  const idx = () => Math.max(0, KEYS.indexOf(location.hash.replace(/^#\/?/, "")));
  const [page, setPage] = useState(idx), [dir, setDir] = useState(1), [lang, setLang] = useState("en"), [trek, setTrek] = useState("langtang"), [plan, setPlan] = useState(null), t = T[lang], pr = useRef(page); pr.current = page;
  useEffect(() => { const h = () => { const n = idx(); setDir(n >= pr.current ? 1 : -1); setPage(n); }; addEventListener("hashchange", h); const k = e => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === "ArrowRight" && pr.current < 4) location.hash = "/" + KEYS[pr.current + 1]; if (e.key === "ArrowLeft" && pr.current > 0) location.hash = "/" + KEYS[pr.current - 1]; }; addEventListener("keydown", k); return () => { removeEventListener("hashchange", h); removeEventListener("keydown", k); }; }, []);
  useEffect(() => { window.__pick = id => setTrek(id); }, []);
  const make = async f => { setTrek(f.trek); try { setPlan(await post("/api/itinerary", { ...f, days: +f.days, budget: +f.budget })); } catch {} location.hash = "/planner"; };
  const names = nav(lang).map(x => x[0]);
  return <div className="relative flex h-full flex-col overflow-hidden"><Header page={page} lang={lang} setLang={setLang} />
    <main className="relative min-h-0 flex-1"><div key={page} className={`absolute inset-0 overflow-y-auto ${dir > 0 ? "pg-n" : "pg-p"}`}>
      {page === 0 && <Home t={t} onPlan={make} />}{page === 1 && <Treks t={t} />}{page === 2 && <Tools t={t} />}{page === 3 && <Planner t={t} lang={lang} trek={trek} setTrek={setTrek} plan={plan} />}{page === 4 && <Stories t={t} lang={lang} setLang={setLang} />}</div></main>
    <div className="flex h-11 shrink-0 items-center justify-between bg-deep px-5 text-xs text-white/80">
      {page > 0 ? <a href={"#/" + KEYS[page - 1]} className="flex items-center gap-1 transition hover:text-white"><span className="rotate-180"><Ic n="arrow" c="h-3.5 w-3.5" /></span>Back: {names[page - 1]}</a> : <span />}
      <span className="hidden px-4 text-center text-white/55 md:block">{t.disc}</span>
      {page < 4 ? <a href={"#/" + KEYS[page + 1]} className="flex items-center gap-1 font-medium text-white transition hover:text-coral">Next: {names[page + 1]}<Ic n="arrow" c="h-3.5 w-3.5" /></a> : <span />}</div></div>;
}
