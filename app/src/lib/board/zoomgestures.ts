/* Zooming with the mouse wheel, trackpad pinch (Safari gesture events) and double-click on open canvas. */
import { E } from "./core";
import { blocked, cellFromEvent, onSurface } from "./select";
import { stopAnim, zoomAt, zoomTo } from "./view";

/** `touching` says whether fingers are on the screen (touch pinch is handled with pointer events) */
export function installZoomGestures(touching: () => boolean) {
  document.addEventListener("auxclick", e => {
    if (e.button === 1 && onSurface(e)) e.preventDefault();
  });
  document.addEventListener("dblclick", e => {
    if (!onSurface(e) || cellFromEvent(e) != null) return;
    e.preventDefault();
    zoomTo(E.Z * 1.8, e.clientX, e.clientY);
  });
  document.addEventListener(
    "wheel",
    e => {
      if (!onSurface(e)) return;
      e.preventDefault();
      stopAnim();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? E.V.size : 1;
      zoomAt(E.Z * Math.exp(-e.deltaY * k * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX, e.clientY);
    },
    { passive: false },
  );
  // Safari on a Mac sends gesture events for trackpad pinch
  type GE = Event & { scale: number; clientX: number; clientY: number };
  let gsZ = 1;
  document.addEventListener("gesturestart", e => {
    e.preventDefault();
    gsZ = E.Z;
  });
  document.addEventListener("gesturechange", e => {
    e.preventDefault();
    if (touching() || blocked()) return;
    const g = e as GE;
    zoomAt(gsZ * g.scale, g.clientX, g.clientY);
  });
  document.addEventListener("gestureend", e => e.preventDefault());
}
