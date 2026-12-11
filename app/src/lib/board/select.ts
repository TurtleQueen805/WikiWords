/* Selecting letters on the board, and what counts as open canvas (where a drag moves the map instead). */
import { foundBySelection, game } from "../state/game.svelte";
import { mpColor, mpMiss } from "../state/rooms.svelte";
import { modalOpen, ui } from "../state/ui.svelte";
import { E } from "./core";

/** the cell under the pointer, or null off the grid */
export function cellFromEvent(e: { clientX: number; clientY: number }) {
  const c = Math.floor((e.clientX - E.B.x) / E.B.cell),
    r = Math.floor((e.clientY - E.B.y) / E.B.cell);
  if (c < 0 || r < 0 || c >= game.N || r >= game.N) return null;
  return r * game.N + c;
}
export function pathTo(s: number, e: { clientX: number; clientY: number }) {
  const N = game.N,
    r1 = (s / N) | 0,
    c1 = s % N,
    cs = E.B.cell;
  const x = (e.clientX - E.B.x) / cs - 0.5 - c1,
    y = (e.clientY - E.B.y) / cs - 0.5 - r1;
  const ang = Math.round(Math.atan2(y, x) / (Math.PI / 4));
  const dr = Math.round(Math.sin((ang * Math.PI) / 4)),
    dc = Math.round(Math.cos((ang * Math.PI) / 4));
  const len = Math.round(
    dr && dc
      ? Math.min(Math.abs(x), Math.abs(y)) * 0.5 + Math.max(Math.abs(x), Math.abs(y)) * 0.5
      : Math.max(Math.abs(x), Math.abs(y)),
  );
  const out = [s];
  for (let i = 1; i <= len; i++) {
    const rr = r1 + dr * i,
      cc = c1 + dc * i;
    if (rr < 0 || cc < 0 || rr >= N || cc >= N) break;
    out.push(rr * N + cc);
  }
  return out;
}
export function tryMatch() {
  const line = E.line;
  if (line.length < 2) return false;
  const s = line.join(","),
    rs = [...line].reverse().join(",");
  for (const p of game.placed) {
    if (game.found.includes(p.w)) continue;
    const k = p.cells.join(",");
    if (k === s || k === rs) {
      foundBySelection(p, mpColor());
      return true;
    }
  }
  mpMiss();
  return false;
}
export function finish() {
  const hit = tryMatch();
  E.anchor = null;
  if (!hit) {
    const l = E.line;
    setTimeout(() => {
      if (E.line === l) {
        E.line = [];
        E.dirty = true;
      }
    }, 180);
  } else E.line = [];
  E.dirty = true;
}

/* ---------- what counts as open canvas ---------- */
// the page itself and the empty layout boxes around the grid (marked data-surface), not panels, buttons or text
export const isSurface = (t: EventTarget | null) =>
  t === document.documentElement || t === document.body || (t instanceof Element && t.hasAttribute("data-surface"));
export const blocked = () => modalOpen() || (ui.learnOpen && ui.drawer);
export const onSurface = (e: Event) => isSurface(e.target) && !blocked();
