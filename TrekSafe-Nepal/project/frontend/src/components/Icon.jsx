const PATHS = {
  send: "M4 12l16-8-6 16-3-7z", down: "M12 4v11M7 11l5 5 5-5M5 20h14", menu: "M4 7h16M4 12h16M4 17h16", close: "M6 6l12 12M18 6L6 18",
  link: "M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1", check: "M5 12.5l4.5 4.5L19 7.5",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.700l5.900-.8z", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400", moon: "M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z",
  rest: "M4 18V7M4 14h16v4M20 14v-1.500a2.500 2.500 0 0 0-2.500-2.500H10v4M7 11.500h.010", descend: "M3 6l6 6 3-3 8 8M20 11v6h-6", medical: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z", alert: "M12 4l9 16H3zM12 10v4M12 17h.010",
  play: "M7 4.500v15l12-7.500z", pause: "M8 5v14M16 5v14",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
};
export default function Icon({ n, size = 20, fill }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className="icon" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[n]} /></svg>;
}
export const Mark = ({ size = 36 }) => <svg aria-hidden="true" viewBox="0 0 32 32" width={size} height={size} className="icon"><rect width="32" height="32" rx="7" fill="var(--color-accent)" /><circle className="mark-sun" cx="22" cy="9" r="2.400" fill="var(--color-field)" /><path d="M5 24l7-12 4 6 3-4 8 10z" fill="var(--color-field)" /></svg>;
