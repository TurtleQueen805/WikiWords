/* Confetti for wins and team results. */
import { wordColors } from "./theme.svelte";

export type Piece = { id: number; left: number; color: string; dur: number; delay: number; rot: number };
export const confettiState = $state({ pieces: [] as Piece[] });
let seq = 0,
  clearT: ReturnType<typeof setTimeout> | undefined;

export function confetti() {
  const cols = wordColors();
  confettiState.pieces = Array.from({ length: 90 }, (_, i) => ({
    id: ++seq,
    left: Math.random() * 100,
    color: cols[i % cols.length],
    dur: 1.8 + Math.random() * 1.8,
    delay: Math.random() * 0.6,
    rot: Math.random() * 360,
  }));
  clearTimeout(clearT);
  clearT = setTimeout(() => (confettiState.pieces = []), 4500);
}
