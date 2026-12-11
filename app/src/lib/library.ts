/* Saved topics for offline play: IndexedDB "wikiwords" / "topics", same as the single-file app. */
import type { Article, TopicRecord } from "./types";

let db: Promise<IDBDatabase> | null = null;
function open() {
  return (
    db ||
    (db = new Promise((ok, no) => {
      if (!("indexedDB" in window)) return no(new Error("no idb"));
      const r = indexedDB.open("wikiwords", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("topics", { keyPath: "key" });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    }))
  );
}
async function req<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest | void): Promise<T> {
  const d = await open();
  return new Promise((ok, no) => {
    const t = d.transaction("topics", mode),
      q = fn(t.objectStore("topics"));
    t.oncomplete = () => ok((q && q.result) as T);
    t.onerror = () => no(t.error);
  });
}
export const LIB = {
  get: (key: string) => req<TopicRecord | undefined>("readonly", s => s.get(key)).catch(() => null),
  all: () => req<TopicRecord[]>("readonly", s => s.getAll()).catch(() => [] as TopicRecord[]),
  put: (rec: TopicRecord) => req<void>("readwrite", s => s.put(rec)).catch(() => {}),
  del: (key: string) => req<void>("readwrite", s => s.delete(key)).catch(() => {}),
};

export const LIB_MAX = 30; // unpinned topics kept; the oldest go first
export const PIC_V = 2; // bump to forget pictures saved by older rules
export const KB_TEXT = 16,
  KB_PIC = 40;
export const libKey = (t: string) =>
  String(t || "")
    .trim()
    .toLowerCase();

/** Ask the service worker to keep these pictures. */
export function precacheImgs(urls: (string | undefined)[]) {
  const list = urls.filter(Boolean) as string[];
  if (list.length && navigator.serviceWorker && navigator.serviceWorker.controller)
    navigator.serviceWorker.controller.postMessage({ type: "precache", urls: list });
}
export async function dropImages(urls: (string | undefined)[]) {
  try {
    const c = await caches.open("ww-images");
    for (const u of urls) if (u) await c.delete(u);
  } catch {
    /* ignore */
  }
}

export async function saveTopic(a: Article, opt: { keep?: boolean } = {}) {
  if (!a || !a.title || !a.text) return;
  const key = libKey(a.title),
    old = await LIB.get(key);
  await LIB.put({
    key,
    title: a.title,
    text: a.text.slice(0, 400000),
    url: a.url || "",
    thumb: a.thumb || "",
    pics: (old && old.picsV === PIC_V && old.pics) || {},
    picsV: PIC_V,
    pinned: !!(opt.keep || (old && old.pinned)),
    savedAt: Date.now(),
    lastPlayed: (old && old.lastPlayed) || Date.now(),
  });
  if (a.thumb) precacheImgs([a.thumb]);
  const list = (await LIB.all()).filter(r => !r.pinned).sort((x, y) => y.lastPlayed - x.lastPlayed);
  for (const r of list.slice(LIB_MAX)) await LIB.del(r.key);
}
export async function touchTopic(title: string) {
  const r = await LIB.get(libKey(title));
  if (r) {
    r.lastPlayed = Date.now();
    await LIB.put(r);
  }
}
export async function findSaved(q: string) {
  const k = libKey(q),
    all = await LIB.all();
  return all.find(r => r.key === k) || all.find(r => r.key.includes(k) || k.includes(r.key)) || null;
}
export async function savedKeys() {
  return new Set((await LIB.all()).map(r => r.key));
}
