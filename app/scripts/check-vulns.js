// Vulnerability scan: `pnpm audit` for every pnpm project in the repo. Every finding must be
// fixed, or accepted by the owner in security/accepted-risks.yaml with a reason, a plan and a
// revisit date. An acceptance that has passed its revisit date fails the scan again.
// `--osv-config FILE` also writes the acceptances in OSV-Scanner's format for CI (see SECURITY.md).
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import { finish, read, ROOT } from "./repo.js";

const PROJECTS = ["app", "deploy"];
const RISKS = "security/accepted-risks.yaml";
const MAX_DAYS = 90;
const today = new Date().toISOString().slice(0, 10);
const problems = [];

/** @typedef {{ id: string, package: string, reason: string, plan: string, accepted_by: string, accepted_on: string, revisit_by: string }} Risk */
const file = parse(read(RISKS)) || {};
/** @type {Risk[]} */
const accepted = file.accepted || [];
for (const r of accepted) {
  const missing = ["id", "package", "reason", "plan", "accepted_by", "accepted_on", "revisit_by"].filter(k => !r[k]);
  if (missing.length) problems.push(`${RISKS}: ${r.id || "an entry"} is missing ${missing.join(", ")}`);
  if (r.accepted_by !== file.owner) problems.push(`${RISKS}: ${r.id} must be accepted by the owner (${file.owner})`);
  const days = (Date.parse(String(r.revisit_by)) - Date.parse(String(r.accepted_on))) / 864e5;
  if (!(days > 0 && days <= MAX_DAYS))
    problems.push(`${RISKS}: ${r.id} needs a revisit_by date within ${MAX_DAYS} days`);
  if (String(r.revisit_by) < today)
    problems.push(`${RISKS}: ${r.id} was due for review on ${r.revisit_by}. Fix it or renew it`);
}

// the pnpm running this script (a JS file or a native binary), or the one on PATH
const pnpmPath = process.env.npm_execpath || "pnpm";
const [cmd, pre] = /\.[cm]?js$/.test(pnpmPath) ? [process.execPath, [pnpmPath]] : [pnpmPath, []];
let found = 0;
for (const dir of PROJECTS.filter(d => existsSync(`${ROOT}${d}/pnpm-lock.yaml`))) {
  let out;
  try {
    out = execFileSync(cmd, [...pre, "audit", "--json"], { cwd: ROOT + dir, encoding: "utf8" });
  } catch (e) {
    out = /** @type {{ stdout?: string }} */ (e).stdout || ""; // audit exits non-zero when it finds something
  }
  let report;
  try {
    report = JSON.parse(out);
  } catch {
    problems.push(`${dir}: couldn't run pnpm audit (offline?). The scan has to run before check-in.`);
    continue;
  }
  for (const adv of Object.values(report.advisories || {})) {
    found++;
    const ids = [adv.github_advisory_id, ...(adv.cves || [])].filter(Boolean);
    const ok = accepted.find(r => ids.includes(r.id) && String(r.revisit_by) >= today);
    if (!ok)
      problems.push(
        `${dir}: ${adv.module_name} ${adv.findings?.[0]?.version || ""} has ${adv.severity} ${ids[0] || adv.id}: ${adv.title}. ` +
          `Upgrade it, or ask the owner to accept it in ${RISKS}.`,
      );
  }
}

const osvAt = process.argv.indexOf("--osv-config");
if (osvAt > 0) {
  const toml = accepted
    .map(
      r =>
        `[[IgnoredVulns]]\nid = ${JSON.stringify(r.id)}\nignoreUntil = ${r.revisit_by}T00:00:00Z\nreason = ${JSON.stringify(`${r.reason} Plan: ${r.plan}`)}\n`,
    )
    .join("\n");
  writeFileSync(process.argv[osvAt + 1], toml);
}

finish(
  "Vulnerabilities",
  problems,
  `no open findings (${found} found, all accepted; ${accepted.length} acceptance${accepted.length === 1 ? "" : "s"} on file)`,
);
