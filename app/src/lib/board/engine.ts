/* The board canvas, as the rest of the app sees it. */
import { E, setDirty } from "./core";
import { frame } from "./draw";
import { fx, spawnLetters } from "./effects";
import { installInput } from "./input";
import { layoutBoard, resize, zoomFit, zoomIn, zoomOut } from "./view";

export { fx, layoutBoard, setDirty, spawnLetters, zoomFit, zoomIn, zoomOut };
export { zoomBar } from "./zoombar.svelte";

let started = false;
/** Start drawing on the full-page canvas. Runs once. */
export function startBoard(cv: HTMLCanvasElement) {
  E.cv = cv;
  E.ctx = cv.getContext("2d");
  if (started) {
    resize();
    return;
  }
  started = true;
  addEventListener("resize", resize);
  if (document.fonts) document.fonts.ready.then(setDirty);
  installInput();
  resize();
  requestAnimationFrame(frame);
}

/** The grid square and the board area around it (re-attached when the layout changes). */
export function attachBoard(gw: HTMLElement, board: HTMLElement) {
  E.gw = gw;
  E.boardEl = board;
  layoutBoard();
  const ro = new ResizeObserver(() => layoutBoard());
  ro.observe(gw);
  ro.observe(board);
  return () => {
    ro.disconnect();
    if (E.gw === gw) {
      E.gw = null;
      E.boardEl = null;
    }
  };
}
/** Other boxes whose size moves the board (header, footer). */
export function watchLayout(el: HTMLElement) {
  const ro = new ResizeObserver(() => layoutBoard());
  ro.observe(el);
  return () => ro.disconnect();
}
/** for debugging: window.WikiWords.view() */
export const view = () => ({ B: { ...E.B }, V: { ...E.V }, Z: E.Z, ZC: [...E.ZC] });
