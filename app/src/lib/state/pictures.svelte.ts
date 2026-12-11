/* Special words: a placed word that has a picture which fits the puzzle's topic. For each word, in order:
    1. a picture inside the topic's own article whose file name mentions the word ("Basketball court.jpg" for COURT)
    2. a Wikipedia page found by searching the word together with the topic, whose title names the word and whose
       intro mentions the topic ("Basketball court" for COURT, "Jupiter" in Solar System), using that page's picture
   No fitting picture means the word isn't special. If Wikipedia can't be reached, nothing is special.
   Pictures found are kept with the saved topic, so cards still work offline. */
import { LIB, PIC_V, libKey, precacheImgs } from "../library";
import type { Placed } from "../types";
import { reEsc } from "../util";
import { pageCard, wpq } from "../wiki";
import { setDirty } from "../board/engine";
import { game } from "./game.svelte";
import { prefs } from "./prefs.svelte";

/** word -> picture url ("" = checked, no picture) */
export const pictures = $state({ of: {} as Record<string, string> });

let busy = false,
  picTitle: string | null = null;
const cardCache = new Map<string, Promise<{ img: string; text: string }>>();

// pictures depend on the topic, so start fresh when the topic changes
function forTopic() {
  if (game.title === picTitle) return;
  picTitle = game.title;
  pictures.of = {};
  cardCache.clear();
}

const wordRe = (w: string) =>
  // eslint-disable-next-line security/detect-non-literal-regexp -- built from reEsc()-escaped text, so it matches literally
  new RegExp("(^|[^a-z0-9])" + reEsc(w.toLowerCase()).replace(/\s+/g, "[ _-]+") + "(s|es)?([^a-z0-9]|$)", "i");
const BAD_FILE =
  /(logo|icon|flag of|symbol|commons|wiki|ambox|question.book|padlock|portal|stub|crystal|nuvola|disambig|locator|signature|coat.of.arms|emblem|edit-clear|increase|decrease|steady)/i;
const STOPW = new Set("the of and in on at to for a an by with from list".split(" "));
const topicTokens = () =>
  (game.title || "")
    .replace(/\s*\(.*?\)/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(t => (t.length >= 3 && !STOPW.has(t)) || (/^\d+$/.test(t) && t.length >= 2));

async function pool<T>(list: T[], n: number, fn: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, list.length) }, async () => {
      while (i < list.length) {
        const x = list[i++];
        try {
          await fn(x);
        } catch {
          /* skip */
        }
      }
    }),
  );
}

