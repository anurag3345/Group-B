import { useCallback, useEffect, useState } from "react";
import { get } from "./api.js";

/* Loads a URL. Keeps the previous answer on screen while the next one is on its way. */
export function useApi(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true }), [tries, setTries] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    setState(s => ({ ...s, error: null, loading: true }));
    get(url, stop.signal).then(data => setState({ data, error: null, loading: false }))
      .catch(e => { if (!stop.signal.aborted) setState(s => ({ ...s, error: e.message, loading: false })); });
    return () => stop.abort();
  }, [url, tries]);
  return { ...state, retry: useCallback(() => setTries(n => n + 1), []) };
}

/* State that survives a reload. Storage can be blocked, so every access is guarded. */
export function useStored(key, initial, area = "localStorage") {
  const [value, setValue] = useState(() => { try { return JSON.parse(window[area].getItem(key)) ?? initial; } catch { return initial; } });
  useEffect(() => { try { window[area].setItem(key, JSON.stringify(value)); } catch { /* private mode: keep it in memory */ } }, [key, value, area]);
  return [value, setValue];
}

/* The theme lives on <html data-theme>, set by index.html before the first paint. */
export function useTheme() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "light");
  const choose = useCallback(next => {
    const apply = () => { document.documentElement.dataset.theme = next; };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply); else apply();
    setTheme(next);
    try { localStorage.setItem("theme", next); } catch { /* storage blocked: it lasts until the page closes */ }
  }, []);
  return [theme, choose];
}

/* True once the page has moved off its very top. */
export function useScrolled(from = 16) {
  const [on, setOn] = useState(() => scrollY > from);
  useEffect(() => { const check = () => setOn(scrollY > from); check(); addEventListener("scroll", check, { passive: true }); return () => removeEventListener("scroll", check); }, [from]);
  return on;
}

/* True from the first time the element is on screen. */
export function useSeen() {
  const [node, setNode] = useState(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!node || seen) return;
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 });
    o.observe(node);
    return () => o.disconnect();
  }, [node, seen]);
  return [setNode, seen];
}

/* Blocks below the first screen rise into place as they are reached. Without JavaScript, or for people who ask for less motion, they are simply there. */
const RISE = ".head-split, .tile, .ask > div, .ask-list li, .rule-text, .rule-foot, .route, .unwell > *, .unwell li, .permits tr, .feedback > *";
export function useRise(page) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = new IntersectionObserver(entries => entries.filter(e => e.isIntersecting).forEach((e, i) => {
      o.unobserve(e.target);
      e.target.style.setProperty("--wait", `${Math.min(i, 5) * 90}ms`);
      e.target.dataset.rise = "in";
    }), { rootMargin: "0px 0px -8% 0px" });
    const blocks = [...document.querySelectorAll(RISE)].filter(e => e.closest("main") && e.getBoundingClientRect().top > innerHeight);
    blocks.forEach(e => { e.dataset.rise = "wait"; o.observe(e); });
    return () => { o.disconnect(); blocks.forEach(e => delete e.dataset.rise); };
  }, [page]);
}

export function useWidth() {
  const [node, setNode] = useState(null), [width, setWidth] = useState(0);
  useEffect(() => {
    if (!node) return;
    const o = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    o.observe(node);
    return () => o.disconnect();
  }, [node]);
  return [setNode, width];
}
