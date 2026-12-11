/* The New puzzle screen: find an article, pick the words, play. */
import { SvelteSet } from "svelte/reactivity";
import { STARTERS } from "../constants";
import { LIB, findSaved, libKey, precacheImgs, saveTopic, touchTopic } from "../library";
import { cfg } from "../puzzle";
import type { Article, Info, TopicRecord } from "../types";
import { norm } from "../util";
import { fetchWikiOnline } from "../wiki";
import { extract, makeInfo, stem } from "../words";
import { build, game, resumeClock } from "./game.svelte";
import { toast, ui } from "./ui.svelte";

export type Pending = { title: string; cand: string[]; allCand: string[]; sel: SvelteSet<string>; info: Info };

export const setup = $state({
  q: "",
  status: "",
  err: false,
  pasteOpen: false,
  paste: "",
  pending: null as Pending | null,
  /** bumps when a word list is ready, so the screen can scroll to it */
  chosen: 0,
  saved: [] as TopicRecord[],
  starters: [] as Article[],
});

const status = (t: string, err = false) => {
  setup.status = t;
  setup.err = err;
};

export function openSetup() {
  refreshSaved();
  setup.pending = null;
  status("");
  setup.q = "";
  ui.setupOpen = true;
}
export function closeSetup() {
  if (!game.placed.length) return;
  ui.setupOpen = false;
  resumeClock();
}
/** first visit: the practice puzzle is behind the screen */
export function welcome() {
  openSetup();
  status("A practice puzzle is ready behind this. Close to play it, or pick a topic.");
}

/** the title part of a pasted Wikipedia link ("https://en.wikipedia.org/wiki/Apollo_11" → "Apollo 11");
 *  anything else comes back as typed. Parsed as a URL so only a real wikipedia.org host counts. */
function articleTitle(q: string): string {
  try {
    const u = new URL(/^https?:\/\//i.test(q) ? q : `https://${q}`);
    const wiki = u.hostname === "wikipedia.org" || u.hostname.endsWith(".wikipedia.org");
    if (wiki && u.pathname.startsWith("/wiki/")) return decodeURIComponent(u.pathname.slice(6)).replace(/_/g, " ");
  } catch {
    /* not a link */
  }
  return q.replace(/_/g, " ");
}

/** Wikipedia, saving what we get; offline, the saved copy or a starter puzzle */
export async function fetchWiki(q: string): Promise<Article> {
  try {
    const a = await fetchWikiOnline(q);
    saveTopic(a).then(refreshSaved);
    return a;
  } catch (e) {
    if ((e as Error).message === "none") throw e;
    const r = await findSaved(articleTitle(q));
    if (r) {
      toast("📴 Using your saved copy");
      return { title: r.title, text: r.text, url: r.url, thumb: r.thumb };
    }
    const st = STARTERS.find(x => libKey(x.title) === libKey(q));
    if (st) return { title: st.title, text: st.text, url: "", thumb: "" };
    throw e;
  }
}

export async function load(q: string) {
  status("Grabbing the article…");
  setup.pending = null;
  try {
    const a = await fetchWiki(q);
    const words = extract(a.text);
    if (words.length < 6) throw new Error("few");
    choose(a.title, words, makeInfo(a, words));
  } catch (e) {
    const m = (e as Error).message;
    status(
      m === "none"
        ? `Couldn't find “${q}” on Wikipedia. Try another spelling.`
        : m === "few"
          ? "That article is too short. Try a bigger topic."
          : "Couldn't reach Wikipedia. Paste the text below instead.",
      true,
    );
    if (m !== "none" && m !== "few") setup.pasteOpen = true;
  }
}
export function search() {
  const q = setup.q.trim();
  if (q) load(q);
  return !!q;
}
export function pickSample(s: string) {
  setup.q = s;
  load(s);
}

export function choose(title: string, cand: string[], info: Info) {
  const L = cfg(game.count),
    n = L.count,
    N = L.n;
  const fit = cand.filter(w => norm(w).length <= N);
  setup.pending = { title, cand: fit, allCand: cand, sel: new SvelteSet(fit.slice(0, n)), info };
  status(`📖 ${title}: found ${fit.length} words.`);
  setup.chosen++;
}
export function usePaste() {
  const t = setup.paste;
  if (t.trim().length < 80) {
    status("Paste a bit more text, at least a paragraph.", true);
    return;
  }
  const w = extract(t);
  choose(setup.q.trim() || "My text", w, makeInfo({ text: t }, w));
}
export function toggleWord(w: string) {
  const s = setup.pending?.sel;
  if (!s) return;
  if (s.has(w)) s.delete(w);
  else s.add(w);
}
/** add your own word; returns true if added */
export function addOwn(v: string) {
  v = v.trim();
  const p = setup.pending;
  if (!p || norm(v).length < 3) return false;
  if (norm(v).length > cfg(game.count).n) {
    status("That word is too long for this grid size.", true);
    return false;
  }
  const nv = norm(v);
  if (
    p.cand.some(w => {
      const k = norm(w);
      return k === nv || stem(k) === stem(nv);
    })
  ) {
    status("That word is already in the list.", true);
    return false;
  }
  p.cand.unshift(v);
  p.sel.add(v);
  return true;
}
export function startPlay() {
  const p = setup.pending;
  if (!p) return;
  game.info = p.info;
  game.title = p.title;
  game.cand = p.cand;
  game.sel = [...p.sel];
  ui.setupOpen = false;
  build();
  if (game.title) touchTopic(game.title);
}

/* slider with sticky checkpoints is in the component; changing the count re-picks the words */
let reTimer: ReturnType<typeof setTimeout> | undefined;
export function countChanged() {
  clearTimeout(reTimer);
  const p = setup.pending;
  if (p) reTimer = setTimeout(() => choose(p.title, p.allCand || p.cand, p.info), 120);
}

/* saved topics + starters */
export async function refreshSaved() {
  const all = (await LIB.all()).sort((x, y) => Number(y.pinned) - Number(x.pinned) || y.lastPlayed - x.lastPlayed);
  setup.saved = all.slice(0, 16);
  setup.starters = !ui.online ? STARTERS.filter(st => !all.some(r => r.key === libKey(st.title))) : [];
}
export async function togglePin(key: string) {
  const r = await LIB.get(key);
  if (!r) return;
  r.pinned = !r.pinned;
  await LIB.put(r);
  if (r.pinned) {
    precacheImgs([r.thumb, ...Object.values(r.pics || {})]);
    toast(`⭐ ${r.title} is kept offline`);
  }
  refreshSaved();
}
export async function playSaved(key: string) {
  const r = await LIB.get(key);
  if (!r) return;
  setup.q = r.title;
  const words = extract(r.text);
  choose(r.title, words, makeInfo(r, words));
}
export function playStarter(a: Article) {
  const words = extract(a.text);
  setup.q = a.title;
  choose(a.title, words, makeInfo({ text: a.text }, words));
}
