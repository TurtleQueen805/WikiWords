/* Pointer, wheel and keyboard input for the board map.
   One finger (or the mouse) on a letter selects; on open canvas it drags the map. Two fingers pinch and pan.
   Scroll or trackpad pinch zooms toward the pointer; double-click or double-tap open canvas zooms in.
   Arrow keys pan, + and - zoom, 0 fits, hold space and drag to pan. */
import { foundBySelection, game, play } from "../state/game.svelte";
import { mpColor, mpMiss } from "../state/rooms.svelte";
import { modalOpen, ui } from "../state/ui.svelte";
import { E } from "./core";
import { layoutBoard, panBy, setView, stopAnim, zMax, ZMIN, zoomAt, zoomFit, zoomIn, zoomOut, zoomTip, zoomTo } from "./view";

/* ---------- selecting ---------- */
function cellFromEvent(e: { clientX: number; clientY: number }) {
  const c = Math.floor((e.clientX - E.B.x) / E.B.cell), r = Math.floor((e.clientY - E.B.y) / E.B.cell);
  if (c < 0 || r < 0 || c >= game.N || r >= game.N) return null; return r * game.N + c;
}
function pathTo(s: number, e: { clientX: number; clientY: number }) {
  const N = game.N, r1 = (s / N) | 0, c1 = s % N, cs = E.B.cell;
  const x = (e.clientX - E.B.x) / cs - 0.5 - c1, y = (e.clientY - E.B.y) / cs - 0.5 - r1;
  const ang = Math.round(Math.atan2(y, x) / (Math.PI / 4)); const dr = Math.round(Math.sin((ang * Math.PI) / 4)), dc = Math.round(Math.cos((ang * Math.PI) / 4));
  const len = Math.round(dr && dc ? Math.min(Math.abs(x), Math.abs(y)) * 0.5 + Math.max(Math.abs(x), Math.abs(y)) * 0.5 : Math.max(Math.abs(x), Math.abs(y)));
  const out = [s]; for (let i = 1; i <= len; i++) { const rr = r1 + dr * i, cc = c1 + dc * i; if (rr < 0 || cc < 0 || rr >= N || cc >= N) break; out.push(rr * N + cc); }
  return out;
}
function tryMatch() {
  const line = E.line; if (line.length < 2) return false; const s = line.join(","), rs = [...line].reverse().join(",");
  for (const p of game.placed) {
    if (game.found.includes(p.w)) continue; const k = p.cells.join(",");
    if (k === s || k === rs) { foundBySelection(p, mpColor()); return true; }
  }
  mpMiss(); return false;
}
function finish() {
  const hit = tryMatch(); E.anchor = null;
  if (!hit) { const l = E.line; setTimeout(() => { if (E.line === l) { E.line = []; E.dirty = true; } }, 180); } else E.line = [];
  E.dirty = true;
}
function cancelSelect() { E.dragging = false; E.anchor = null; E.line = []; selId = null; E.dirty = true; }

/* ---------- what counts as open canvas ---------- */
// the page itself and the empty layout boxes around the grid (marked data-surface), not panels, buttons or text
const isSurface = (t: EventTarget | null) => t === document.documentElement || t === document.body || (t instanceof Element && t.hasAttribute("data-surface"));
const blocked = () => modalOpen() || (ui.learnOpen && ui.drawer);
const onSurface = (e: Event) => isSurface(e.target) && !blocked();

type Pt = { x: number; y: number };
const ptrs = new Map<number, Pt>();
let mode: "map" | "select" | null = null, selId: number | null = null, spaceDown = false, moved = 0;
let gest: { mx: number; my: number; d: number; z: number; u: number; v: number } | null = null;
let lastSel: PointerEvent | null = null, lastTap: { t: number; x: number; y: number } | null = null;

