/* Small helpers shared across the app. */

/** Letters only, upper case, accents removed: the form words take in the grid. */
export const norm = (w: string) =>
  w
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
export const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Seconds as m:ss */
export const fmt = (s: number) => `${(s / 60) | 0}:${String((s % 60) | 0).padStart(2, "0")}`;
export const fmtMB = (b: number) =>
  b >= 1e9
    ? (b / 1e9).toFixed(1) + " GB"
    : b >= 1e6
      ? (b / 1e6).toFixed(1) + " MB"
      : Math.max(1, Math.round(b / 1e3)) + " KB";
export const safeUrl = (u: unknown) => (typeof u === "string" && /^https:\/\//.test(u) ? u : "");
export const reduceMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** localStorage that never throws (private mode, full storage) */
export const store = {
  get(k: string): string | null {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
  json<T>(k: string, fallback: T): T {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : fallback;
    } catch {
      return fallback;
    }
  },
};
