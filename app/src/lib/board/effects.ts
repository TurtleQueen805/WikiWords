/* Letters flying in, and the effect styles for finding words (picked in the Effects menu). */
import { COLORS } from "../constants";
import { game } from "../state/game.svelte";
import { prefs } from "../state/prefs.svelte";
import { pc, theme } from "../state/theme.svelte";
import type { Placed } from "../types";
import { reduceMotion } from "../util";
import { E, cellXY } from "./core";
import { layoutBoard, loadZoom } from "./view";

/** New letters for the grid. swirl: fly from where the old letters are (shuffle) instead of from offscreen. */
export function spawnLetters(swirl = false) {
  const old = E.ents;
  const now = performance.now(),
    reduce = reduceMotion();
  loadZoom();
  layoutBoard();
  const N = game.N;
  E.ents = game.grid.flat().map((ch, i) => {
    const [tx, ty] = cellXY(i);
    let x: number, y: number;
    if (swirl && old.length) {
      const o = old[(Math.random() * old.length) | 0];
      x = o.x;
      y = o.y;
    } else {
      const a = Math.random() * Math.PI * 2,
        d = Math.max(E.W, E.H) * 0.6;
      x = E.W / 2 + Math.cos(a) * d;
      y = E.H / 2 + Math.sin(a) * d;
    }
    if (reduce) {
      x = tx;
      y = ty;
    }
    const delay =
      now + (reduce ? 0 : swirl ? Math.random() * 250 : ((i % N) + ((i / N) | 0)) * 18 + Math.random() * 120);
    return { i, ch, x, y, s: 1, delay, hopT: -1e9, hintT: -1e9, hopAmp: 0.35 };
  });
  E.dirty = true;
}

export function burst(x: number, y: number, color: string, n: number, kind: string) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (kind === "pixel" ? 120 : 220) + Math.random() * 260;
    E.parts.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - (kind === "confetti" ? 220 : 0),
      t0: performance.now(),
      life: kind === "pixel" ? 700 : 1100 + Math.random() * 500,
      color: kind === "confetti" ? COLORS[(Math.random() * COLORS.length) | 0] : color,
      size: kind === "pixel" ? E.B.cell * 0.16 : 4 + Math.random() * 5,
      kind,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 14,
    });
  }
}

export const fx = {
  found(p: Placed) {
    const now = performance.now(),
      col = pc(p),
      m = cellXY(p.cells[p.cells.length >> 1]),
      effect = prefs.effect;
    E.dirty = true;
    if (reduceMotion()) return;
    p.cells.forEach((c, k) => {
      const e = E.ents[c];
      if (!e) return;
      if (effect === "bubble") {
        e.hopT = now + k * 55;
        e.hopAmp = 0.35;
      } else if (effect === "neon") e.flashT = now + k * 40;
      else if (effect === "pixel") {
        e.spinT = now + k * 45;
        const [x, y] = cellXY(c);
        setTimeout(() => burst(x, y, col, 7, "pixel"), k * 45);
      } else if (effect === "confetti") {
        e.hopT = now + k * 30;
        e.hopAmp = 0.2;
        const [x, y] = cellXY(c);
        setTimeout(() => burst(x, y, col, 9, "confetti"), k * 30);
      } else if (effect === "wave") {
        e.flipT = now + k * 70;
        e.hopT = now + k * 70;
        e.hopAmp = 0.25;
      }
    });
    if (effect === "bubble" || effect === "wave") E.ripples.push({ x: m[0], y: m[1], t: now, color: col });
    if (effect === "neon") E.ripples.push({ x: m[0], y: m[1], t: now, color: col, glow: true });
  },
  hint(c: number) {
    const e = E.ents[c];
    if (!e) return;
    e.hintT = performance.now();
    E.dirty = true;
    if (!reduceMotion()) {
      const [x, y] = cellXY(c);
      E.ripples.push({ x, y, t: performance.now(), color: theme.board.hint });
    }
  },
  win() {
    if (reduceMotion()) return;
    const now = performance.now(),
      N = game.N,
      c = (N - 1) / 2;
    for (const e of E.ents) {
      const r = (e.i / N) | 0,
        q = e.i % N;
      e.hopT = now + Math.hypot(r - c, q - c) * 70;
      e.hopAmp = 0.6;
    }
    E.ripples.push({ x: E.V.x + E.V.size / 2, y: E.V.y + E.V.size / 2, t: now, color: "#ffd23f" });
    E.dirty = true;
  },
  /** the Effects menu changed: replay on your last word as a preview */
  preview() {
    E.dirty = true;
    const last = game.placed.find(p => p.w === game.found.at(-1));
    if (last) {
      fx.found(last);
      return;
    }
    const m = [E.V.x + E.V.size / 2, E.V.y + E.V.size / 2],
      effect = prefs.effect;
    if (effect === "pixel" || effect === "confetti") burst(m[0], m[1], "#ff4fa3", 18, effect);
    else E.ripples.push({ x: m[0], y: m[1], t: performance.now(), color: "#ff4fa3", glow: effect === "neon" });
  },
};
