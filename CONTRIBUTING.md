# Contributing to WikiWords

Thanks for helping! This guide covers how the code is laid out, how to run it, and the checks every
change has to pass. The visual rules are in [DESIGN.md](DESIGN.md) and the security rules are in
[SECURITY.md](SECURITY.md).

## Setup

You need **Node 22.12+** and **Python 3.12+**. pnpm is pinned in `app/package.json`
(`packageManager`), so let Corepack provide the exact version:

```sh
corepack enable
cd app
pnpm install            # also installs the git hooks (lefthook)
pip install -r ../tools/requirements.txt   # PyYAML, for the theme checker
```

## Commands

Run these from `app/`:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Local dev server with hot reload. Add `?theme=deep-space` to preview a theme. |
| `pnpm lint` | Everything that runs before a commit (see below). |
| `pnpm test` | Unit tests (Vitest, `tests/unit/`). |
| `pnpm format` | Rewrites files with Prettier. |
| `pnpm build` | Static site in `app/build/`. |
| `pnpm preview` | Serves the build. |

## Checks before check-in

`pnpm install` sets up [lefthook](../lefthook.yml) hooks:

- **pre-commit** runs `pnpm lint`.
- **pre-push** runs `pnpm test`.

`pnpm lint` runs, in order:

1. **Prettier** check (120 columns).
2. **ESLint** with zero warnings: TypeScript, Svelte, StyleX and `eslint-plugin-security` rules.
3. **`pnpm check`**: `svelte-check` and the service worker type check.
4. **Line limit** (`scripts/check-lines.js`): no source, style, config or workflow file over
   300 lines. Split it instead.
5. **Pins** (`scripts/check-pins.js`): exact dependency versions, an exact pnpm version, GitHub
   Actions pinned to a full commit SHA, Docker images pinned by digest, versioned `npx` calls and
   `==` in Python requirements.
6. **Vulnerabilities** (`scripts/check-vulns.js`): `pnpm audit` for `app/` and `deploy/`. Any
   finding fails unless it is fixed or accepted by the owner (see [SECURITY.md](SECURITY.md)).

CI runs the same steps, then OSV-Scanner and CodeQL, then tests, the build and (for releases) the
deploy. Don't skip hooks with `--no-verify`. CI will fail on the same thing anyway.

## How the code is organised

```
app/                SvelteKit app (Svelte 5 runes, TypeScript, StyleX)
  src/lib/
    components/     UI, one folder per feature, primitives in ui/
    state/          app state as rune modules (*.svelte.ts)
    board/          the canvas board engine (drawing, input, effects)
    rooms/          multiplayer client
    data/           static data (quips, packs)
    styles/         StyleX tokens
  src/service-worker/  offline support
  tests/unit/       Vitest tests
  scripts/          lint helper scripts
rooms/              Cloudflare Worker: game rooms (Durable Objects)
site/               Cloudflare Worker: serves app/build, tickets, room gateway
deploy/             pinned Wrangler used by the deploy job
themes/             community topic themes (YAML)
tools/              theme checker and bundler (Python)
security/           owner-accepted vulnerability risks
```

### Components built from components

- **Primitives** in `components/ui/` (Button, Chip, Modal, Switch...) hold no app state.
- **Feature pieces** compose primitives and read state.
- **Screens and regions** compose feature pieces.
- **`App.svelte`** composes the regions.

When a component grows past one clear job, or toward 300 lines, split out a child component. Pure
helpers go in a `.ts` file next to the component. Logic shared by several features goes in `state/`.

### Svelte 5

- Use runes: `$state`, `$derived`, `$effect`, `$props`. No stores or `export let`.
- Shared state lives in `*.svelte.ts` modules in `state/` and is changed through exported functions.
- Type every prop with an interface.
- Import with `#lib/...`.

### StyleX

- Styles go next to the component with `stylex.create` and are applied with
  `{...stylex.attrs(styles.x)}`.
- Use tokens from `styles/tokens.stylex.ts` (`c`, `font`, `space`, `bp`). Don't hard-code colours.
- A restylable component takes an `xstyle` prop and applies it last.
- In an override, give a real value. `default: null` removes the base value entirely.
- `stylex.attrs` replaces a static `class`. Merge by hand when you need both (see `ui/Modal.svelte`).
- Keyframes go in `<script module>` with `stylex.keyframes`.

### Comments

Explain *why*, not *what*. Every file starts with a one or two line comment saying what it is for.
An `eslint-disable` must say why on the same line.

## Dependencies

- Add with `pnpm add -E <pkg>@<version>` so the version is exact. The lint fails on `^` or `~`.
- New packages must be at least a day old (`minimumReleaseAge` in `pnpm-workspace.yaml`).
- Packages with install scripts must be listed in `allowBuilds`.
- Dependabot opens weekly grouped updates. Review the changelog before merging.

## Adding a theme

See [Add a theme](themes/README.md#add-a-theme). Check it with `python3 tools/themes.py check` and preview
with `pnpm dev`, then open `http://localhost:5173/?theme=your-theme`.

## Pull requests

- Branch from `main`. Keep a pull request to one change.
- Make sure `pnpm lint` and `pnpm test` pass.
- For UI changes, check phone, tablet and desktop, the light and dark board, and one theme.
- Describe what changed and how you tested it.

## Releasing

The version lives in `"version"` in `app/package.json`. Each release deploys the rooms server, then
the site, then publishes a GitHub Release with the live link. There are three ways to release:

1. **Merge a version bump (the usual way).** In the pull request, raise `"version"` (for example
   `2.0.0` to `2.1.0`). When it merges, the pipeline tags `v2.1.0` on that commit, deploys and
   publishes the release. The pull request's **Version** check shows "Merging this releases v2.1.0",
   and fails if that version is already released. Merges that leave the version alone (Dependabot,
   docs) run the checks and the build but don't deploy.
2. **The Release button.** On the Actions tab, open **Pipeline**, choose **Run workflow** from
   `main` and type a version (like `2.1.0`). It runs every stage, then tags, deploys and publishes.
   It refuses a version that already has a tag. Bump `app/package.json` to match in the next pull
   request. Left empty, the button deploys `main` without a release.
3. **By hand.** Publishing a release from **Draft a new release** with a new `v*` tag, or pushing a
   tag (`git tag v2.1.0 && git push origin v2.1.0`), still deploys it. The pipeline leaves a release
   that already exists as it is, so nothing is published twice.

The pipeline makes the tag itself, with its own token, so it doesn't need to push to `main` or get
around the branch rules.
