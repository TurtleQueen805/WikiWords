/* The active topic theme (if the article has one) and the colours that follow from it. */
import { COLORS, PRAISE } from "../constants";
import { themeFor } from "../themes";
import type { Placed, Theme } from "../types";
import { game } from "./game.svelte";
import { prefs } from "./prefs.svelte";

/** Canvas colours for the board */
export type BoardColors = {
  base: string;
  g1: string;
  g2: string | null;
  dot: string;
  led: string;
  ink: string;
  sel: string;
  found: string;
  hint: string;
};
const TH: Record<"dark" | "light", BoardColors> = {
  dark: {
    base: "#1b1145",
    g1: "#4a2bb0",
    g2: "#7a1f7a",
    dot: "rgba(255,255,255,.16)",
    led: "rgba(255,255,255,.07)",
    ink: "#f5f0ff",
    sel: "rgba(255,79,163,.55)",
    found: "#1b1145",
    hint: "#ff4fa3",
  },
  light: {
    base: "#f4efff",
    g1: "#d6c8ff",
    g2: "#ffd1ec",
    dot: "rgba(74,43,176,.16)",
    led: "rgba(74,43,176,.075)",
    ink: "#2a1d5c",
    sel: "rgba(255,79,163,.45)",
    found: "#1b1145",
    hint: "#ff4fa3",
  },
};

class ThemeState {
  /** the theme that matches this topic, even if switched off */
  found: Theme | null = $derived(themeFor(game.title));
  /** the theme in use, or null */
  active: Theme | null = $derived(this.found && !game.noTheme ? this.found : null);
  /** dark board? A theme decides; otherwise the player's light/dark choice */
  dark: boolean = $derived(this.active ? this.active.mode !== "light" : prefs.dark);
  board: BoardColors = $derived.by(() => {
    const t = this.active;
    const base = this.dark ? TH.dark : TH.light;
    if (!t) return base;
    const c = t.colors;
    return {
      base: c.background,
      g1: (c.glow || [])[0] || c.background,
      g2: (c.glow || [])[1] || null,
      dot: c.dots || base.dot,
      led: c.cells || base.led,
      ink: c.letter,
      sel: c.selection || base.sel,
      found: c.found_letter || base.found,
      hint: c.hint || base.hint,
    };
  });
  /** CSS variables a theme sets on the page (the stylesheet and StyleX styles read these) */
  vars: Record<string, string> = $derived.by(() => {
    const t = this.active;
    if (!t) return {};
    const c = t.colors,
      h = t.header || {},
      f = t.footer || {},
      n = t.notifications || {};
    const text = c.text || c.letter;
    const out: Record<string, string> = {};
    const set = (k: string, v: string | undefined) => {
      if (v) out[k] = v;
    };
    set("--bg", c.background);
    set("--drawer", c.background);
    set("--text", text);
    set("--mute", c.muted);
    set("--panel", c.panel);
    set("--panel-line", text + "29");
    set("--chipbg", text + "1a");
    set("--yellow", c.accent);
    if (c.accent) {
      const v = parseInt(c.accent.slice(1), 16),
        L = (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255;
      set("--on-accent", L > 0.6 ? "#1b1145" : "#ffffff");
    }
    set("--link", c.accent);
    set("--go-shadow", "rgba(0,0,0,.28)");
    set("--th-head", h.background);
    set("--th-head-text", h.text);
    set("--th-logo", h.logo);
    set("--th-foot", f.background);
    set("--th-foot-text", f.text);
    set("--th-foot-link", f.link);
    set("--th-toast", n.background);
    set("--th-toast-text", n.text);
    return out;
  });
}
export const theme = new ThemeState();

/** a word's highlight colour: the theme's own palette if it has one */
export function pc(p: Pick<Placed, "color">) {
  const w = theme.active && theme.active.colors.words;
  if (!w) return p.color;
  const i = COLORS.indexOf(p.color);
  return i < 0 ? p.color : w[i % w.length];
}
/** an emoji for messages, from the theme if it has one */
export const ico = (k: "found" | "hint" | "win", d: string) =>
  (theme.active && theme.active.icons && theme.active.icons[k]) || d;
export const wordColors = () => (theme.active && theme.active.colors.words) || COLORS;

export function praise(w: string) {
  const t = theme.active,
    n = t && t.notifications;
  if (t && n && n.found)
    return (
      n.found[(Math.random() * n.found.length) | 0].replace(/\{word\}/gi, w) +
      (t.icons && t.icons.found ? " " + t.icons.found : "")
    );
  return `${PRAISE[(Math.random() * PRAISE.length) | 0]} ${w}`;
}
