/* WikiWords service worker: the app opens offline, and Wikipedia text and pictures you've already used
   stay available. The deploy pipeline stamps the version below, so each deploy installs a fresh copy. */
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/// <reference types="@sveltejs/kit" />
import { assets, immutable } from "$app/manifest";

const sw = self as unknown as ServiceWorkerGlobalScope;
const VERSION = "__BUILD_VERSION__";
const SHELL = "ww-shell-" + VERSION;
const RUNTIME = "ww-runtime"; // fonts and other static files
const IMAGES = "ww-images"; // Wikipedia pictures
const API = "ww-api"; // Wikipedia API answers
const LIMITS: Record<string, number> = { [IMAGES]: 250, [API]: 300, [RUNTIME]: 60 };
// the page, the built app and everything in static/ (paths are relative to where the site lives)
const scope = sw.registration.scope;
const at = (p: string) => new URL(p.replace(/^\//, ""), scope).href;
const SHELL_FILES = [scope, ...immutable.map(f => at(f.path)), ...assets.map(f => at(f.path))];

sw.addEventListener("install", e => {
  e.waitUntil(
    caches
      .open(SHELL)
      .then(c => c.addAll(SHELL_FILES))
      .then(() => sw.skipWaiting()),
  );
});
sw.addEventListener("activate", e => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith("ww-shell-") && k !== SHELL) await caches.delete(k);
      await sw.clients.claim();
    })(),
  );
});

async function trim(name: string) {
  const c = await caches.open(name),
    keys = await c.keys(),
    max = LIMITS[name];
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]); // oldest first
}
async function put(name: string, req: RequestInfo, res: Response) {
  if (!res || !(res.ok || res.type === "opaque")) return;
  const c = await caches.open(name);
  await c.put(req, res);
  if (LIMITS[name]) trim(name);
}
async function cacheFirst(name: string, req: Request) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  put(name, req, res.clone());
  return res;
}
async function networkFirst(name: string, req: Request, timeoutMs: number) {
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise<never>((_, no) => setTimeout(() => no(new Error("slow")), timeoutMs)),
    ]);
    put(name, req, res.clone());
    return res;
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    if (req.mode === "navigate") {
      const shell = await caches.match(scope);
      if (shell) return shell;
    }
    throw err;
  }
}

/** wikipedia.org or one of its language subdomains, not a lookalike such as evilwikipedia.org */
const isWikipedia = (host: string) => host === "wikipedia.org" || host.endsWith(".wikipedia.org");

/** an https picture on Wikimedia's upload server (all article pictures live there) */
function isPicture(u: unknown): u is string {
  if (typeof u !== "string") return false;
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.hostname === "upload.wikimedia.org";
  } catch {
    return false;
  }
}

sw.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.endsWith("version.json")) return; // always ask the network
    if (url.pathname === "/ticket" || url.pathname.startsWith("/room/") || url.pathname === "/test") return; // game server, never cached
    e.respondWith(networkFirst(SHELL, req, 4000));
    return;
  }
  if (url.hostname === "upload.wikimedia.org") {
    e.respondWith(cacheFirst(IMAGES, req));
    return;
  }
  if (isWikipedia(url.hostname) && url.pathname.endsWith("/api.php")) {
    e.respondWith(networkFirst(API, req, 6000));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(cacheFirst(RUNTIME, req));
    return;
  }
});

// lets the page save pictures for a topic on purpose ("Keep offline"). Only our own pages may ask,
// and only for Wikimedia pictures, so the worker can't be used to fetch anything else.
sw.addEventListener("message", e => {
  if (e.origin !== location.origin) return;
  const from = e.source;
  if (!(from instanceof WindowClient) || new URL(from.url).origin !== location.origin) return;
  const d = e.data || {};
  if (d.type === "precache" && Array.isArray(d.urls)) {
    e.waitUntil(
      (async () => {
        for (const u of (d.urls as unknown[]).slice(0, 60).filter(isPicture)) {
          try {
            if (!(await caches.match(u))) {
              const r = await fetch(u, { mode: "cors" });
              await put(IMAGES, u, r);
            }
          } catch {
            /* skip */
          }
        }
      })(),
    );
  }
});
