/* Shared shapes. The saved game (localStorage "wikiwords1") keeps the same fields as the
   single-file app, so games saved before the rewrite still load. */

export type Article = { title: string; text: string; url?: string; thumb?: string };

export type Info = { summary: string; facts: Record<string, string>; url: string; thumb: string };

export type Placed = { show: string; w: string; cells: number[]; color: string };

export type SavedGame = {
  info: Info | null;
  title: string;
  count: number;
  cand: string[];
  sel: string[];
  N: number;
  grid: string[][];
  placed: Placed[];
  found: string[];
  elapsed: number;
  hints: number;
  shown: boolean;
  done: boolean;
  noTheme?: boolean;
  seed?: number;
  level?: number;
};

export type Theme = {
  id: string;
  name: string;
  author?: string;
  icon: string;
  description?: string;
  match: { titles: string[]; words: string[] };
  mode?: "dark" | "light";
  colors: {
    background: string;
    glow?: string[];
    dots?: string;
    cells?: string;
    letter: string;
    found_letter?: string;
    selection?: string;
    hint?: string;
    text?: string;
    muted?: string;
    panel?: string;
    accent?: string;
    words?: string[];
  };
  header?: { background?: string; text?: string; logo?: string };
  footer?: { background?: string; text?: string; link?: string };
  notifications?: { background?: string; text?: string; found?: string[]; win?: string };
  icons?: { found?: string; win?: string; hint?: string };
};

/** A saved topic in IndexedDB ("wikiwords" database, "topics" store). */
export type TopicRecord = {
  key: string;
  title: string;
  text: string;
  url: string;
  thumb: string;
  pics: Record<string, string>;
  picsV: number;
  pinned: boolean;
  savedAt: number;
  lastPlayed: number;
};
