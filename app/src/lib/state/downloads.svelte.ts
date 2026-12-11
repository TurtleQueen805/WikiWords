/* Downloads: save topics and packs ahead of time, see storage use, remove saved topics. */
import { SvelteSet } from "svelte/reactivity";
import { PACKS } from "../data/packs";
import { KB_PIC, KB_TEXT, LIB, dropImages, libKey, precacheImgs, saveTopic } from "../library";
import type { TopicRecord } from "../types";
import { fmtMB } from "../util";
import { fetchArticle, searchTitles } from "../wiki";
import { refreshSaved } from "./setup.svelte";
import { toast, ui } from "./ui.svelte";

export const dl = $state({
  packs: new SvelteSet<string>(),
  picked: new SvelteSet<string>(),
  pics: true,
  have: new Set<string>(),
  all: [] as TopicRecord[],
  filter: "",
  results: [] as { title: string; snippet?: string }[],
  searching: "" as "" | "busy" | "error",
  /** a search has come back (so an empty list means "No results") */
  searched: false,
  running: false,
  cancel: false,
  done: 0,
  fail: 0,
  total: 0,
  todo: [] as string[],
  meterPct: 0,
  meterText: "Checking storage…",
});

export async function refresh() {
  dl.all = await LIB.all();
  dl.have = new Set(dl.all.map(r => r.key));
  dl.todo = pendingTitles();
  refreshMeter();
  refreshSaved();
}
async function refreshMeter() {
  let t: string;
  try {
    const e = await navigator.storage.estimate();
    dl.meterPct = Math.max(1, e.quota ? Math.min(100, ((e.usage || 0) / e.quota) * 100) : 0);
    t = `WikiWords is using ${fmtMB(e.usage || 0)} of the ${fmtMB(e.quota || 0)} your browser allows here.`;
  } catch {
    t = "Your browser doesn't report storage use.";
  }
  const n = dl.all.length;
  dl.meterText = `${t} ${n} topic${n === 1 ? "" : "s"} saved.`;
}
function pendingTitles() {
  const all = new Map<string, string>();
  for (const id of dl.packs) for (const t of PACKS.find(p => p.id === id)!.t) all.set(libKey(t), t);
  for (const t of dl.picked) all.set(libKey(t), t);
  return [...all].filter(([k]) => !dl.have.has(k)).map(([, t]) => t);
}
export function summary() {
  const n = dl.todo.length,
    per = KB_TEXT + (dl.pics ? KB_PIC : 0);
  return n
    ? `${n} topic${n > 1 ? "s" : ""} to save · about ${fmtMB(n * per * 1e3)}`
    : dl.packs.size || dl.picked.size
      ? "Everything picked is already saved"
      : "Pick packs or topics to save";
}
export function togglePack(id: string) {
  if (dl.running) return;
  if (dl.packs.has(id)) dl.packs.delete(id);
  else dl.packs.add(id);
  dl.todo = pendingTitles();
}
export function togglePick(t: string, on: boolean) {
  if (on) dl.picked.add(t);
  else dl.picked.delete(t);
  dl.todo = pendingTitles();
}

export async function searchDl(q: string) {
  q = q.trim();
  if (!q) return;
  dl.searching = "busy";
  try {
    dl.results = await searchTitles(q);
    dl.searching = "";
    dl.searched = true;
  } catch {
    dl.searching = "error";
  }
}

/** batch save: 3 at a time, with progress and a stop button */
export async function saveAll() {
  const list = pendingTitles();
  if (!list.length) return;
  Object.assign(dl, { running: true, cancel: false, done: 0, fail: 0, total: list.length });
  let i = 0;
  const worker = async () => {
    while (i < list.length && !dl.cancel) {
      const t = list[i++];
      try {
        const a = await fetchArticle(t);
        await saveTopic({ ...a, thumb: dl.pics ? a.thumb : "" }, { keep: true });
      } catch {
        dl.fail++;
      }
      dl.done++;
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const n = dl.done - dl.fail;
  dl.running = false;
  dl.packs.clear();
  dl.picked.clear();
  toast(dl.cancel ? `Stopped. Saved ${n}` : `Saved ${n} topic${n === 1 ? "" : "s"} ✓`);
  refresh();
}
export const stopSaving = () => {
  dl.cancel = true;
};

export async function togglePinDl(key: string) {
  const r = await LIB.get(key);
  if (r) {
    r.pinned = !r.pinned;
    await LIB.put(r);
    if (r.pinned) precacheImgs([r.thumb, ...Object.values(r.pics || {})]);
  }
  refresh();
}
export async function remove(key: string) {
  const r = await LIB.get(key);
  if (r) {
    await LIB.del(r.key);
    await dropImages([r.thumb, ...Object.values(r.pics || {})]);
  }
  refresh();
}
export async function removeUnstarred() {
  const rs = (await LIB.all()).filter(r => !r.pinned);
  if (!rs.length) {
    toast("Every saved topic is starred");
    return;
  }
  if (!confirm(`Remove ${rs.length} unstarred topic${rs.length > 1 ? "s" : ""}?`)) return;
  for (const r of rs) {
    await LIB.del(r.key);
    await dropImages([r.thumb, ...Object.values(r.pics || {})]);
  }
  refresh();
}
export async function removeAll() {
  const rs = await LIB.all();
  if (!rs.length) return;
  if (!confirm(`Remove all ${rs.length} saved topics and their pictures?`)) return;
  for (const r of rs) await LIB.del(r.key);
  try {
    await caches.delete("ww-images");
    await caches.delete("ww-api");
  } catch {
    /* ignore */
  }
  refresh();
}
export function openDl() {
  ui.dlOpen = true;
  refresh();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
