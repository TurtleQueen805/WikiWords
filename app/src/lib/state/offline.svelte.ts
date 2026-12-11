/* Install as an app, the service worker, and checking for a new version. */
import { save } from "./game.svelte";
import { refreshSaved } from "./setup.svelte";
import { toast } from "./ui.svelte";

type InstallEvent = Event & { prompt(): void; userChoice: Promise<{ outcome: string }> };

export const install = $state({ button: false, row: false, ios: false });
export const version = $state({ mine: "", label: "", newer: "" });
let installEvt: InstallEvent | null = null;

export async function promptInstall() {
  if (!installEvt) return;
  installEvt.prompt();
  const c = await installEvt.userChoice.catch(() => null);
  installEvt = null;
  install.button = false;
  if (c && c.outcome === "accepted") toast("Installed! WikiWords now works offline");
}

export function initOffline() {
  // Chrome/Edge/Android show a button; iPhone gets Add to Home Screen steps
  const standalone =
    matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installEvt = e as InstallEvent;
    install.button = true;
    install.row = true;
  });
  addEventListener("appinstalled", () => {
    install.row = false;
  });
  if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) {
    install.ios = true;
    install.row = true;
  }
  // the service worker keeps the app and its Wikipedia content for offline use
  if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  addEventListener("online", () => {
    refreshSaved();
    toast("Back online");
  });
  addEventListener("offline", () => {
    refreshSaved();
    toast("📴 You're offline. Saved topics still work");
  });
  checkVersions();
}

/* The deploy pipeline stamps this page and version.json with the same version.
   Every few minutes (and when the tab comes back) we compare them. */
function checkVersions() {
  const mine = document.querySelector<HTMLMetaElement>('meta[name="app-version"]')?.content || "";
  if (!mine || mine.startsWith("__")) return;
  version.mine = mine;
  version.label = /^v\d/.test(mine) ? mine : "build " + mine;
  let dismissed: string | null = null,
    last = 0;
  const check = async () => {
    if (Date.now() - last < 30000) return;
    last = Date.now();
    try {
      const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const v = (await r.json()).version;
      if (v && v !== mine && v !== dismissed) version.newer = v;
    } catch {
      /* offline */
    }
  };
  setInterval(check, 3 * 60 * 1000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });
  setTimeout(check, 5000);
  later = () => {
    dismissed = version.newer;
    version.newer = "";
  };
}
let later = () => {};
export const dismissUpdate = () => later();
export function reloadNow() {
  save();
  location.reload();
}
