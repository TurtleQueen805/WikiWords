/* Building a grid: the grid size and directions grow with the number of words. */
import { CHECKPOINTS, COLORS } from "./constants";
import type { Placed } from "./types";
import { norm } from "./util";

type Dir = [number, number];
const DIR_EASY: Dir[] = [
    [0, 1],
    [1, 0],
  ],
  DIR_DIAG: Dir[] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ],
  DIR_ALL: Dir[] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
    [0, -1],
    [-1, 0],
    [-1, -1],
    [1, -1],
  ];

export function cfg(count: number) {
  const n = count <= 8 ? 10 : count <= 12 ? 13 : count <= 16 ? 15 : count <= 20 ? 17 : count <= 25 ? 19 : 20;
  const dirs = count <= 8 ? DIR_EASY : count <= 16 ? DIR_DIAG : DIR_ALL;
  const tier = [...CHECKPOINTS].reverse().find(c => count >= c.v) || { name: "Mini" };
  return {
    n,
    count,
    dirs,
    name: tier.name,
    dirText:
      count <= 8 ? "across and down" : count <= 16 ? "across, down and diagonal" : "every direction, even backwards",
  };
}

/** Seeded random numbers (mulberry32), so a topic + word list + seed always builds the same grid. */
export function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const newSeed = () => (Math.random() * 4294967296) >>> 0;

/** Place the words (longest first, best of 6 tries), fill the gaps, colour the words. */
export function generate(
  sel: string[],
  count: number,
  seed: number,
): { N: number; grid: string[][]; placed: Placed[] } {
  const rnd = makeRng(seed);
  const L = cfg(count);
  const N = L.n;
  const words = sel
    .map(show => ({ show, w: norm(show) }))
    .filter(o => o.w.length >= 3 && o.w.length <= N)
    .sort((a, b) => b.w.length - a.w.length);
  let best: { grid: string[][]; placed: Placed[] } | null = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const grid = Array.from({ length: N }, () => Array<string>(N).fill(""));
    const placed: Placed[] = [];
    for (const o of words) {
      let ok = false;
      for (let t = 0; t < 500 && !ok; t++) {
        const [dr, dc] = L.dirs[(rnd() * L.dirs.length) | 0];
        const r = (rnd() * N) | 0,
          c = (rnd() * N) | 0;
        const er = r + dr * (o.w.length - 1),
          ec = c + dc * (o.w.length - 1);
        if (er < 0 || er >= N || ec < 0 || ec >= N) continue;
        let fit = true;
        for (let i = 0; i < o.w.length; i++) {
          const g = grid[r + dr * i][c + dc * i];
          if (g && g !== o.w[i]) {
            fit = false;
            break;
          }
        }
        if (!fit) continue;
        const cells: number[] = [];
        for (let i = 0; i < o.w.length; i++) {
          grid[r + dr * i][c + dc * i] = o.w[i];
          cells.push((r + dr * i) * N + c + dc * i);
        }
        placed.push({ show: o.show, w: o.w, cells, color: "" });
        ok = true;
      }
    }
    if (!best || placed.length > best.placed.length) best = { grid, placed };
    if (placed.length === words.length) break;
  }
  const AB = "AABCDEEEFGHIIKLMNNOOPRRSSTTUWY";
  for (const row of best!.grid) for (let c = 0; c < N; c++) if (!row[c]) row[c] = AB[(rnd() * AB.length) | 0];
  best!.placed.sort((a, b) => a.show.localeCompare(b.show));
  best!.placed.forEach((p, i) => (p.color = COLORS[i % COLORS.length]));
  return { N, grid: best!.grid, placed: best!.placed };
}
