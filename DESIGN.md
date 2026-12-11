---
version: alpha
name: WikiWords
description: >-
  A bright, playful word search built from Wikipedia articles. Deep night-purple boards, candy
  accents, chunky display type and lots of small motion. Topic themes recolour everything at runtime.
colors:
  primary: "#ffd23f"
  on-primary: "#2a1d5c"
  background: "#1b1145"
  background-raised: "#2b1a6b"
  surface: "rgba(255, 255, 255, 0.08)"
  outline: "rgba(255, 255, 255, 0.16)"
  text: "#ffffff"
  text-muted: "#b9b0e6"
  pink: "#ff4fa3"
  cyan: "#3de0ff"
  lime: "#8cf56b"
  ink: "#2a1d5c"
  light-background: "#f4efff"
  light-surface: "rgba(255, 255, 255, 0.66)"
  light-outline: "rgba(74, 43, 176, 0.16)"
  light-text: "#2a1d5c"
  light-text-muted: "#6f63a8"
  light-link: "#0b78a6"
  light-gold: "#b07800"
typography:
  display:
    fontFamily: "Lilita One, Rubik, sans-serif"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: 0.02em
  body:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  label:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: 0.02em
  caption:
    fontFamily: "Rubik, system-ui, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0em
rounded:
  sm: 8px
  md: 12px
  lg: 18px
  pill: 99px
spacing:
  gutter: "clamp(10px, 2vw, 22px)"
  xs: 4px
  sm: 8px
  md: 12px
  lg: 18px
motion:
  quick: 120ms
  standard: 250ms
  emphasis: 400ms
  ambient: 2400ms
components:
  button-primary:
    background: primary
    text: on-primary
    rounded: pill
    typography: label
  chip:
    background: surface
    outline: outline
    rounded: pill
    typography: label
  panel:
    background: surface
    outline: outline
    rounded: lg
  modal:
    background: background-raised
    text: text
    rounded: lg
  toast:
    background: primary
    text: ink
    rounded: pill
---

# WikiWords design

## Overview

WikiWords turns any Wikipedia article into a word search. It should feel like a toy: bright, warm,
quick to respond and a little bit silly (Turk the Turtle, holo cards, confetti). It is played by kids
and families on phones, tablets and computers, so every control is large, friendly and readable.

The board is the hero. Everything else (header, words list, facts panel, footer) frames it with
frosted glass and stays out of the way. The default look is a dark night-purple board. A light board
is one tap away, and community **topic themes** (YAML files in `themes/`) can recolour the whole app
when an article matches.

## Colors

- **Primary (`#ffd23f`, "yellow")** is the one call to action per screen: the main button, the
  progress bar, focus rings and the toast. Text on it is always `on-primary` ink (`#2a1d5c`).
- **Pink, cyan and lime** are accents for found words, badges and celebration. Never use them for
  body text.
- **Surfaces** are translucent white over the board (`surface`, `outline`), so a theme's background
  always shows through.
- **Dialogs are always dark**, even on the light board. The `modal-tokens` class pins their colours.
- **Light board** swaps the variables in `app.css` (`light-*` above), with dark gold in place of
  yellow so text stays readable.

How the tokens work in code:

1. `app/src/app.css` defines every colour as a CSS variable in the `tokens` layer, plus the
   light-board and modal overrides.
2. `app/src/lib/styles/tokens.stylex.ts` exposes them to StyleX as constants (`c.accent`,
   `c.panel`...). These are `var(--...)` references, never raw hex, so a runtime theme restyles every
   component without rebuilding.
3. `app/src/lib/themes.ts` writes a matched theme's colours onto `:root` (and the `--th-*` variables
   for the header, footer and toast).

A theme must pass `python3 tools/themes.py check`, which enforces contrast between letters, text and
their backgrounds.

## Typography

- **Lilita One** is the display face: the logo, screen titles, the win screen and buttons that shout.
  Use it sparingly.
- **Rubik** is everything else. 16px body, 13–14px for labels and chips, 12px for captions and
  credits.
