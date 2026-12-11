/* Player settings kept in localStorage (same keys as the single-file app). */
import { EFFECTS, type Effect } from "../constants";
import { store } from "../util";

const fx = store.get("wikiwords-fx");
const board = store.get("wikiwords-board");

export const prefs = $state({
  effect: (fx && fx in EFFECTS ? fx : "bubble") as Effect,
  letters3d: store.get("wikiwords-3d") === "on",
  cardsOn: store.get("wikiwords-cards") !== "off",
  turkOn: store.get("wikiwords-turk") !== "off",
  /** light or dark board when no topic theme is on */
  dark: board
    ? board === "dark"
    : typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches,
});

export function setEffect(e: Effect) {
  prefs.effect = e;
  store.set("wikiwords-fx", e);
}
export function setLetters3d(on: boolean) {
  prefs.letters3d = on;
  store.set("wikiwords-3d", on ? "on" : "off");
}
export function setCardsOn(on: boolean) {
  prefs.cardsOn = on;
  store.set("wikiwords-cards", on ? "on" : "off");
}
export function setTurkPref(on: boolean) {
  prefs.turkOn = on;
  store.set("wikiwords-turk", on ? "on" : "off");
}
export function setDark(on: boolean) {
  prefs.dark = on;
  store.set("wikiwords-board", on ? "dark" : "light");
}
