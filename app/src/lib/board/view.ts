/* Zoom and pan. Z is the zoom level, ZC the point of the board at the view's centre.
   The view's centre always stays over the board, so it can't be lost off screen.
   The view is remembered per puzzle (topic + grid size), so a shuffle or reload keeps it. */
import { game } from "../state/game.svelte";
import { toast } from "../state/ui.svelte";
import { reduceMotion, store } from "../util";
import { E } from "./core";
import { zoomBar } from "./zoombar.svelte";

export const ZMIN = 0.5;
export const zMax = () => Math.min(4, Math.max(2, (game.N || 10) / 5)); // bigger grids may zoom further

function clampView() {
  E.Z = Math.min(zMax(), Math.max(ZMIN, E.Z));
  if (Math.abs(E.Z - 1) < 0.02) E.Z = 1;
  E.ZC = [Math.min(1, Math.max(0, E.ZC[0])), Math.min(1, Math.max(0, E.ZC[1]))];
}
export function layoutBoard() {
  if (!E.gw) return;
  const r = E.gw.getBoundingClientRect();
  E.V = { x: r.left, y: r.top, size: r.width };
  clampView();
  const sz = E.V.size * E.Z;
  E.B = {
    x: E.V.x + E.V.size / 2 - E.ZC[0] * sz,
    y: E.V.y + E.V.size / 2 - E.ZC[1] * sz,
    size: sz,
    cell: sz / (game.N || 10),
  };
  E.dirty = true;
}
export function resize() {
  if (!E.cv) return;
  E.DPR = Math.min(2, devicePixelRatio || 1);
  E.W = innerWidth;
  E.H = innerHeight;
  E.cv.width = Math.round(E.W * E.DPR);
  E.cv.height = Math.round(E.H * E.DPR);
  E.bgCache = null;
  E.dotPat = null;
  layoutBoard();
}

export function setView(z: number, cx: number, cy: number) {
  const o = E.B;
  E.Z = z;
  E.ZC = [cx, cy];
  layoutBoard();
  // move letters with the board so nothing lags behind while zooming
  if (o.size) {
    const f = E.B.size / o.size;
    for (const e of E.ents) {
      e.x = E.B.x + (e.x - o.x) * f;
      e.y = E.B.y + (e.y - o.y) * f;
    }
  }
  zoomUI();
  saveZoomSoon();
}
/** zoom to z keeping the screen point (px,py) still */
export function zoomAt(z: number, px: number, py: number) {
  z = Math.min(zMax(), Math.max(ZMIN, z));
  const { B, V } = E;
  const u = (px - B.x) / B.size,
    v = (py - B.y) / B.size,
    sz = V.size * z;
  setView(z, u + (V.x + V.size / 2 - px) / sz, v + (V.y + V.size / 2 - py) / sz);
}
export const panBy = (dx: number, dy: number) => setView(E.Z, E.ZC[0] - dx / E.B.size, E.ZC[1] - dy / E.B.size);

let zAnim = 0;
export const stopAnim = () => cancelAnimationFrame(zAnim);
function animView(z: number, cx: number, cy: number, ms = 260) {
  stopAnim();
  if (reduceMotion()) {
    setView(z, cx, cy);
    return;
  }
  const z0 = E.Z,
    c0 = [...E.ZC],
    t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms),
      q = 1 - Math.pow(1 - k, 3);
    setView(z0 + (z - z0) * q, c0[0] + (cx - c0[0]) * q, c0[1] + (cy - c0[1]) * q);
    if (k < 1) zAnim = requestAnimationFrame(step);
  };
  zAnim = requestAnimationFrame(step);
}
export function zoomTo(z: number, px = E.V.x + E.V.size / 2, py = E.V.y + E.V.size / 2) {
  z = Math.min(zMax(), Math.max(ZMIN, z));
  stopAnim();
  if (reduceMotion()) {
    zoomAt(z, px, py);
    return;
  }
  const z0 = E.Z,
    t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / 220),
      q = 1 - Math.pow(1 - k, 3);
    zoomAt(z0 + (z - z0) * q, px, py);
    if (k < 1) zAnim = requestAnimationFrame(step);
  };
  zAnim = requestAnimationFrame(step);
}
export const zoomIn = () => {
  zoomTo(E.Z * 1.5);
  zoomTip();
};
export const zoomOut = () => zoomTo(Math.abs(E.Z / 1.5 - 1) < 0.1 ? 1 : E.Z / 1.5);
export const zoomFit = () => animView(1, 0.5, 0.5);
const atHome = () => Math.abs(E.Z - 1) < 0.01 && Math.abs(E.ZC[0] - 0.5) < 0.002 && Math.abs(E.ZC[1] - 0.5) < 0.002;

type ZoomMap = Record<string, [number, number, number, number]>;
const zKey = () => (game.title ? game.title + "|" + game.N : "");
let zSaveT: ReturnType<typeof setTimeout> | undefined;
function saveZoomSoon() {
  clearTimeout(zSaveT);
  zSaveT = setTimeout(() => {
    const k = zKey();
    if (!k) return;
    const m = store.json<ZoomMap>("wikiwords-zoom", {});
    if (!atHome()) m[k] = [+E.Z.toFixed(3), +E.ZC[0].toFixed(4), +E.ZC[1].toFixed(4), Date.now()];
    else delete m[k];
    for (const x of Object.keys(m)
      .sort((a, b) => m[b][3] - m[a][3])
      .slice(30))
      delete m[x];
    store.set("wikiwords-zoom", JSON.stringify(m));
  }, 300);
}
export function loadZoom() {
  const v = store.json<ZoomMap>("wikiwords-zoom", {})[zKey()];
  stopAnim();
  if (v) {
    E.Z = v[0];
    E.ZC = [v[1], v[2]];
  } else {
    E.Z = 1;
    E.ZC = [0.5, 0.5];
  }
  setTimeout(zoomUI, 0);
}
let tipShown = !!store.get("wikiwords-ztip2");
export function zoomTip() {
  if (tipShown) return;
  tipShown = true;
  store.set("wikiwords-ztip2", "1");
  setTimeout(
    () =>
      toast(
        matchMedia("(pointer:coarse)").matches
          ? "Tip: pinch to zoom, drag empty space to move around"
          : "Tip: scroll to zoom, drag empty space to move around",
      ),
    250,
  );
}
export function zoomUI() {
  zoomBar.level = Math.round(E.Z * 10) / 10 + "×";
  zoomBar.canOut = E.Z > ZMIN + 0.01;
  zoomBar.canIn = E.Z < zMax() - 0.01;
  zoomBar.home = atHome();
}