- Board letters are drawn on the canvas, sized to the cell, in Rubik bold.
- Never set text smaller than 12px. Prefer weight and colour over size for hierarchy.

## Layout

- The page is a three-row grid: header, play area, footer (`body` in `app.css`). Nothing scrolls the
  page itself; lists scroll inside their panels.
- Breakpoints live in `tokens.stylex.ts` (`bp`) and match the old single-file app exactly:
  - `mobile` (portrait or under 700px): words and actions dock in a bottom sheet that peeks above the
    footer.
  - `drawer` (under 1100px): the facts panel becomes a slide-in drawer.
  - `small`, `tiny`, `narrowModal`, `tabletPortrait`, `standalone` for finer adjustments.
- The page gutter is `space.gutter` (`clamp(10px, 2vw, 22px)`). Respect safe-area insets.

## Elevation & Depth

Depth comes from translucency and blur, not heavy shadows. The header and footer are frosted glass
(`c.glass`, a 72% mix of the background). Panels are one translucent step above the board. Modals
sit on a dimmed backdrop. The holo card and confetti are the only things allowed big glows and
shadows, because they are the reward.

## Shapes

Everything is rounded and soft. Buttons and chips are pills (`99px`). Panels, modals and cards use
`18px` (`space.radius`). Small tiles use `12px`. Icons sit in circles. No sharp corners.

## Motion & Micro-interaction

- Small feedback is quick: 100–120ms presses, 200–250ms hovers and toggles.
- Arrivals are 300–400ms with an overshoot (letters fly in, hop and ripple; cards spin in).
- Ambient loops (holo shimmer, Turk bobbing) run about 2.4s.
- Every animation is turned off under `prefers-reduced-motion` (the reset in `app.css`), and the
  speed-lines card effect can be switched off in the effects picker.
- Animate `transform` and `opacity`. Keyframes are `stylex.keyframes` in `<script module>`.

## Voice & Content Strategy

Friendly, short and encouraging, suitable for all ages. Celebrate finds ("You spotted ALDRIN!"),
never scold. Use emoji as seasoning, not as the message. Always credit Wikipedia and link to the
source article, and gently invite people to support it. Theme messages follow the same rules
(`themes/` rules in the README).

## Components

The UI is built from **components composed into components**. Each folder under
`app/src/lib/components/` is one feature, and primitives live in `ui/`:

| Layer | Examples | Rule |
| --- | --- | --- |
| Primitives (`ui/`) | `Button`, `Chip`, `Pill`, `Switch`, `Modal`, `ModalTitle`, `ProgressBar`, `Icon` | No app state. Props plus an `xstyle` override. |
| Feature pieces | `SavedChip`, `ResultRow`, `PlayerRow`, `FactItem`, `ActionButton` | Compose primitives. Read state, call actions. |
| Screens and regions | `SetupScreen`, `DownloadsScreen`, `RoomScreen`, `WinScreen`, `Footer`, `SidePanel` | Compose feature pieces. |
| App | `App.svelte` | Wires the regions and modals together. |

Conventions:

- Styles are StyleX, declared next to the component with `stylex.create`, applied with
  `{...stylex.attrs(...)}`. Shared tokens come from `tokens.stylex.ts`.
- A component that can be restyled takes an `xstyle` prop and merges it last.
- An override sets an explicit value, never `default: null`, because `null` deletes the base value.
- `stylex.attrs` replaces a static `class`. If an element needs both, merge them by hand
  (see `Modal.svelte`).
- Keep element ids that tests and the rooms suite use (`mpBtn`, `mpHost`, `resBox`...).

## Do's and Don'ts

- **Do** use token constants (`c.*`, `font.*`, `space.*`, `bp.*`) instead of raw colours and media
  queries.
- **Do** keep one primary (yellow) action per screen.
- **Do** keep every file under 300 lines by splitting into smaller components.
- **Do** test new colours on the light board, the dark board and a theme.
- **Don't** hard-code hex in components, except ink and night, which never change.
- **Don't** add shadows or glows to ordinary UI.
- **Don't** animate layout properties or ignore reduced motion.
- **Don't** copy logos, art, fonts or characters from games or brands into themes.
