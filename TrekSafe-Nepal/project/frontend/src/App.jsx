import { useEffect, useRef, useState } from "react";
import { T, firstLang } from "./i18n/index.js";
import { useRise, useTheme } from "./lib/hooks.js";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Treks from "./pages/Treks.jsx";
import Tools from "./pages/Tools.jsx";
import Planner from "./pages/Planner.jsx";
import Sources from "./pages/Sources.jsx";

export const PAGES = ["home", "treks", "tools", "planner", "sources"];
const OLD = { stories: "sources" }; // the address this page had before

function readRoute() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const page = OLD[path] || path;
  return { page: PAGES.includes(page) ? page : "home", params: new URLSearchParams(query) };
}

export default function App() {
  const [route, setRoute] = useState(readRoute), [lang, setLang] = useState(firstLang), main = useRef(), first = useRef(true), t = T[lang], [theme, setTheme] = useTheme();
  useEffect(() => { const go = () => setRoute(readRoute()); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = route.page === "home" ? t.title : `${t.nav[PAGES.indexOf(route.page)]} | TrekSafe Nepal`;
    try { localStorage.setItem("lang", lang); } catch { /* storage blocked */ }
  }, [lang, route.page, t]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    scrollTo(0, 0);
    main.current?.focus({ preventScroll: true }); // so a screen reader starts at the new page
  }, [route.page]);
  useRise(route.page);

  const Page = { home: Home, treks: Treks, tools: Tools, planner: Planner, sources: Sources }[route.page];
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus(); }}>{t.skip}</a>
    <Header t={t} page={route.page} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
    <main id="main" ref={main} tabIndex={-1}><Page t={t} lang={lang} setLang={setLang} params={route.params} /></main>
    {route.page !== "planner" && <Footer t={t} theme={theme} setTheme={setTheme} />}
  </>;
}
