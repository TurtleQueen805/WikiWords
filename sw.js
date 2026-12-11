/* WikiWords service worker: the app opens offline, and Wikipedia text and
   pictures you've already used stay available. The deploy pipeline stamps the
   version below, so each deploy installs a fresh copy of the app files. */
const VERSION = "__BUILD_VERSION__";
const SHELL = "ww-shell-" + VERSION;
const RUNTIME = "ww-runtime";   // fonts and other static files
const IMAGES = "ww-images";     // Wikipedia pictures
const API = "ww-api";           // Wikipedia API answers
const LIMITS = { [IMAGES]: 250, [API]: 300, [RUNTIME]: 60 };
const SHELL_FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("ww-shell-") && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function trim(name) {
  const c = await caches.open(name), keys = await c.keys(), max = LIMITS[name];
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]); // oldest first
}
async function put(name, req, res) {
  if (!res || !(res.ok || res.type === "opaque")) return;
  const c = await caches.open(name); await c.put(req, res); trim(name);
}
async function cacheFirst(name, req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req); put(name, req, res.clone()); return res;
}
async function networkFirst(name, req, timeoutMs) {
  try {
    const res = await (timeoutMs ? Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error("slow")), timeoutMs))]) : fetch(req));
    put(name, req, res.clone()); return res;
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    if (req.mode === "navigate") { const shell = await caches.match("index.html"); if (shell) return shell; }
    throw err;
  }
}

self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.endsWith("version.json")) return;            // always ask the network
    if (url.pathname === "/ticket" || url.pathname.startsWith("/room/") || url.pathname === "/test") return; // game server, never cached
    if (req.mode === "navigate") { e.respondWith(networkFirst(SHELL, req, 4000)); return; }
    e.respondWith(networkFirst(SHELL, req, 4000)); return;
  }
  if (url.hostname === "upload.wikimedia.org") { e.respondWith(cacheFirst(IMAGES, req)); return; }
  if (url.hostname.endsWith("wikipedia.org") && url.pathname.endsWith("/api.php")) { e.respondWith(networkFirst(API, req, 6000)); return; }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") { e.respondWith(cacheFirst(RUNTIME, req)); return; }
});

// lets the page save pictures for a topic on purpose ("Keep offline")
self.addEventListener("message", e => {
  const d = e.data || {};
  if (d.type === "precache" && Array.isArray(d.urls)) {
    e.waitUntil((async () => { for (const u of d.urls.slice(0, 60)) { try { if (!(await caches.match(u))) { const r = await fetch(u, { mode: "cors" }); await put(IMAGES, u, r); } } catch (_) {} } })());
  }
});
