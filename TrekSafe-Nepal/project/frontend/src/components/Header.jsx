import { useEffect, useState } from "react";
import { LANGS } from "../i18n/index.js";
import { useScrolled } from "../lib/hooks.js";
import Icon, { Mark } from "./Icon.jsx";

const PAGES = ["home", "treks", "tools", "planner", "sources"];

export default function Header({ t, page, lang, setLang, theme, setTheme }) {
  const [open, setOpen] = useState(false), scrolled = useScrolled(), other = theme === "dark" ? "light" : "dark";
  useEffect(() => setOpen(false), [page]);
  useEffect(() => { const k = e => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  return <header className={`header${page === "home" || page === "tools" ? " header-over" : ""}`} data-open={open} data-scrolled={scrolled}>
    <div className="wrap header-row">
      <a href="#/home" className="wordmark" aria-label="TrekSafe Nepal"><Mark /><span>TrekSafe Nepal</span></a>
      <nav id="nav" className="nav" aria-label={t.menu}>{PAGES.map((p, i) =>
        <a key={p} href={`#/${p}`} aria-current={page === p ? "page" : undefined} onClick={() => setOpen(false)}>{t.nav[i]}</a>)}
        <button type="button" className="nav-theme" onClick={() => setTheme(other)}><Icon n={other === "dark" ? "moon" : "sun"} size={22} />{t.themeTo[other]}</button></nav>
      <button type="button" className="theme-button" aria-label={t.themeTo[other]} title={t.themeTo[other]} onClick={() => setTheme(other)}><Icon n={other === "dark" ? "moon" : "sun"} size={22} /></button>
      <label className="lang"><Icon n="globe" size={18} /><span className="visually-hidden">{t.language}</span>
        <select name="language" value={lang} onChange={e => setLang(e.target.value)}>{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k} lang={k}>{v}</option>)}</select></label>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="nav" aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)}><Icon n={open ? "close" : "menu"} size={26} /></button>
    </div>
  </header>;
}
