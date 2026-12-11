# Security policy

## Reporting a vulnerability

Please report security problems privately through GitHub: **Security → Report a vulnerability** on
this repository. Don't open a public issue. You'll get a reply within a week. Once a fix ships, we
credit you in the release notes unless you'd rather stay anonymous.

## The rule: every finding is fixed or accepted by the owner

Vulnerability scans run on every commit (the pre-commit hook), every pull request and every release.
**Any finding fails the check** until one of two things happens:

1. **It is fixed**: upgrade, replace or remove the dependency, or change the code.
2. **The owner accepts it for now**, with a written reason and a plan to deal with it, in
   [`security/accepted-risks.yaml`](security/accepted-risks.yaml).

An acceptance is a deferral, not a waiver:

- Only the owner listed in the file (`owner:`) can accept. `accepted_by` must match, and
  [CODEOWNERS](.github/CODEOWNERS) requires the owner's review for any change to `security/`.
- Each entry needs `id`, `package`, `reason` (why it is acceptable today), `plan` (what will be done
  and when, ideally with an issue link), `accepted_by`, `accepted_on` and `revisit_by`.
- `revisit_by` can be at most **90 days** after `accepted_on`. After that date the scan fails again
  until the finding is fixed or the owner renews it with a fresh reason.
- Entries are removed once the fix lands.

`app/scripts/check-vulns.js` enforces all of this. It also feeds the same acceptances to OSV-Scanner
in CI, so both scanners agree.

## What is scanned

| Scan                       | What it covers                                                              | Where it runs            |
| -------------------------- | --------------------------------------------------------------------------- | ------------------------ |
| `pnpm audit`               | npm advisories for `app/` and `deploy/` lockfiles                           | pre-commit, CI preflight |
| OSV-Scanner                | `app/` and `deploy/` lockfiles and `tools/requirements.txt` against osv.dev | CI preflight             |
| CodeQL (security-extended) | JavaScript/TypeScript, Python and the workflows themselves                  | CI, and weekly           |
| `eslint-plugin-security`   | risky code patterns (eval, unsafe regex, injection)                         | pre-commit, CI preflight |
| Theme checker              | theme files hold only data: no links, markup or code                        | CI preflight             |
| Dependabot                 | security updates and weekly version updates                                 | GitHub                   |

## Supply chain rules

These are checked by `app/scripts/check-pins.js` and the pnpm settings:

- **Exact versions** for every npm dependency (no `^` or `~`), and `==` for Python.
- **An exact pnpm version** in `packageManager`, installed with `--frozen-lockfile`.
- **GitHub Actions pinned to full commit SHAs**, with the version in a comment. Docker images pinned
  by digest. `npx` calls name an exact version.
- **New releases wait a day** (`minimumReleaseAge: 1440`) before pnpm will install them, which
  avoids most hijacked-package releases.
- **Install scripts are off** unless a package is listed in `allowBuilds`.
- **Least privilege in CI**: workflows default to `contents: read`. Only the jobs that need more ask
  for it. Cloudflare secrets are only used in the deploy job.

## Runtime protections

- The site has no accounts and no tracking. Saved games stay on the device.
- A Content Security Policy (in `app/vite.config.ts`) lets the page take scripts, styles and fonts
  only from this site. Pictures and data must come over https (the code only asks Wikipedia and
  Wikimedia). Inline scripts are blocked except SvelteKit's start-up script, which is allowed by
  hash. `app/static/_headers` adds the headers a page can't set for itself (no framing, no MIME
  sniffing, a strict referrer and no camera, microphone or location).
- Fonts are bundled with the site (Fontsource packages), so no request goes to Google or any other
  third party besides Wikipedia.
- Wikipedia text is shown as text; HTML from search results is stripped with `DOMParser` before use.
- Themes are data only and are validated before they are bundled.
- Room codes are six random letters (64 million possibilities, no vowels so they can't spell words).
  By default a bouncer holds each guest at the door, seeing nothing of the room, until the host
  lets them in.
- Multiplayer rooms need a short-lived signed ticket, check the request origin and rate-limit by
  address (see `site/README.md`).
