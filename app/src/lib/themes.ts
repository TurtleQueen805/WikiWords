/* Community topic themes. The themes/*.yaml files are checked and bundled by tools/themes.py at
   build time (see vite.config.ts). Themes are plain data (colours, short texts, emoji); nothing in
   them is run as code or loaded from elsewhere. */
import THEMES from "virtual:themes";
import type { Theme } from "./types";
import { reEsc } from "./util";

export { THEMES };
// ?theme=deep-space previews a theme on any article
export const PREVIEW_THEME =
  typeof location !== "undefined" ? (location.search.match(/[?&]theme=([a-z0-9-]+)/) || [])[1] || null : null;

/** An exact title match wins; otherwise the longest whole-word match in the title (plural ok). */
export function themeFor(title: string): Theme | null {
  if (PREVIEW_THEME) {
    const f = THEMES.find(t => t.id === PREVIEW_THEME);
    if (f) return f;
  }
  if (!title) return null;
  const t = title.toLowerCase().trim();
  const exact = THEMES.find(x => x.match.titles.includes(t));
  if (exact) return exact;
  let best: Theme | null = null,
    len = 0;
  for (const x of THEMES)
    for (const w of x.match.words)
      // eslint-disable-next-line security/detect-non-literal-regexp -- built from reEsc()-escaped text, so it matches literally
      if (w.length > len && new RegExp("(^|[^a-z0-9])" + reEsc(w) + "(e?s)?($|[^a-z0-9])").test(t)) {
        best = x;
        len = w.length;
      }
  return best;
}