function gestBase() {
  const p = [...ptrs.values()]; if (!p.length) { gest = null; return; }
  const mx = p.length > 1 ? (p[0].x + p[1].x) / 2 : p[0].x, my = p.length > 1 ? (p[0].y + p[1].y) / 2 : p[0].y, d = p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
  gest = { mx, my, d, z: E.Z, u: (mx - E.B.x) / E.B.size, v: (my - E.B.y) / E.B.size };
}
function setCursor() { document.body.style.cursor = mode === "map" ? "grabbing" : spaceDown ? "grab" : E.hover >= 0 ? "pointer" : "grab"; }

function down(e: PointerEvent) {
  if (mode === "map" || mode === "select") {
    if (e.pointerType === "mouse" || !ptrs.size) return;
    // a second finger turns any touch into pinch + pan
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (mode === "select") cancelSelect(); mode = "map"; moved = 99; gestBase(); e.preventDefault(); return;
  }
  if (!onSurface(e) || (e.pointerType === "mouse" && e.button !== 0 && e.button !== 1)) return;
  stopAnim(); e.preventDefault(); ptrs.clear();
  if (E.gw) { const r = E.gw.getBoundingClientRect(); if (Math.abs(r.left - E.V.x) > 0.5 || Math.abs(r.top - E.V.y) > 0.5 || Math.abs(r.width - E.V.size) > 0.5) layoutBoard(); }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0;
  const i = e.button === 1 || spaceDown ? null : cellFromEvent(e);
  if (i != null && !game.done && !play.paused) {
    if (E.anchor != null && !E.dragging && E.line.length === 1 && i !== E.anchor) { E.line = pathTo(E.anchor, e); finish(); ptrs.clear(); return; }
    mode = "select"; selId = e.pointerId; E.anchor = i; E.line = [i]; E.dragging = true; lastSel = e; E.dirty = true;
  } else { mode = "map"; gestBase(); setCursor(); }
  try { (e.target as Element).setPointerCapture(e.pointerId); } catch { /* not capturable */ }
}
function move(e: PointerEvent) {
  if (e.pointerType === "mouse" || mode) { const on = mode || onSurface(e); const np: [number, number] | null = on ? [e.clientX, e.clientY] : null; if (np || E.ptrXY) { E.ptrXY = np; E.dirty = true; } }
  if (!mode) {
    if (e.pointerType === "mouse") { const on = onSurface(e), i = on ? cellFromEvent(e) : null; if ((i ?? -1) !== E.hover) { E.hover = i ?? -1; E.dirty = true; } if (on) setCursor(); else document.body.style.cursor = ""; }
    return;
  }
  const q = ptrs.get(e.pointerId); if (!q) return; moved += Math.hypot(e.clientX - q.x, e.clientY - q.y); q.x = e.clientX; q.y = e.clientY;
  if (mode === "select") { if (e.pointerId !== selId) return; lastSel = e; E.line = pathTo(E.anchor!, e); E.dirty = true; return; }
  if (!gest) return; const p = [...ptrs.values()]; let z = E.Z, mx = p[0].x, my = p[0].y;
  if (p.length > 1) { mx = (p[0].x + p[1].x) / 2; my = (p[0].y + p[1].y) / 2; if (gest.d > 10) z = Math.min(zMax(), Math.max(ZMIN, (gest.z * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)) / gest.d)); }
  const { V } = E, sz = V.size * z; setView(z, gest.u + (V.x + V.size / 2 - mx) / sz, gest.v + (V.y + V.size / 2 - my) / sz);
}
function end(e: PointerEvent) {
  if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (e.pointerType !== "mouse" && !ptrs.size) { E.ptrXY = null; E.dirty = true; }
  if (mode === "select" && e.pointerId === selId) {
    mode = null; selId = null; if (e.type === "pointercancel") { cancelSelect(); return; }
    E.dragging = false; if (E.line.length > 1) finish(); else E.dirty = true; return;
  }
  if (mode !== "map") return;
  if (ptrs.size) { gestBase(); return; }
  mode = null; gest = null; setCursor();
  // double-tap open canvas (touch) zooms in there
  if (e.pointerType !== "mouse" && moved < 10 && e.type === "pointerup") {
    const now = performance.now();
    if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; zoomTo(E.Z * 1.8, e.clientX, e.clientY); zoomTip(); }
    else lastTap = { t: now, x: e.clientX, y: e.clientY };
  }
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable);
function key(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || modalOpen()) return;
  if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomIn(); }
  else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomOut(); }
  else if (e.key === "0") { e.preventDefault(); zoomFit(); }
  else if (e.key.startsWith("Arrow")) { e.preventDefault(); const s = E.V.size * 0.25; panBy(e.key === "ArrowLeft" ? s : e.key === "ArrowRight" ? -s : 0, e.key === "ArrowUp" ? s : e.key === "ArrowDown" ? -s : 0); }
  else if (e.key === " " && isSurface(e.target)) { e.preventDefault(); spaceDown = true; setCursor(); }
}

