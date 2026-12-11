/* Phones: swipe the facts drawer left to close it (touch or mouse drag); vertical moves still scroll it. */
import { closeFacts } from "../../state/game.svelte";
import { MOBILE_MQ, ui } from "../../state/ui.svelte";

export function swipeToClose(L: HTMLElement, scrim: HTMLElement, setDragging: (on: boolean) => void) {
  const mobile = matchMedia(MOBILE_MQ);
  let sx = 0,
    sy = 0,
    st = 0,
    dx = 0,
    mode: "swipe" | "scroll" | null = null,
    pid: number | null = null;
  const down = (e: PointerEvent) => {
    if (!mobile.matches || !ui.learnOpen || (e.target as Element).closest("a,button")) return;
    sx = e.clientX;
    sy = e.clientY;
    st = performance.now();
    dx = 0;
    mode = null;
    pid = e.pointerId;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    const mx = e.clientX - sx,
      my = e.clientY - sy;
    if (!mode) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      mode = Math.abs(mx) > Math.abs(my) && mx < 0 ? "swipe" : "scroll";
      if (mode === "swipe") {
        L.setPointerCapture(pid);
        setDragging(true);
      }
    }
    if (mode !== "swipe") return;
    dx = Math.min(0, mx);
    L.style.transform = `translateX(${dx}px)`;
    scrim.style.opacity = String(Math.max(0, 1 + dx / L.offsetWidth));
  };
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = null;
    if (mode !== "swipe") return;
    const v = dx / Math.max(1, performance.now() - st);
    setDragging(false);
    L.style.transform = "";
    scrim.style.opacity = "";
    if (dx < -L.offsetWidth * 0.3 || v < -0.5) closeFacts();
  };
  L.addEventListener("pointerdown", down);
  L.addEventListener("pointermove", move);
  L.addEventListener("pointerup", end);
  L.addEventListener("pointercancel", end);
  return () => {
    L.removeEventListener("pointerdown", down);
    L.removeEventListener("pointermove", move);
    L.removeEventListener("pointerup", end);
    L.removeEventListener("pointercancel", end);
  };
}
