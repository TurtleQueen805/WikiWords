/* Drawing the board: dot-matrix background, LED cells, found words, the selection and the letters.
   A frame is only drawn when something moves or changes (E.dirty). */
import { game, play } from "../state/game.svelte";
import { specialWords } from "../state/pictures.svelte";
import { prefs } from "../state/prefs.svelte";
import { pc, theme, type BoardColors } from "../state/theme.svelte";
import { E, cellXY } from "./core";
import { FOUND_ALPHA, foundInk, shade, type Ink } from "./ink";
import { drawParticles, paintBg, dotLayer } from "./layers";

const ctx = () => E.ctx!;

function glyph(ch: string, x: number, y: number, size: number, stroke: string | null | undefined) {
  const c = ctx(), face = c.fillStyle as string;
  if (prefs.letters3d) {
    const d = Math.max(1.5, size * 0.055), n = Math.max(3, Math.round(d)); c.save(); c.shadowColor = "transparent"; c.fillStyle = stroke || shade(face);
    for (let i = n; i >= 1; i--) { const o = (d * i) / n; c.fillText(ch, x + o * 0.55, y + o); }
    c.restore();
  }
  if (stroke) { c.save(); c.lineJoin = "round"; c.lineWidth = Math.max(1.5, size * 0.07); c.strokeStyle = stroke; c.strokeText(ch, x, y); c.restore(); }
  c.fillText(ch, x, y);
}
export function capsule(a: number, b: number, w: number, style: string | CanvasGradient, dash?: number[]) {
  const c = ctx(), [x1, y1] = cellXY(a), [x2, y2] = cellXY(b); c.save(); c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = style;
  if (dash) { c.setLineDash(dash); c.lineWidth = 2.5; }
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
}
function tiles(cells: number[], color: string, inset: number) {
  const c = ctx(), s = E.B.cell; c.fillStyle = color;
  for (const i of cells) { const [x, y] = cellXY(i), h = s * (0.5 - inset); c.beginPath(); if (c.roundRect) c.roundRect(x - h, y - h, h * 2, h * 2, s * 0.12); else c.rect(x - h, y - h, h * 2, h * 2); c.fill(); }
}

/** answers, found words and the current selection, under the letters */
function drawWords(t: BoardColors, now: number, special: Set<string>) {
  const c = ctx(), s = E.B.cell, line = E.line, effect = prefs.effect;
  if (game.shown) for (const p of game.placed) if (!game.found.includes(p.w)) capsule(p.cells[0], p.cells.at(-1)!, s * 0.78, t.hint, [6, 5]);
  for (const p of game.placed) {
    if (!game.found.includes(p.w)) continue; const col = pc(p);
    if (effect === "pixel") tiles(p.cells, col + "d0", 0.06);
    else if (effect === "neon") { c.save(); c.shadowColor = col; c.shadowBlur = s * 0.4; capsule(p.cells[0], p.cells.at(-1)!, s * 0.8, col + "70"); c.restore(); }
    else capsule(p.cells[0], p.cells.at(-1)!, s * 0.8, col + "c8");
    if (special.has(p.w)) {
      const [x1, y1] = cellXY(p.cells[0]), [x2, y2] = cellXY(p.cells.at(-1)!); const gr = c.createLinearGradient(x1, y1, x2 + 0.01, y2 + 0.01), o = (now / 900) % 1;
      for (let k = 0; k <= 6; k++) { const f = (k / 6 + o) % 1; gr.addColorStop(k / 6, `hsla(${f * 360},95%,65%,.85)`); }
      c.save(); c.globalCompositeOperation = "source-over"; capsule(p.cells[0], p.cells.at(-1)!, s * 0.8, gr); c.restore(); E.specialBusy = true;
    }
  }
  if (!line.length) return;
  const a = line[0], b = line.at(-1)!;
  if (effect === "pixel") tiles(line, t.sel, 0.04);
  else if (effect === "neon") {
    c.save(); c.shadowColor = "rgba(61,224,255,.35)"; c.shadowBlur = s * 0.5; capsule(a, b, s * 0.8, "rgba(61,224,255,.35)"); c.restore();
    c.save(); c.lineCap = "round"; c.lineWidth = 3; c.strokeStyle = "#3de0ff"; c.shadowColor = "#3de0ff"; c.shadowBlur = 14;
    const [x1, y1] = cellXY(a), [x2, y2] = cellXY(b); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  } else if (effect === "confetti") {
    capsule(a, b, s * 0.8, t.sel.replace(/[\d.]+\)$/, ".22)")); const [x2, y2] = cellXY(b); c.save(); c.fillStyle = "#ffd23f";
    for (let i = 0; i < 5; i++) { const an = now / 300 + i * 1.26, r = s * 0.48; c.globalAlpha = 0.9; c.beginPath(); c.arc(x2 + Math.cos(an) * r, y2 + Math.sin(an) * r, 2.6, 0, 7); c.fill(); }
    c.restore(); E.dirty = true;
  } else if (effect === "wave") capsule(a, b, s * 0.8, t.sel.replace(/[\d.]+\)$/, ".25)"));
  else capsule(a, b, s * 0.8, t.sel);
}

