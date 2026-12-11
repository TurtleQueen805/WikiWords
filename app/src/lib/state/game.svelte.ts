/* The puzzle being played: grid, words, found words, timer, hints, pause, win.
   `game` is saved to localStorage as "wikiwords1" in the same shape as the single-file app. */
import { COLORS, FALLBACK } from "../constants";
import { cfg, generate, newSeed } from "../puzzle";
import type { Info, Placed, SavedGame } from "../types";
import { norm, reduceMotion, store } from "../util";
import { extract, makeInfo } from "../words";
import { fx, layoutBoard, setDirty, spawnLetters } from "../board/engine";
import { checkPictures, isSpecial } from "./pictures.svelte";
import { showCard, setAfterCard } from "./cards.svelte";
import { mpLocalFindHook, mpPuzzle, mpWinNote, room } from "./rooms.svelte";
import { ico, praise, theme } from "./theme.svelte";
import { toast, ui } from "./ui.svelte";
import { turkOnWin, turkGame } from "./turk.svelte";
import { confetti } from "./confetti.svelte";

export const game = $state<SavedGame & { noTheme: boolean; seed: number }>({
  info: null, title: "", count: 12, cand: [], sel: [], N: 13, grid: [], placed: [], found: [],
  elapsed: 0, hints: 0, shown: false, done: false, noTheme: false, seed: 0,
});

/** play state that isn't saved */
export const play = $state({
  paused: false,
  /** the "Paused" cover over the board (hidden while a holo card pauses the game) */
  cover: false,
  /** the word whose fact was just unlocked (animates in the facts list) */
  fresh: null as string | null,
});

export const win = $state({
  title: ["You found them ", "all!"] as [string, string],
  sub: "",
  icon: "🏆",
});

/* ---------- timer ---------- */
let tStart = 0, timer: ReturnType<typeof setInterval> | undefined, autoPaused = false;
export function tick() {
  if (!game.done && !play.paused && document.visibilityState === "visible" && !ui.setupOpen) game.elapsed = (Date.now() - tStart) / 1000;
  else tStart = Date.now() - game.elapsed * 1000;
}
export function startTimer() { clearInterval(timer); tStart = Date.now() - game.elapsed * 1000; tick(); if (!game.done) timer = setInterval(tick, 500); }
/** don't count time spent away (setup screen closed, tab shown again) */
export function resumeClock() { tStart = Date.now() - game.elapsed * 1000; }

/* ---------- save / restore ---------- */
export function save() { store.set("wikiwords1", JSON.stringify($state.snapshot(game))); }

export function restore(): boolean {
  const st = store.json<SavedGame | null>("wikiwords1", null);
  if (!(st && st.placed && st.placed.length && st.grid && st.grid.length === st.N)) return false;
  if (!st.count) st.count = ({ 1: 8, 2: 12, 3: 16 } as Record<number, number>)[st.level || 0] || 12;
  delete st.level;
  Object.assign(game, st); render(); startTimer();
  return true;
}
/** First visit: a practice puzzle (Apollo 11) waits behind the New puzzle screen. */
export function practicePuzzle() {
  game.title = FALLBACK.title; const fw = extract(FALLBACK.text);
  game.info = makeInfo({ text: FALLBACK.text, url: "https://en.wikipedia.org/wiki/Apollo_11" }, fw);
  game.sel = fw.filter(w => norm(w).length <= cfg(game.count).n).slice(0, game.count); build();
}

/* ---------- build ---------- */
let swirlNext = false;
/** the next build flies letters from where they are (shuffle, new round) instead of from offscreen */
export const swirl = () => { swirlNext = true; };

/** keep=true is a shuffle (found words stay found). Pass a seed to rebuild an exact grid. */
export function build(keep = false, seed?: number) {
  if (play.paused) setPause(false);
  game.seed = seed == null ? newSeed() : seed >>> 0;
  const g = generate(game.sel, game.count, game.seed);
  game.N = g.N;
  if (keep) {
    const was = new Set(game.found);
    Object.assign(game, { grid: g.grid, placed: g.placed, found: g.placed.map(p => p.w).filter(w => was.has(w)) });
  } else {
    Object.assign(game, { grid: g.grid, placed: g.placed, found: [], elapsed: 0, hints: 0, shown: false, done: false, noTheme: false });
    turkGame.shown = false;
  }
  render(); startTimer(); save(); mpPuzzle(keep);
}

/** redraw the board for the current puzzle (new letters, pictures for special words) */
export function render() {
  play.fresh = null;
  spawnLetters(swirlNext); swirlNext = false;
  setTimeout(checkPictures, 0);
  setDirty();
}

