/* Design tokens for StyleX styles. Colours point at CSS variables (set in app.css, and swapped at
   runtime by light/dark mode and by community topic themes), so a theme restyles every component
   without touching StyleX. See DESIGN.md. */
import * as stylex from "@stylexjs/stylex";

export const c = stylex.defineConsts({
  bg: "var(--bg)",
  text: "var(--text)",
  mute: "var(--mute)",
  panel: "var(--panel)",
  line: "var(--panel-line)",
  chip: "var(--chipbg)",
  link: "var(--link)",
  drawer: "var(--drawer, #2a1a6a)",
  accent: "var(--yellow)",
  onAccent: "var(--on-accent, #2a1d5c)",
  pink: "var(--pink)",
  cyan: "var(--cyan)",
  lime: "var(--lime)",
  /** dark gold on light boards, yellow on dark ones */
  gold: "var(--gold, var(--yellow))",
  star: "var(--star, var(--yellow))",
  ink: "#2a1d5c",
  night: "#1b1145",
  /** frosted glass for the header and footer */
  glass: "color-mix(in srgb, var(--bg) 72%, transparent)",
  icoAccent: "var(--accent-ico, #c9b8ff)",
  // theme overrides for the header, footer and toast (fall back to the normal look)
  headBg: "var(--th-head, color-mix(in srgb, var(--bg) 72%, transparent))",
  headText: "var(--th-head-text, inherit)",
  logo: "var(--th-logo, var(--yellow))",
  footBg: "var(--th-foot, color-mix(in srgb, var(--bg) 72%, transparent))",
  footText: "var(--th-foot-text, var(--mute))",
  footLink: "var(--th-foot-link, var(--link))",
  toastBg: "var(--th-toast, var(--yellow))",
  toastText: "var(--th-toast-text, #2a1d5c)",
});

export const font = stylex.defineConsts({
  display: '"Lilita One", "Rubik Variable", Rubik, sans-serif',
  body: '"Rubik Variable", Rubik, system-ui, sans-serif',
});

export const space = stylex.defineConsts({
  /** page gutter */
  gutter: "clamp(10px, 2vw, 22px)",
  radius: "18px",
});

/* Layout breakpoints (the same ones the single-file app used) */
export const bp = stylex.defineConsts({
  /** phones and portrait screens: words and actions dock at the bottom */
  mobile: "@media (max-aspect-ratio: 1/1), (max-width: 700px)",
  /** the facts panel becomes a drawer */
  drawer: "@media (max-width: 1099px)",
  small: "@media (max-width: 420px)",
  tiny: "@media (max-width: 380px)",
  narrowModal: "@media (max-width: 520px)",
  tabletPortrait: "@media (min-width: 600px) and (max-aspect-ratio: 1/1)",
  standalone: "@media (display-mode: standalone), (display-mode: fullscreen)",
  reduced: "@media (prefers-reduced-motion: reduce)",
});