async function contextPics(todo: Placed[]) {
  const out: Record<string, string> = {},
    T = game.title || "",
    toks = topicTokens();
  const mentionsTopic = (t?: string) => {
    t = (t || "").toLowerCase();
    // eslint-disable-next-line security/detect-non-literal-regexp -- built from reEsc()-escaped text, so it matches literally
    return toks.length ? toks.some(k => new RegExp("(^|[^a-z0-9])" + reEsc(k)).test(t!)) : true;
  };
  // 1) pictures from the topic article itself
  if (T) {
    const j = await wpq("prop=images&imlimit=max&titles=" + encodeURIComponent(T));
    const pg = j.query && j.query.pages && j.query.pages[0];
    const files = ((pg && pg.images) || [])
      .map(x => x.title)
      .filter(f => /\.(jpe?g|png|gif|webp|tiff?)$/i.test(f) && !BAD_FILE.test(f));
    const want: Record<string, string> = {};
    for (const p of todo) {
      const re = wordRe(p.show);
      const f = files.find(f =>
        re.test(
          f
            .replace(/^[^:]*:/, "")
            .replace(/\.[a-z]+$/i, "")
            .replace(/_/g, " "),
        ),
      );
      if (f) want[p.w] = f;
    }
    const names = [...new Set(Object.values(want))];
    for (let i = 0; i < names.length; i += 40) {
      const j2 = await wpq(
        "prop=imageinfo&iiprop=url&iiurlwidth=500&titles=" + encodeURIComponent(names.slice(i, i + 40).join("|")),
      );
      const q = j2.query || {};
      const map: Record<string, string> = {};
      for (const n of q.normalized || []) map[n.from] = n.to;
      const by: Record<string, (typeof q.pages & {})[number]> = {};
      for (const g of q.pages || []) by[g.title] = g;
      for (const w in want) {
        const g = by[map[want[w]] || want[w]],
          ii = g && g.imageinfo && g.imageinfo[0];
        if (ii && (ii.thumburl || ii.url)) out[w] = (ii.thumburl || ii.url)!;
      }
    }
  }
  // 2) search the word with the topic
  const rest = todo.filter(p => !out[p.w]);
  const done = new Set(Object.keys(out));
  await pool(rest, 4, async p => {
    const re = wordRe(p.show);
    const j = await wpq(
      "prop=pageimages%7Cextracts&piprop=thumbnail&pithumbsize=500&exintro=1&explaintext=1&exlimit=max&exchars=1200&generator=search&gsrlimit=8&gsrsearch=" +
        encodeURIComponent(T ? `"${p.show}" ${T.replace(/\s*\(.*?\)/g, "")}` : p.show),
    );
    const pages = ((j.query && j.query.pages) || []).sort((a, b) => (a.index || 0) - (b.index || 0));
    const ok = (g: (typeof pages)[number]) =>
      g.thumbnail &&
      re.test(g.title) &&
      g.title.toLowerCase() !== T.toLowerCase() &&
      !/^(list|lists|index|outline|glossary) of/i.test(g.title) &&
      !/\(disambiguation\)/i.test(g.title);
    const g = pages.find(g => ok(g) && mentionsTopic(g.title)) || pages.find(g => ok(g) && mentionsTopic(g.extract));
    out[p.w] = g ? g.thumbnail!.source : "";
    done.add(p.w);
  });
  return { out, done };
}

async function checkOnline() {
  forTopic();
  if (!prefs.cardsOn || busy) return;
  const todo = game.placed.filter(p => !(p.w in pictures.of));
  if (!todo.length) return;
  busy = true;
  const title = game.title;
  try {
    const { out, done } = await contextPics(todo);
    if (game.title === title) for (const p of todo) if (done.has(p.w)) pictures.of[p.w] = out[p.w] || "";
  } catch {
    /* offline */
  }
  busy = false;
  setDirty();
}

/** Find pictures for the puzzle's words: saved ones first, then Wikipedia; remember what was found. */
export async function checkPictures() {
  forTopic();
  const r = game.title ? await LIB.get(libKey(game.title)) : null;
  if (r && r.picsV !== PIC_V) {
    r.pics = {};
    r.picsV = PIC_V;
  }
  if (r && r.pics)
    for (const p of game.placed) if (!(p.w in pictures.of) && r.pics[p.w] !== undefined) pictures.of[p.w] = r.pics[p.w];
  await checkOnline();
  if (r) {
    let ch = false;
    for (const p of game.placed)
      if (p.w in pictures.of && r.pics[p.w] !== pictures.of[p.w]) {
        r.pics[p.w] = pictures.of[p.w];
        ch = true;
      }
    if (ch) {
      await LIB.put(r);
      if (r.pinned) precacheImgs(Object.values(r.pics));
    }
  }
  setDirty();
}

export function specialWords(): Set<string> {
  if (!prefs.cardsOn || !game.placed.length) return new Set();
  return new Set(game.placed.filter(p => pictures.of[p.w]).map(p => p.w));
}
export const isSpecial = (w: string) => specialWords().has(w);

/** picture + blurb for a card: the word's own picture if it has one, else its Wikipedia page */
export function cardData(p: Placed) {
  let c = cardCache.get(p.w);
  if (!c) {
    c = pictures.of[p.w] ? Promise.resolve({ img: pictures.of[p.w], text: "" }) : pageCard(p.show);
    cardCache.set(p.w, c);
  }
  return c;
}
