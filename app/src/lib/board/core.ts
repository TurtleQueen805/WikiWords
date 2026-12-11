/* Shared state of the board canvas. The board is a map: the whole background canvas holds the
   letters and the page UI floats on top. These values are read every frame, so they are plain
   (not reactive) on purpose; the parts of the UI that show them (zoom bar) get their own state. */
import { game } from "../state/game.svelte";

export type Ent = {
  i: number;
  ch: string;
  x: number;
  y: number;
  s: number;
  delay: number;
  hopT: number;
  hintT: number;
  hopAmp: number;
  spinT?: number;
  flashT?: number;
  flipT?: number;
  lift?: number;
};
export type Ripple = { x: number; y: number; t: number; color: string; glow?: boolean };
export type Part = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t0: number;
  life: number;
  color: string;
  size: number;
  kind: string;
  rot: number;
  vr: number;
};
type Box = { x: number; y: number; size: number };

export const E = {
  cv: null as HTMLCanvasElement | null,
  ctx: null as CanvasRenderingContext2D | null,
  /** the square the grid lives in, and the board area around it */
  gw: null as HTMLElement | null,
  boardEl: null as HTMLElement | null,
  W: 0,
  H: 0,
  DPR: 1,
  dirty: true,
  bgCache: null as HTMLCanvasElement | null,
  dotPat: null as CanvasPattern | null,
  /** colours the caches were painted with */
  lastColors: null as object | null,
  /** B: the whole board after zoom and pan (can be bigger than V). V: the on-screen square. */
  B: { x: 0, y: 0, size: 0, cell: 1 },
  V: { x: 0, y: 0, size: 0 } as Box,
  Z: 1,
  /** the point of the board (0..1) at the view's centre */
  ZC: [0.5, 0.5] as [number, number],
  ents: [] as Ent[],
  hover: -1,
  pauseAmt: 0,
  ripples: [] as Ripple[],
  parts: [] as Part[],
  specialBusy: false,
  /** the cells being selected, and where the drag started */
  line: [] as number[],
  anchor: null as number | null,
  dragging: false,
  /** pointer position, for the torch glow on the dot matrix */
  ptrXY: null as [number, number] | null,
};

export const setDirty = () => {
  E.dirty = true;
};
export const cellXY = (i: number): [number, number] => [
  E.B.x + ((i % game.N) + 0.5) * E.B.cell,
  E.B.y + (((i / game.N) | 0) + 0.5) * E.B.cell,
];
