/* Phones: drag the words sheet's tab (or its chip row) up and down; it snaps open or closed. */
import { setSheet, ui } from "../../state/ui.svelte";

export function sheetGestures(words: HTMLElement, setDragging: (on: boolean) => void) {
  const peek = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--peek")) || 84;
  const full = () => Math.min(innerHeight * 0.62, innerHeight - 120);
  type Drag = {
    id: number;
    y: number;
    x: number;
    h: number;
    moved: boolean;
    tab: boolean;
    vy: number;
    ly: number;
    lt: number;
  };
  let sd: Drag | null = null;

  const down = (e: PointerEvent) => {
    if (e.button > 0) return;
    const onTab = (e.target as Element).closest("#sheetTab");
    if (!onTab && ui.sheetOpen && (e.target as Element).closest("#wl")) return; // the open list scrolls
    sd = {
      id: e.pointerId,
      y: e.clientY,
      x: e.clientX,
      h: words.getBoundingClientRect().height,
      moved: false,
      tab: !!onTab,
      vy: 0,
      ly: e.clientY,
      lt: performance.now(),
    };
    if (onTab) {
      e.preventDefault();
      try {
        onTab.setPointerCapture(e.pointerId);
      } catch {
        /* ok */
      }
    }
  };
  const move = (e: PointerEvent) => {
    if (!sd || e.pointerId !== sd.id) return;
    const dy = e.clientY - sd.y,
      dx = e.clientX - sd.x;
    if (!sd.moved) {
      if (Math.abs(dy) < 8 || (!sd.tab && Math.abs(dx) > Math.abs(dy))) return;
      sd.moved = true;
      setDragging(true);
      try {
        words.setPointerCapture(e.pointerId);
      } catch {
        /* ok */
      }
    }
    const now = performance.now();
    sd.vy = (e.clientY - sd.ly) / Math.max(1, now - sd.lt);
    sd.ly = e.clientY;
    sd.lt = now;
    words.style.height = Math.max(peek(), Math.min(full(), sd.h - dy)) + "px";
  };
  const end = (e: PointerEvent) => {
    if (!sd || e.pointerId !== sd.id) return;
    const d = sd;
    sd = null;
    setDragging(false);
    if (!d.moved) {
      if (d.tab && e.type === "pointerup") setSheet(!ui.sheetOpen);
      return;
    }
    const h = words.getBoundingClientRect().height,
      mid = (peek() + full()) / 2;
    setSheet(d.vy < -0.35 ? true : d.vy > 0.35 ? false : h > mid);
  };
  words.addEventListener("pointerdown", down);
  words.addEventListener("pointermove", move);
  words.addEventListener("pointerup", end);
  words.addEventListener("pointercancel", end);
  return () => {
    words.removeEventListener("pointerdown", down);
    words.removeEventListener("pointermove", move);
    words.removeEventListener("pointerup", end);
    words.removeEventListener("pointercancel", end);
  };
}
