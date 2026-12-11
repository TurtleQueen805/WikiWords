/* Letter colours on the canvas. Found-word letters sit on the word's colour: they always turn white with an
   outline in a deep shade of that colour, so they read on any theme and never go dark. */
import type { BoardColors } from "../state/theme.svelte";

type RGB = [number, number, number];
function rgbOf(c: string): RGB | null {
  c = String(c || "").trim();
  let m = c.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length < 6) h = [...h.slice(0, 3)].map(x => x + x).join("");
    const v = parseInt(h.slice(0, 6), 16);
    return [v >> 16, (v >> 8) & 255, v & 255];
  }
  m = c.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const a = m[1].split(/[ ,/]+/).map(parseFloat);
    return [a[0], a[1], a[2]];
  }
  return null;
}
const lum = ([r, g, b]: RGB) => {
  const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

export const FOUND_ALPHA: Record<string, number> = {
  bubble: 0.78,
  neon: 0.44,
  pixel: 0.82,
  confetti: 0.78,
  wave: 0.78,
};
export type Ink = { fill: string; stroke: string };
const inkCache: Record<string, Ink> = {};
export function foundInk(col: string, alpha: number, t: BoardColors): Ink {
  const k = col + "|" + alpha + "|" + t.base + "|" + t.found;
  if (inkCache[k]) return inkCache[k];
  const c = rgbOf(col),
    b = rgbOf(t.base) || [27, 17, 69];
  if (!c) return (inkCache[k] = { fill: "#ffffff", stroke: "#1b1145" });
  const bg = c.map((v, i) => v * alpha + b[i] * (1 - alpha)) as RGB,
    k2 = lum(bg) > 0.5 ? 0.3 : 0.45;
  return (inkCache[k] = {
    fill: "#ffffff",
    stroke: `rgb(${bg.map((v, i) => Math.round(v * k2 + [27, 17, 69][i] * (1 - k2))).join(",")})`,
  });
}
// 3D letters: a short stack of darker copies under each letter, like a chunky extruded toy
const shadeCache: Record<string, string> = {};
export function shade(col: string) {
  if (shadeCache[col]) return shadeCache[col];
  const c = rgbOf(col);
  if (!c) return (shadeCache[col] = "rgba(0,0,0,.45)");
  const L = lum(c),
    k = L > 0.5 ? 0.55 : 0.35,
    base = L > 0.5 ? [60, 40, 110] : [0, 0, 0];
  return (shadeCache[col] = `rgb(${c.map((v, i) => Math.round(v * k + base[i] * (1 - k))).join(",")})`);
}
