/* Picking puzzle words and "Did you know?" facts out of article text. */
import { STOP } from "./constants";
import type { Article, Info } from "./types";
import { norm, reEsc } from "./util";

/** crude English singular form, enough to match plural/singular pairs */
export function stem(w: string) {
  if (w.length > 4 && /IES$/.test(w)) return w.slice(0, -3) + "Y";
  if (w.length > 4 && /(SS|X|Z|CH|SH)ES$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && /[^SU]S$/.test(w)) return w.slice(0, -1);
  return w;
}

type Stat = { w: string; n: number; cap: number; low: number };

/** Up to 40 candidate words: names and terms that matter in the text, best first. */
export function extract(t: string): string[] {
  const cut = t.search(
    /\n\s*(References|See also|Notes|External links|Further reading|Bibliography|Sources|Citations)\s*(\[edit\])?\s*\n/i,
  );
  if (cut > t.length * 0.3) t = t.slice(0, cut);
  t = t.replace(/\[[^\]]{0,30}\]/g, " ").replace(/https?:\/\/\S+/g, " ");
  const tok = [...t.matchAll(/[A-Za-zÀ-ÿ'’-]+|[.!?:;\n]/g)].map(m => m[0]);
  const stat: Record<string, Stat> = {},
    names: Record<string, number> = {};
  let start = true,
    prev: string | null = null;
  for (const w0 of tok) {
    if (/^[.!?:;\n]$/.test(w0)) {
      start = true;
      prev = null;
      continue;
    }
    const w = w0.replace(/['’]s$/i, "").replace(/^['’-]+|['’-]+$/g, "");
    const k = w.toLowerCase();
    const cap = /^[A-ZÀ-Þ]/.test(w) && !(w === w.toUpperCase() && w.length > 1 && w.length < 5);
    if (w.length < 3 || STOP.has(k) || /['’-]/.test(w)) {
      start = false;
      prev = null;
      continue;
    }
    const s = stat[k] || (stat[k] = { w, n: 0, cap: 0, low: 0 });
    s.n++;
    if (cap && !start) {
      s.cap++;
      s.w = w;
    } else if (!cap) s.low++;
    if (cap && prev) {
      const nk = prev + " " + w;
      names[nk] = (names[nk] || 0) + 1;
    }
    prev = cap ? w : null;
    start = false;
  }
  const list: { show: string; score: number }[] = [];
  for (const k in stat) {
    const s = stat[k];
    const L = norm(k).length;
    if (L < 4 || L > 16) continue;
    const proper = s.cap > 0 && s.low === 0;
    const score = s.n * (proper ? 2.6 : 1) + (L >= 6 ? 0.5 : 0);
    if (!proper && s.n < 2) continue;
    list.push({ show: proper || !s.low ? s.w : k, score });
  }
  for (const nk in names) {
    if (names[nk] < 2) continue;
    const L = norm(nk).length;
    if (L > 14) continue;
    if (
      nk
        .toLowerCase()
        .split(" ")
        .some(p => STOP.has(p))
    )
      continue;
    list.push({ show: nk, score: names[nk] * 3 + 1 });
  }
  list.sort((a, b) => b.score - a.score);
  if (list.length < 30)
    for (const k in stat) {
      const s = stat[k],
        L = norm(k).length;
      if (L >= 6 && L <= 12 && !list.some(x => x.show.toLowerCase() === k))
        list.push({ show: s.low ? k : s.w, score: 0.1 });
    }
  const out: string[] = [],
    seen = new Set<string>(),
    keys: string[] = [];
  for (const c of list) {
    const key = norm(c.show);
    if (seen.has(key) || seen.has(stem(key))) continue;
    // skip near-duplicates: plural/singular (TORTOISE/TORTOISES) or one word inside another (EGYPT/EGYPTIAN)
    if (keys.some(k => k.includes(key) || key.includes(k))) continue;
    if (c.show.includes(" ")) {
      const ps = c.show.split(" ").map(norm);
      if (ps.some(p => seen.has(p))) continue;
      ps.forEach(p => seen.add(p));
    }
    seen.add(key);
    seen.add(stem(key));
    keys.push(key);
    out.push(c.show);
    if (out.length >= 40) break;
  }
  return out;
}

function bodyText(t: string) {
  const cut = t.search(
    /\n\s*(References|See also|Notes|External links|Further reading|Bibliography|Sources|Citations)\s*\n/i,
  );
  return cut > t.length * 0.3 ? t.slice(0, cut) : t;
}
function sentences(t: string) {
  return bodyText(t)
    .replace(/\[[^\]]{0,30}\]/g, "")
    .split(/\n+/)
    .filter(l => l.split(" ").length > 5)
    .join(" ")
    .replace(/\s+/g, " ")
    .split(/(?<=[a-z0-9)”"'][.!?])\s+(?=[A-Z“"])/)
    .map(x => x.trim())
    .filter(Boolean);
}

/** A short summary plus one fact sentence per word (keyed by the word's letters-only form). */
export function makeInfo(a: Partial<Article> & { text: string }, cand: string[]): Info {
  const ss = sentences(a.text);
  const sum: string[] = [];
  let len = 0;
  for (const x of ss) {
    if (len > 330 && sum.length) break;
    sum.push(x);
    len += x.length;
  }
  const facts: Record<string, string> = {};
  const used = new Set(sum);
  for (const w of cand) {
    // eslint-disable-next-line security/detect-non-literal-regexp -- built from reEsc()-escaped text, so it matches literally
    const re = new RegExp("\\b" + reEsc(w).replace(/ /g, "\\s+") + "\\b", "i");
    const f =
      ss.find(x => !used.has(x) && x.length >= 50 && x.length <= 280 && re.test(x)) ||
      ss.find(x => x.length >= 40 && x.length <= 320 && re.test(x));
    if (f) {
      facts[norm(w)] = f;
      used.add(f);
    }
  }
  return { summary: sum.join(" "), facts, url: a.url || "", thumb: a.thumb || "" };
}
