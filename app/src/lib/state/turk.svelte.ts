/* Turk the Turtle: friendly nudges to support Wikipedia and gaming charities, every 5 minutes of play. */
import { QUIPS } from "../data/quips";
import { reduceMotion } from "../util";
import { setTurkPref, prefs } from "./prefs.svelte";
import { ui } from "./ui.svelte";

const TURK_EVERY = 5 * 60;
export type Quip = { say: string; url: string; label: string };

export const turk = $state({
  /** the pop-up is showing */
  shown: false,
  /** sliding out */
  leaving: false,
  quip: null as Quip | null,
  /** the line on the win screen, if he says hi there instead */
  winQuip: null as Quip | null,
});
/** Turk shows once per game: pop-up, or on the win screen */
export const turkGame = { shown: false };

let secs = 0,
  idx = (Math.random() * QUIPS.length) | 0,
  hideT: ReturnType<typeof setTimeout> | undefined;
const next = (): Quip => {
  const [say, url, label] = QUIPS[idx++ % QUIPS.length];
  return { say, url, label };
};

export function setTurk(on: boolean) {
  setTurkPref(on);
  if (!on) hideTurk(true);
  secs = 0;
}
function busyScreen() {
  return ui.setupOpen || ui.winOpen || ui.cardOpen || document.visibilityState !== "visible";
}

export function showTurk() {
  if (!prefs.turkOn || turk.shown) return;
  turkGame.shown = true;
  turk.quip = next();
  turk.leaving = false;
  turk.shown = true;
  clearTimeout(hideT);
  hideT = setTimeout(() => hideTurk(), 20000);
}
export function hideTurk(now = false) {
  if (!turk.shown) return;
  clearTimeout(hideT);
  if (now || reduceMotion()) {
    turk.shown = false;
    return;
  }
  turk.leaving = true;
  setTimeout(() => {
    turk.shown = false;
    turk.leaving = false;
  }, 400);
}
/** finished before Turk dropped by? He says hi on the win screen instead (unless he's turned off) */
export function turkOnWin() {
  turk.winQuip = null;
  if (!prefs.turkOn || turkGame.shown) return;
  turkGame.shown = true;
  turk.winQuip = next();
}

export function initTurk() {
  setInterval(() => {
    if (!prefs.turkOn || busyScreen() || turk.shown) return;
    if (++secs >= TURK_EVERY) {
      secs = 0;
      showTurk();
    }
  }, 1000);
  if (/[?&]turk=now/.test(location.search))
    setTimeout(() => {
      prefs.turkOn = true;
      showTurk();
    }, 1500); // preview: add ?turk=now to the URL
}