function drawLetters(t: BoardColors, now: number, special: Set<string>) {
  const c = ctx(), s = E.B.cell, effect = prefs.effect, selSet = new Set(E.line);
  const foundCells = new Map<number, Ink>(), fa = FOUND_ALPHA[effect] || 0.78, spInk = { fill: "#ffffff", stroke: "#2a1260" };
  for (const p of game.placed) if (game.found.includes(p.w)) { const ink = special.has(p.w) ? spInk : foundInk(pc(p), fa, t); p.cells.forEach(x => foundCells.set(x, ink)); }
  c.textAlign = "center"; c.textBaseline = "middle";
  for (const e of E.ents) {
    if (now < e.delay) continue;
    const fi = foundCells.get(e.i); let sc = e.s, dy = 0, col = fi ? fi.fill : t.ink, stroke: string | null = fi ? fi.stroke : null;
    const hp = (now - e.hopT) / 550; if (hp >= 0 && hp < 1) { const h = Math.sin(hp * Math.PI); dy = -h * s * e.hopAmp; sc *= 1 + h * 0.3; }
    const hn = (now - e.hintT) / 2600; if (hn >= 0 && hn < 1) { const h = Math.abs(Math.sin(hn * Math.PI * 3)); sc *= 1 + h * 0.55; col = t.hint; stroke = null; }
    let rot = 0, sx = 1, glow = 0;
    const sp = (now - (e.spinT ?? -1e9)) / 650; if (sp >= 0 && sp < 1) { rot = (1 - Math.pow(1 - sp, 3)) * Math.PI * 2; sc *= 1 + Math.sin(sp * Math.PI) * 0.25; }
    const fl = (now - (e.flipT ?? -1e9)) / 650; if (fl >= 0 && fl < 1) sx = Math.cos(fl * Math.PI * 2);
    const fh = (now - (e.flashT ?? -1e9)) / 800; if (fh >= 0 && fh < 1) { glow = 1 - fh; sc *= 1 + (1 - fh) * 0.5; }
    if ((e.lift || 0) > 0) { dy -= e.lift! * s * 0.18; sc *= 1 + e.lift! * 0.28; }
    if (effect === "neon" && selSet.has(e.i)) glow = Math.max(glow, 0.7);
    // pause: letters shrink into dots
    if (E.pauseAmt > 0.01) { c.globalAlpha = E.pauseAmt; c.fillStyle = t.ink; c.beginPath(); c.arc(e.x, e.y, s * 0.09, 0, 7); c.fill(); }
    c.globalAlpha = 1 - E.pauseAmt; if (c.globalAlpha < 0.02) continue;
    c.fillStyle = col; c.font = `800 ${s * 0.52 * sc * (1 - E.pauseAmt * 0.7)}px Rubik,system-ui,sans-serif`;
    if (rot || sx !== 1 || glow) {
      c.save(); c.translate(e.x, e.y + dy + s * 0.03); c.rotate(rot); c.scale(sx || 0.01, 1);
      if (glow) { c.shadowColor = effect === "neon" ? "#3de0ff" : col; c.shadowBlur = s * 0.6 * glow; if (fh >= 0 && fh < 1) c.fillStyle = "#fff"; }
      glyph(e.ch, 0, 0, s * sc, stroke); c.restore();
    } else glyph(e.ch, e.x, e.y + dy + s * 0.03, s * sc, stroke);
  }
  c.globalAlpha = 1;
}

/** move letters toward their cells; returns true while anything is still moving */
function step(now: number, dt: number) {
  let busy = E.ripples.length > 0 || E.specialBusy; E.specialBusy = false;
  const selSet = new Set(E.line), k = 1 - Math.exp(-dt * 9), wave = prefs.effect === "wave";
  for (const e of E.ents) {
    const [tx, ty] = cellXY(e.i); if (now < e.delay) { busy = true; continue; }
    if (Math.abs(e.x - tx) > 0.3 || Math.abs(e.y - ty) > 0.3) { e.x += (tx - e.x) * k; e.y += (ty - e.y) * k; busy = true; } else { e.x = tx; e.y = ty; }
    const st = e.i === E.hover && !play.paused ? 1.18 : 1; if (Math.abs(e.s - st) > 0.005) { e.s += (st - e.s) * (1 - Math.exp(-dt * 16)); busy = true; }
    if ((now - e.hopT < 600 && now >= e.hopT - 1000) || now - e.hintT < 2600) busy = true;
    const lt = wave && selSet.has(e.i) ? 1 : 0, l0 = e.lift || 0;
    if (Math.abs(l0 - lt) > 0.01) { e.lift = l0 + (lt - l0) * (1 - Math.exp(-dt * 18)); busy = true; } else e.lift = lt;
    if (now - (e.spinT ?? -1e9) < 700 || now - (e.flashT ?? -1e9) < 800 || now - (e.flipT ?? -1e9) < 700) busy = true;
  }
  return busy || E.parts.length > 0;
}

let lastT = 0;
export function frame(now: number) {
  requestAnimationFrame(frame);
  if (!E.ctx || !E.cv) return;
  const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
  const pTarget = play.paused ? 1 : 0;
  if (Math.abs(E.pauseAmt - pTarget) > 0.001) { E.pauseAmt += (pTarget - E.pauseAmt) * (1 - Math.exp(-dt * 10)); E.dirty = true; } else E.pauseAmt = pTarget;
  const t = theme.board;
  if (t !== E.lastColors) { E.lastColors = t; E.bgCache = null; E.dotPat = null; E.dirty = true; }
  const busy = step(now, dt);
  if (!busy && !E.dirty) return; E.dirty = false;
  const c = E.ctx; if (!E.bgCache) E.bgCache = paintBg(t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(E.bgCache, 0, 0); c.setTransform(E.DPR, 0, 0, E.DPR, 0, 0);
  dotLayer(t, now);
  if (!game.N || !E.ents.length) return;
  // LED dots under every cell
  c.fillStyle = t.led; for (let i = 0; i < game.N * game.N; i++) { const [x, y] = cellXY(i); c.beginPath(); c.arc(x, y, E.B.cell * 0.42, 0, 7); c.fill(); }
  const special = specialWords();
  c.globalAlpha = 1 - E.pauseAmt; drawWords(t, now, special); c.globalAlpha = 1;
  drawLetters(t, now, special);
  drawParticles(now);
}
