# WikiWords architecture

How the pieces fit together. For the visual system see [DESIGN.md](DESIGN.md), for what the game
does see [FEATURES.md](FEATURES.md), and for day-to-day work see [CONTRIBUTING.md](CONTRIBUTING.md).

## The big picture

```
 Player's browser                         Cloudflare                       Wikipedia
┌───────────────────────────┐   HTTPS   ┌──────────────────────────┐
│ WikiWords app (static)    │──────────▶│ site Worker (public)     │
│  Svelte 5 + StyleX        │           │  serves app/build        │
│  service worker (offline) │  /ticket  │  /ticket  signed tickets │
│  IndexedDB saved topics   │──────────▶│  /room/*  origin, ticket │
│                           │  WebSocket│           and rate checks│
│                           │◀─────────▶│      │ service binding   │
└─────────────┬─────────────┘           │      ▼                   │
              │                         │ rooms Worker (private)   │
              │                         │  one Durable Object      │
              │                         │  per room, ≤ 20 players  │
              │                         └──────────────────────────┘
              │  api.php (CORS)                                        ┌──────────────┐
              └───────────────────────────────────────────────────────▶│ wikipedia.org│
                                                                       │ wikimedia.org│
                                                                       └──────────────┘
```

- The app is a **static site**. There is no app server and no database. Articles are fetched from
  Wikipedia's API straight from the browser.
- The **site Worker** (`site/`) serves the build and is the only public door to multiplayer.
- The **rooms Worker** (`rooms/`) has no public address. It relays messages between a room's host and
  guests through one Durable Object per room.

## The app (`app/`)

SvelteKit with `adapter-static` (SSR off, prerendered shell). Svelte 5 runes for state, TypeScript
throughout, StyleX for styles.

```
src/
  app.html, app.css        page shell, CSS reset and colour variables
  routes/                  one page that mounts App.svelte
  lib/
    App.svelte             composes the regions and dialogs, starts the subsystems
    components/            UI, one folder per feature (see below)
    state/                 rune state modules (*.svelte.ts): game, setup, ui, theme, rooms...
    board/                 canvas engine: layout, drawing, input, zoom, effects
    rooms/                 WebSocket connection and room protocol client
    words.ts, puzzle.ts    picking words from an article and building the grid
    wiki.ts                Wikipedia API calls
    library.ts             saved topics in IndexedDB
    themes.ts              matching and applying topic themes
    data/                  quips, packs and other static data
    styles/                StyleX tokens
  service-worker/          offline caching
```

### Components built from components

Each folder under `components/` is one feature. Small primitives in `ui/` (Button, Chip, Modal,
Switch...) hold no state. Feature pieces compose them and read state. Screens and regions compose
feature pieces, and `App.svelte` composes the regions. No file is over 300 lines.

### State

State lives in `state/*.svelte.ts` modules as `$state` objects, changed only through the functions
each module exports. Components read state directly and call those functions. `game` is the current
puzzle, `ui` is what's open, `setup` is the New puzzle screen, `theme` is the active theme, and
`rooms/` is multiplayer.

### The board

The letters are not DOM elements. `board/` draws the whole page-wide dot grid and the letters on one
`<canvas>` with `requestAnimationFrame`, and handles drag-to-select, pinch and wheel zoom itself.
`Board.svelte` only provides an invisible square that the engine lays the grid into.

### Making a puzzle

1. `wiki.ts` fetches the article text, summary and thumbnail.
2. `words.ts` extracts candidate names and terms and pairs each with a fact sentence.
3. The player reviews the list, then `puzzle.ts` places the words (directions depend on difficulty).
4. `pictures.svelte.ts` looks up which words have a Wikipedia picture (the ✦ rare words).
5. The topic is saved to IndexedDB with its facts so it can be replayed offline.

### Themes

`themes/*.yaml` are validated by `tools/themes.py check` and bundled at build time by a Vite plugin
as `virtual:themes`. At runtime `themes.ts` matches the article title and writes the theme's colours
onto `:root` CSS variables, which every StyleX style reads.

### Offline

The service worker precaches the app shell and serves it network-first. Wikipedia API responses are
cached network-first, and pictures from `upload.wikimedia.org` cache-first. Pages can ask it to save a
topic's pictures for offline use. `version.json` is never cached, so the update banner can spot a new
release.

## Multiplayer

1. The page asks the site Worker for `/ticket`, a signed ticket valid for 2 minutes.
2. It opens a WebSocket to `/room/CODE?role=host|guest&t=TICKET`.
3. The site Worker checks the origin, the ticket and per-address limits (10 rooms created and 60 joins
   a minute), then hands the socket to the rooms Worker over a service binding.
4. The room's Durable Object relays frames: guests send to the host, the host sends to one guest or
   everyone. The host's browser runs the game rules (co-op, race or teams) and is the source of
   truth.

## Build and release

One GitHub Actions pipeline, each stage gating the next:

**Preflight and security scan** (format, lint, types, 300-line limit, pins, `pnpm audit`, theme
check, OSV-Scanner, CodeQL) → **Test** (Vitest) → **Build** (static site, version stamped) →
**Deploy** (rooms Worker, then site Worker; only on a `v*` tag or a manual run) → **GitHub Release**.

See [SECURITY.md](SECURITY.md) for the scanning and acceptance policy.
