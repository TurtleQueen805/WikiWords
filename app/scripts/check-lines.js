// Fails when any source file in the repo is over 300 lines. Small files keep components
// focused: split a file that grows past the limit (see CONTRIBUTING.md).
import { existsSync } from "node:fs";
import { finish, read, repoFiles, ROOT } from "./repo.js";

const MAX = 300;
const SOURCE = /\.(svelte|ts|js|mjs|cjs|css|html|py|ya?ml|toml|sh)$/;
const SKIP = /(^|\/)(pnpm-lock\.yaml|package-lock\.json)$/;

const files = repoFiles().filter(f => SOURCE.test(f) && !SKIP.test(f) && existsSync(ROOT + f));
const problems = files
  .map(f => ({ f, n: read(f).split("\n").length - (read(f).endsWith("\n") ? 1 : 0) }))
  .filter(x => x.n > MAX)
  .map(x => `${x.f} has ${x.n} lines (limit ${MAX}). Split it into smaller pieces.`);

finish("Line limit", problems, `${files.length} files, all ${MAX} lines or fewer`);
