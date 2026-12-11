// Shared helpers for the repo checks in this folder.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** the repository root (one level up from app/) */
export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** every file git knows about or would add (tracked, plus untracked files that aren't ignored) */
export function repoFiles() {
  const out = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: ROOT, encoding: "utf8" });
  return out.split("\0").filter(Boolean);
}

export const read = (/** @type {string} */ rel) => readFileSync(ROOT + rel, "utf8");

/** Print the problems and exit 1, or print the all-clear. */
export function finish(/** @type {string} */ name, /** @type {string[]} */ problems, /** @type {string} */ ok) {
  if (problems.length) {
    console.error(`✗ ${name}: ${problems.length} problem${problems.length > 1 ? "s" : ""}`);
    for (const p of problems) console.error("  - " + p);
    process.exit(1);
  }
  console.warn(`✓ ${name}: ${ok}`);
}
