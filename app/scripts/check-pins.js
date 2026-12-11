// Fails on anything that could change under us without a reviewed commit:
//  - package.json dependencies that aren't exact versions (no ^, ~, ranges, tags or links)
//  - a packageManager that isn't an exact pnpm version
//  - GitHub Actions not pinned to a full commit SHA, or Docker images without a digest
//  - `npx` running a package without an exact version
//  - Python requirements without ==
import { finish, read, repoFiles } from "./repo.js";

const EXACT = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const problems = [];
const files = repoFiles();

for (const f of files.filter(f => /(^|\/)package\.json$/.test(f) && !f.includes("node_modules/"))) {
  const pkg = JSON.parse(read(f));
  for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"])
    for (const [name, v] of Object.entries(pkg[field] || {}))
      if (!EXACT.test(v)) problems.push(`${f}: ${field}.${name} is "${v}". Use an exact version like "1.2.3".`);
  if (!/^pnpm@\d+\.\d+\.\d+(\+sha\d+\.[0-9a-f]+)?$/.test(pkg.packageManager || ""))
    problems.push(`${f}: "packageManager" must be an exact pnpm version, like "pnpm@12.29.0".`);
}

for (const f of files.filter(f => /^\.github\/(workflows|actions)\/.+\.ya?ml$/.test(f))) {
  read(f)
    .split("\n")
    .forEach((line, i) => {
      const at = `${f}:${i + 1}`;
      const uses = /^\s*-?\s*uses:\s*["']?([^\s"'#]+)/.exec(line);
      if (uses) {
        const ref = uses[1];
        if (ref.startsWith("./")) return;
        if (ref.startsWith("docker://")) {
          if (!/@sha256:[0-9a-f]{64}$/.test(ref)) problems.push(`${at}: pin the image by digest (…@sha256:…): ${ref}`);
        } else if (!/@[0-9a-f]{40}$/.test(ref)) problems.push(`${at}: pin the action to a full commit SHA: ${ref}`);
      }
      for (const m of line.matchAll(/\bnpx\s+(?:--yes\s+|-y\s+)?([^\s]+)/g))
        if (!/@\d+\.\d+\.\d+$/.test(m[1])) problems.push(`${at}: npx needs an exact version (name@1.2.3): ${m[1]}`);
    });
}

for (const f of files.filter(f => /(^|\/)requirements[^/]*\.txt$/.test(f)))
  read(f)
    .split("\n")
    .forEach((line, i) => {
      const req = line.replace(/#.*/, "").trim();
      if (req && !/^[A-Za-z0-9._-]+(\[[^\]]+\])?==[0-9][^\s;]*(\s*;.*)?(\s+--hash=\S+)*$/.test(req))
        problems.push(`${f}:${i + 1}: pin with == (like "pyyaml==6.0.3"): ${req}`);
    });

finish("Pins", problems, "every dependency, action and tool is pinned to an exact version");
