/* Wikipedia API calls (en.wikipedia.org, anonymous CORS requests).
   Pictures are asked for at 500px, one of Wikimedia's standard thumbnail sizes: other widths are
   rate-limited (HTTP 429). See https://www.mediawiki.org/wiki/Common_thumbnail_sizes */
import type { Article } from "./types";

const API = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*";

type Page = {
  title: string;
  extract?: string;
  fullurl?: string;
  thumbnail?: { source: string };
  missing?: boolean;
  index?: number;
  images?: { title: string }[];
  imageinfo?: { url?: string; thumburl?: string }[];
};
type Query = {
  query?: {
    pages?: Page[];
    normalized?: { from: string; to: string }[];
    search?: { title: string; snippet?: string }[];
  };
};

export async function wpq(params: string): Promise<Query> {
  const r = await fetch(API + "&redirects=1&" + params);
  return r.json();
}

/** The best-matching article for a search (or a pasted Wikipedia link). Throws "net" or "none". */
export async function fetchWikiOnline(q: string): Promise<Article> {
  const m = q.match(/wikipedia\.org\/wiki\/([^?#]+)/i);
  if (m) {
    try {
      q = decodeURIComponent(m[1]).replace(/_/g, " ");
    } catch {
      /* keep q */
    }
  }
  const u =
    API +
    "&redirects=1&prop=extracts%7Cpageimages%7Cinfo&inprop=url&piprop=thumbnail&pithumbsize=500&explaintext=1&exsectionformat=plain&generator=search&gsrlimit=1&gsrsearch=" +
    encodeURIComponent(q);
  const r = await fetch(u);
  if (!r.ok) throw new Error("net");
  const j: Query = await r.json();
  const p = j.query && j.query.pages && j.query.pages[0];
  if (!p || !p.extract) throw new Error("none");
  return {
    title: p.title,
    text: p.extract,
    url: p.fullurl || "https://en.wikipedia.org/wiki/" + encodeURIComponent(p.title.replace(/ /g, "_")),
    thumb: p.thumbnail && p.thumbnail.source,
  };
}

const TEXT_MAX = 20000; // per topic in Downloads: text kept is capped, so downloads stay small
/** One article by exact title, with capped text (for Downloads). */
export async function fetchArticle(title: string): Promise<Article> {
  const j = await wpq(
    "prop=extracts%7Cpageimages%7Cinfo&inprop=url&piprop=thumbnail&pithumbsize=500&explaintext=1&exsectionformat=plain&titles=" +
      encodeURIComponent(title),
  );
  const p = j.query && j.query.pages && j.query.pages[0];
  if (!p || !p.extract) throw new Error("none");
  let text = p.extract;
  if (text.length > TEXT_MAX) {
    const cut = text.lastIndexOf(". ", TEXT_MAX);
    text = text.slice(0, cut > TEXT_MAX * 0.6 ? cut + 1 : TEXT_MAX);
  }
  return { title: p.title, text, url: p.fullurl || "", thumb: (p.thumbnail && p.thumbnail.source) || "" };
}

export async function searchTitles(q: string) {
  const r = await fetch(API + "&list=search&srlimit=12&srprop=snippet&srsearch=" + encodeURIComponent(q));
  const j: Query = await r.json();
  return (j.query && j.query.search) || [];
}

/** Picture and short intro for one word's own page (holo card fallback). */
export async function pageCard(title: string): Promise<{ img: string; text: string }> {
  try {
    const j = await wpq(
      "prop=pageimages%7Cextracts&exintro=1&explaintext=1&exsentences=2&piprop=thumbnail&pithumbsize=500&titles=" +
        encodeURIComponent(title),
    );
    const g = j.query && j.query.pages && j.query.pages[0];
    return { img: (g && g.thumbnail && g.thumbnail.source) || "", text: (g && !g.missing && g.extract) || "" };
  } catch {
    return { img: "", text: "" };
  }
}

export type { Page, Query };