// while selecting near the edge of the open play area, glide the map so long words still fit
let edgeT = 0;
function edgePan(now: number) {
  requestAnimationFrame(edgePan); const dt = Math.min(0.05, (now - (edgeT || now)) / 1000); edgeT = now;
  if (mode !== "select" || !E.dragging || !lastSel || !E.boardEl) return;
  const r = E.boardEl.getBoundingClientRect(), m = Math.min(56, r.width * 0.1), x = lastSel.clientX, y = lastSel.clientY;
  const f = (p: number, lo: number, hi: number) => (p < lo + m ? -Math.min(1, 1 - (p - lo) / m) : p > hi - m ? Math.min(1, 1 - (hi - p) / m) : 0);
  // only glide if there is more board beyond that edge
  let vx = f(x, r.left, r.right), vy = f(y, r.top, r.bottom); const B = E.B;
  if (vx < 0 && B.x >= r.left) vx = 0; if (vx > 0 && B.x + B.size <= r.right) vx = 0; if (vy < 0 && B.y >= r.top) vy = 0; if (vy > 0 && B.y + B.size <= r.bottom) vy = 0;
  if (!vx && !vy) return;
  const sp = Math.max(220, r.width * 0.8) * dt; panBy(-vx * sp, -vy * sp); E.line = pathTo(E.anchor!, lastSel); E.dirty = true;
}

export function installInput() {
  document.addEventListener("pointerdown", down); document.addEventListener("pointermove", move);
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  document.documentElement.addEventListener("pointerleave", () => { E.ptrXY = null; E.hover = -1; E.dirty = true; });
  document.addEventListener("auxclick", e => { if (e.button === 1 && onSurface(e)) e.preventDefault(); });
  document.addEventListener("dblclick", e => { if (!onSurface(e) || cellFromEvent(e) != null) return; e.preventDefault(); zoomTo(E.Z * 1.8, e.clientX, e.clientY); });
  document.addEventListener("wheel", e => {
    if (!onSurface(e)) return; e.preventDefault(); stopAnim();
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? E.V.size : 1; zoomAt(E.Z * Math.exp(-e.deltaY * k * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX, e.clientY);
  }, { passive: false });
  // Safari on a Mac sends gesture events for trackpad pinch
  type GE = Event & { scale: number; clientX: number; clientY: number };
  let gsZ = 1;
  document.addEventListener("gesturestart", e => { e.preventDefault(); gsZ = E.Z; });
  document.addEventListener("gesturechange", e => { e.preventDefault(); if (ptrs.size || blocked()) return; const g = e as GE; zoomAt(gsZ * g.scale, g.clientX, g.clientY); });
  document.addEventListener("gestureend", e => e.preventDefault());
  document.addEventListener("keydown", key);
  document.addEventListener("keyup", e => { if (e.key === " ") { spaceDown = false; setCursor(); } });
  addEventListener("blur", () => { spaceDown = false; });
  requestAnimationFrame(edgePan);
}
