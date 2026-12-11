/* Which screens and panels are open, plus the toast. */

export const ui = $state({
  setupOpen: false,
  winOpen: false,
  dlOpen: false,
  mpOpen: false,
  resOpen: false,
  cardOpen: false,
  /** facts panel open as a drawer (medium screens and phones) */
  learnOpen: false,
  /** phone layout: words and actions docked at the bottom */
  sheetOpen: false,
  /** bumps on every open/close, so the sheet re-measures even if it was already open */
  sheetTick: 0,
  /** portrait or narrow (≤700px): the phone layout */
  mobile: false,
  /** ≤1099px: the facts panel becomes a drawer */
  drawer: false,
  online: true,
  /** big screen view for screen sharing in rooms */
  big: false,
  toastText: "",
  toastOn: false,
});

export const MOBILE_MQ = "(max-aspect-ratio:1/1),(max-width:700px)";
export const DRAWER_MQ = "(max-width:1099px)";

let toastT: ReturnType<typeof setTimeout> | undefined;
export function toast(t: string) {
  ui.toastText = t;
  ui.toastOn = true;
  clearTimeout(toastT);
  toastT = setTimeout(() => (ui.toastOn = false), 1300);
}

export function setSheet(open: boolean) {
  ui.sheetOpen = open;
  ui.sheetTick++;
}

/** any full-screen dialog (or the holo card) is up */
export const modalOpen = () => ui.setupOpen || ui.mpOpen || ui.resOpen || ui.winOpen || ui.dlOpen || ui.cardOpen;

/** Keep ui.mobile / ui.drawer / ui.online in step with the window. */
export function watchWindow() {
  const m = matchMedia(MOBILE_MQ),
    d = matchMedia(DRAWER_MQ);
  const sync = () => {
    ui.mobile = m.matches;
    ui.drawer = d.matches;
    if (!ui.mobile) ui.sheetOpen = false;
  };
  sync();
  m.addEventListener("change", sync);
  d.addEventListener("change", sync);
  ui.online = navigator.onLine;
  addEventListener("online", () => (ui.online = true));
  addEventListener("offline", () => (ui.online = false));
}