/* ---------- finding words ---------- */
type FoundEvent = { word: string; show: string; color: string; by: string | null };
const foundListeners: ((e: FoundEvent) => void)[] = [];
export const onFound = (cb: (e: FoundEvent) => void) => foundListeners.push(cb);

/** Marks a placed word as found, with effects, fact unlock and win check. Returns true if newly found.
    opts.color overrides the highlight colour, opts.by (a name) changes the toast, opts.quiet skips it. */
export function markFound(word: string, opts: { color?: string; by?: string; quiet?: boolean } = {}) {
  const w = norm(word); const p = game.placed.find(x => x.w === w);
  if (!p || game.found.includes(w) || game.done) return false;
  if (opts.color) p.color = opts.color;
  game.found.push(w); play.fresh = w; fx.found(p);
  const fact = game.info && game.info.facts[w] ? " · fact unlocked 📖" : "";
  if (!opts.quiet) toast(opts.by ? `${opts.by} found ${p.show}!${fact}` : praise(p.show) + fact);
  save();
  for (const cb of foundListeners) try { cb({ word: w, show: p.show, color: p.color, by: opts.by || null }); } catch { /* listener */ }
  const card = !opts.by && isSpecial(w);
  if (card) setTimeout(() => showCard(p), reduceMotion() ? 0 : 450);
  if (game.found.length === game.placed.length) { if (card) setAfterCard(doWin); else setTimeout(doWin, 500); }
  return true;
}

/** a selection on the board matched a word */
export function foundBySelection(p: Placed, color?: string) {
  if (markFound(p.w, { color })) mpLocalFindHook(p);
}

/* ---------- actions ---------- */
export function hint() {
  const left = game.placed.filter(p => !game.found.includes(p.w)); if (!left.length) return;
  const p = left[(Math.random() * left.length) | 0]; fx.hint(p.cells[0]);
  game.hints++; toast(`Look for ${p.show} starting here ${ico("hint", "👀")}`); save();
}
export function shuffle() {
  if (game.done) return; swirl(); build(true); toast("Shuffled! Your found words are still found ⭐");
}
export function toggleAnswers() { game.shown = !game.shown; setDirty(); save(); }
export function toggleTheme() {
  game.noTheme = !game.noTheme; save(); setDirty();
  const t = theme.found;
  toast(game.noTheme ? "Theme off for this puzzle" : t ? "Theme on: " + t.name + " " + t.icon : "");
}

/** pause: auto-pauses while the facts drawer is open on smaller screens */
export function setPause(on: boolean) {
  if (game.done && on) return;
  tick(); play.paused = on; tStart = Date.now() - game.elapsed * 1000; setDirty(); play.cover = on;
  if (!on) autoPaused = false;
}
export function openFacts() { ui.learnOpen = true; if (!play.paused && !game.done) { setPause(true); autoPaused = true; } }
export function closeFacts() { ui.learnOpen = false; if (autoPaused) setPause(false); }

/* ---------- win ---------- */
function doWin() {
  game.done = true; clearInterval(timer); tick(); save();
  const mp = room.mp;
  win.title = mp && mp.mode !== "race" && mp.players.length > 1 ? ["Your team found them ", "all!"] : ["You found them ", "all!"];
  win.sub = `${game.placed.length} words from “${game.title}”${game.hints ? ` · ${game.hints} hint${game.hints > 1 ? "s" : ""}` : ""}${game.shown ? " · answers peeked 👀" : ""}`;
  win.sub += mpWinNote();
  win.icon = ico("win", "🏆");
  const n = theme.active && theme.active.notifications; if (n && n.win) toast(n.win);
  turkOnWin(); ui.winOpen = true; confetti(); fx.win();
}

/** back to solo after a room: put back the puzzle's own word colours */
export function resetColors() { game.placed.forEach((p, i) => (p.color = COLORS[i % COLORS.length])); }

/** Take a puzzle that came from a room host. */
export function loadShared(s: { title: string; info: Info; grid: string[][]; N: number; count: number; placed: Placed[]; found: { w: string; color?: string }[] }, okColor: (c?: string) => boolean) {
  if (play.paused) setPause(false); turkGame.shown = false;
  Object.assign(game, { title: s.title, info: s.info, grid: s.grid, N: s.N, count: s.count, placed: s.placed, cand: [], sel: s.placed.map(x => x.show), found: [], elapsed: 0, hints: 0, shown: false, done: false, noTheme: false });
  for (const f of s.found) { const q = game.placed.find(x => x.w === f.w); if (q && !game.found.includes(q.w)) { game.found.push(q.w); if (okColor(f.color)) q.color = f.color!; } }
  ui.setupOpen = false; ui.winOpen = false; swirl(); render(); startTimer(); save();
}

export function initGame() {
  document.addEventListener("visibilitychange", () => { resumeClock(); save(); });
  addEventListener("resize", () => layoutBoard());
}
