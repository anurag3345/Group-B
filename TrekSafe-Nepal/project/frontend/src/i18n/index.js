import en from "./en.js"; import ne from "./ne.js"; import ja from "./ja.js"; import zh from "./zh.js"; import ko from "./ko.js";
export const T = { en, ne, ja, zh, ko };
export const LANGS = { en: "English", ne: "नेपाली", ja: "日本語", zh: "中文", ko: "한국어" };

export function firstLang() {
  try { const saved = localStorage.getItem("lang"); if (T[saved]) return saved; } catch { /* storage blocked */ }
  return (navigator.languages || []).map(l => l.slice(0, 2)).find(l => T[l]) || "en";
}
