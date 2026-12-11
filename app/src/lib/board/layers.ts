/* Background layers: the glow gradient, the dot matrix (which moves with the board), the pointer torch,
   selection pulse, ripples from found words, and particles. */
import { play } from "../state/game.svelte";
import type { BoardColors } from "../state/theme.svelte";
import { E, cellXY } from "./core";

const SP = 24; // page dot spacing

export function paintBg(t: BoardColors) {
  const c = document.createElement("canvas");
  c.width = E.cv!.width;
  c.height = E.cv!.height;
  const x = c.getContext("2d")!;
  x.scale(E.DPR, E.DPR);
  const { W, H } = E;
  x.fillStyle = t.base;
  x.fillRect(0, 0, W, H);
  const rg = (cx: number, cy: number, r: number, col: string) => {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + "00");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  };
  rg(W * 0.15, H * 0.1, Math.max(W, H) * 0.5, t.g1);
  if (t.g2) rg(W * 0.9, H * 0.9, Math.max(W, H) * 0.45, t.g2);
  E.dotPat = null; // dots are drawn per frame, pinned to the board (see dotLayer)
  return c;
}

type Each = (x0: number, x1: number, y0: number, y1: number, fn: (x: number, y: number) => void) => void;

export function dotLayer(t: BoardColors, now: number) {
  const ctx = E.ctx!,
    { B, Z, DPR } = E,
    ds = SP * Z;
  if (!E.dotPat) {
    const c = document.createElement("canvas"),
      n = Math.round(SP * DPR);
    c.width = c.height = n;
    const x = c.getContext("2d")!;
    x.fillStyle = t.dot;
    x.beginPath();
    x.arc(n / 2, n / 2, 1.3 * DPR, 0, 7);
    x.fill();
    E.dotPat = ctx.createPattern(c, "repeat");
  }
  // the dot matrix moves and scales with the board, so panning feels like sliding one big canvas
  E.dotPat!.setTransform(new DOMMatrix([Z / DPR, 0, 0, Z / DPR, B.x, B.y]));
  ctx.fillStyle = E.dotPat!;
  ctx.fillRect(0, 0, E.W, E.H);
  const each: Each = (x0, x1, y0, y1, fn) => {
    const kx = Math.ceil((x0 - B.x - ds / 2) / ds),
      ky = Math.ceil((y0 - B.y - ds / 2) / ds);
    for (let yy = B.y + ds / 2 + ky * ds; yy <= y1; yy += ds)
      for (let xx = B.x + ds / 2 + kx * ds; xx <= x1; xx += ds) fn(xx, yy);
  };
  const rad = 1.3 * Math.min(1.6, Math.max(0.7, Z)),
    solid = t.sel.replace(/,\s*[\d.]+\)$/, ",1)");
  // pointer: nearby dots light up like a torch on the matrix
  const p = E.ptrXY;
  if (p && !play.paused) {
    const R = Math.max(90, ds * 4);
    ctx.fillStyle = solid;
    each(p[0] - R, p[0] + R, p[1] - R, p[1] + R, (x, y) => {
      const d = Math.hypot(x - p[0], y - p[1]);
      if (d < R) {
        const a = Math.pow(1 - d / R, 2);
        ctx.globalAlpha = a * 0.55;
        ctx.beginPath();
        ctx.arc(x, y, rad * (1 + a * 1.2), 0, 7);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }
  // selecting: dots along the drag line pulse in the selection colour
  const line = E.line;
  if (line.length > 1) {
    const [x1, y1] = cellXY(line[0]),
      [x2, y2] = cellXY(line.at(-1)!),
      L = Math.hypot(x2 - x1, y2 - y1) || 1,
      w = B.cell * 0.9,
      pulse = 0.6 + 0.4 * Math.sin(now / 140);
    ctx.fillStyle = solid;
    each(Math.min(x1, x2) - w, Math.max(x1, x2) + w, Math.min(y1, y2) - w, Math.max(y1, y2) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (L * L))),
        d = Math.hypot(x - (x1 + u * (x2 - x1)), y - (y1 + u * (y2 - y1)));
      if (d < w) {
        const a = (1 - d / w) * pulse;
        ctx.globalAlpha = a * 0.8;
        ctx.beginPath();
        ctx.arc(x, y, rad * (1 + a * 1.4), 0, 7);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }
  // ripples: page dots light up in a ring spreading from a found word
  E.ripples = E.ripples.filter(r => now - r.t < 1400);
  for (const r of E.ripples) {
    const R = ((now - r.t) / 1000) * 900,
      fade = 1 - (now - r.t) / 1400;
    ctx.fillStyle = r.color;
    each(
      Math.max(0, r.x - R - 40),
      Math.min(E.W, r.x + R + 40),
      Math.max(0, r.y - R - 40),
      Math.min(E.H, r.y + R + 40),
      (xx, yy) => {
        const d = Math.abs(Math.hypot(xx - r.x, yy - r.y) - R);
        if (d < 36) {
          const a = (1 - d / 36) * fade;
          ctx.globalAlpha = a;
          ctx.beginPath();
          ctx.arc(xx, yy, (1.3 + a * 2.6) * (r.glow ? 1.5 : 1), 0, 7);
          ctx.fill();
        }
      },
    );
  }
  ctx.globalAlpha = 1;
}

/** pixel squares and confetti */
export function drawParticles(now: number) {
  if (!E.parts.length) return;
  const ctx = E.ctx!;
  E.parts = E.parts.filter(q => now - q.t0 < q.life);
  for (const q of E.parts) {
    const age = (now - q.t0) / 1000,
      lf = (now - q.t0) / q.life;
    const drag = q.kind === "pixel" ? Math.exp(-age * 4) : 1,
      gx = q.kind === "confetti" ? 700 : 0;
    const x = q.x + q.vx * (q.kind === "pixel" ? (1 - drag) / 4 : age),
      y = q.y + (q.kind === "pixel" ? (q.vy * (1 - drag)) / 4 : q.vy * age + 0.5 * gx * age * age);
    ctx.globalAlpha = 1 - lf;
    ctx.fillStyle = q.color;
    if (q.kind === "pixel") ctx.fillRect(x - q.size / 2, y - q.size / 2, q.size, q.size);
    else {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(q.rot + q.vr * age);
      ctx.fillRect(-q.size / 2, -q.size / 3, q.size, q.size * 0.66);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
