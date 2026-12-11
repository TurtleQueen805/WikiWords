/// <reference types="vitest/config" />
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import stylex from "@stylexjs/unplugin";
import { defineConfig, type Plugin } from "vite";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

/* Community themes: themes/*.yaml are checked and exported by tools/themes.py (the same
   validator the pull request check runs), then bundled as `virtual:themes`. A build fails if
   any theme fails the check. `pnpm dev` without Python/PyYAML just runs with no themes. */
function themes(): Plugin {
  const id = "virtual:themes",
    resolved = "\0" + id;
  let building = false;
  return {
    name: "wikiwords-themes",
    configResolved(c) {
      building = c.command === "build";
    },
    resolveId(x) {
      return x === id ? resolved : undefined;
    },
    load(x) {
      if (x !== resolved) return;
      const py = process.env.THEMES_PYTHON || "python3";
      for (const f of themeFiles()) this.addWatchFile(f);
      try {
        const json = execFileSync(py, ["tools/themes.py", "json"], {
          cwd: ROOT,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        });
        JSON.parse(json);
        return `export default ${json};`;
      } catch (e) {
        const err = e as { stdout?: string; stderr?: string; message: string };
        const why = [err.stdout, err.stderr].filter(Boolean).join("\n") || err.message;
        if (building) throw new Error("Themes failed the check (python3 tools/themes.py check):\n" + why, { cause: e });
        this.warn("Running without themes: " + why.split("\n")[0]);
        return "export default [];";
      }
    },
  };
}
function themeFiles(): string[] {
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a fixed folder in this repo
    return readdirSync(ROOT + "themes")
      .filter(f => f.endsWith(".yaml"))
      .map(f => ROOT + "themes/" + f);
  } catch {
    return [];
  }
}

// The rooms server isn't part of `vite dev`. Run the two Workers with wrangler (see site/README.md)
// and these paths are passed through to it.
const WORKER = process.env.WORKER_URL || "http://localhost:8787";

export default defineConfig({
  // unit tests (pnpm test): plain logic, no browser
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node" },
  plugins: [
    sveltekit({
      // a static site: build/ is what the front door Worker (site/) serves
      adapter: adapter({ pages: "build", assets: "build", strict: true }),
      compilerOptions: { runes: true },
      paths: { relative: true },
      // Content Security Policy, written into the page as a <meta> tag with a hash for SvelteKit's
      // own start-up script. Scripts, styles and fonts may only come from this site. Pictures and
      // data may come from any https address (in practice Wikipedia and Wikimedia; the service
      // worker and the code only ask for those). The headers a <meta> tag can't set are in
      // static/_headers.
      csp: {
        mode: "hash",
        directives: {
          "default-src": ["self"],
          "script-src": ["self"],
          "style-src": ["self"],
          "style-src-attr": ["unsafe-inline"], // Svelte sets style="" on elements
          "img-src": ["self", "data:", "blob:", "https:"],
          "font-src": ["self"],
          "connect-src": ["self", "https:"],
          "worker-src": ["self"],
          "manifest-src": ["self"],
          "object-src": ["none"],
          "base-uri": ["self"],
          "form-action": ["self"],
        },
      },
      // registered by the app itself (src/lib/state/offline.svelte.ts), like before
      serviceWorker: { register: false },
    }),
    {
      // StyleX layers sit after app.css's reset and tokens layers, so components win
      ...stylex.vite({ useCSSLayers: { before: ["reset", "tokens"] } }),
      enforce: undefined,
    },
    themes(),
  ],
  // Keep fonts as files: the security policy (csp above) only allows fonts from this site, and
  // Vite would otherwise inline the small ones as data: URLs.
  build: { assetsInlineLimit: file => (/\.woff2?$/.test(file) ? false : undefined) },
  server: {
    proxy: {
      "/ticket": WORKER,
      "/test": WORKER,
      "/echo": { target: WORKER, ws: true },
      "/room": { target: WORKER, ws: true },
    },
  },
});
