/* The holo card's motion: speed lines behind it, and a tilt + foil light that follows the pointer
   (or drifts lazily on its own). */
import { reduceMotion } from "../../util";

/** anime-style speed lines rushing left to right for about a second and a half */
export function speedLines(c: HTMLCanvasElement) {
  if (reduceMotion()) return;
  const x = c.getContext("2d");
  if (!x) return;
  const D = Math.min(2, devicePixelRatio || 1);
  const w = (c.width = innerWidth * D),
    h = (c.height = innerHeight * D);
  const cols = ["255,79,163", "61,224,255", "255,210,63"];
  const lines = Array.from({ length: 90 }, () => ({
    y: Math.random() * h,
    len: (80 + Math.random() * 420) * D,
    sp: (2200 + Math.random() * 2600) * D,
    x: -Math.random() * w,
    th: (Math.random() * 3 + 0.6) * D,
    col: Math.random() < 0.75 ? "255,255,255" : cols[(Math.random() * 3) | 0],
  }));
  const t0 = performance.now();
  let last = t0;
  const step = (now: number) => {
    const dt = (now - last) / 1000,
      age = now - t0;
    last = now;
    x.clearRect(0, 0, w, h);
    const fade = age < 200 ? age / 200 : age > 900 ? Math.max(0, 1 - (age - 900) / 500) : 1;
    for (const l of lines) {
      l.x += l.sp * dt;
      if (l.x - l.len > w) {
        l.x = -l.len * Math.random();
        l.y = Math.random() * h;
      }
      // keep the middle band calmer so the card stays readable
      const mid = 1 - Math.max(0, 1 - Math.abs(l.y - h / 2) / (h * 0.22)) * 0.7;
      const g = x.createLinearGradient(l.x - l.len, 0, l.x, 0);
      g.addColorStop(0, `rgba(${l.col},0)`);
      g.addColorStop(1, `rgba(${l.col},${0.85 * fade * mid})`);
      x.fillStyle = g;
      x.fillRect(l.x - l.len, l.y, l.len, l.th);
    }
    if (age < 1400) requestAnimationFrame(step);
    else x.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(step);
}

/** Tilt and foil light. Returns a stop function. */
export function holoLight(layer: HTMLElement, card: HTMLElement) {
  let lastPtr = 0,
    raf = 0;
  const set = (x: number, y: number) => {
    const cx = Math.max(0, Math.min(1, x)),
      cy = Math.max(0, Math.min(1, y));
    card.style.setProperty("--mx", cx * 100 + "%");
    card.style.setProperty("--my", cy * 100 + "%");
    card.style.setProperty("--ry", (cx - 0.5) * 22 + "deg");
    card.style.setProperty("--rx", (0.5 - cy) * 18 + "deg");
  };
  const move = (e: PointerEvent) => {
    const r = card.getBoundingClientRect();
    lastPtr = performance.now();
    set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  layer.addEventListener("pointermove", move);
  if (!reduceMotion()) {
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - lastPtr < 1500) return;
      set(0.5 + Math.sin(t / 1700) * 0.38, 0.5 + Math.cos(t / 2300) * 0.32);
    };
    raf = requestAnimationFrame(loop);
  }
  return () => {
    cancelAnimationFrame(raf);
    layer.removeEventListener("pointermove", move);
  };
}
