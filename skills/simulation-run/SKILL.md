---
name: simulation-run
description: Run the GeoFS EFI simulation test harness (live-dummy) against the deployed official GeoFS v4 (the standard check) or the offline mock fallback, including CI equivalents, flags, and artifact locations. Use whenever verifying the extension end-to-end before finishing a change.
---

# Simulation run

The harness is `scripts/geofs-live-dummy.mjs` — a zero-dependency CDP client that
really drives a Chromium browser, injects `dist/index.user.js` plus the test kits,
and saves a report + screenshots to `artifacts/live-dummy/<ts>/` on every run,
including failures and Ctrl+C interruptions.

## Standard check — live-dummy against the deployed official GeoFS v4

Do this before finishing ANY change. CI (`.github/workflows/simulation.yml`,
job **live-suite**) runs the same command on every push/PR:

```sh
npm ci
npm run build                                   # dist/index.user.js must exist
node scripts/geofs-live-dummy.mjs --url "https://www.geo-fs.com/geofs.php?v=4" \
  --launch auto --with-pilot --aircraft all \
  --user-agent "GeoFS-Experimental-Fi/1.0 (+https://github.com/Ferhatduran55/geofs-experimental-fi)"
```

`--launch auto` finds Brave/Chrome/Edge — never force a window; runs are headless
by default. The mock page is NOT the gate: use it only where geo-fs.com is
unreachable (offline sandboxes) or for quick local iteration, and never present
a mock-only run as verification.

## Offline fallback (mock page, ~15 s)

Same code paths, different host page (`scripts/mock/mock-geofs.html`):

```sh
node scripts/geofs-live-dummy.mjs --mock --launch auto --with-pilot --aircraft all
```

Expected: 9/9 module tests, 14/14 pilot scenarios, 4/4 aircraft matrix.

In restricted sandboxes with no system browser:

```sh
npm i --no-save @sparticuz/chromium
node -e "import('./node_modules/@sparticuz/chromium/build/lambdafs.js').then(m=>m.inflate('./node_modules/@sparticuz/chromium/bin/al2023.tar.br'))"
node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath()).then(p=>console.log(p))"   # → /tmp/chromium
LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp node scripts/geofs-live-dummy.mjs --mock --launch /tmp/chromium --with-pilot --aircraft all
```

## Live run (real GeoFS; needs internet access to geo-fs.com)

```sh
npm run live:dummy -- --launch auto --with-pilot --aircraft f16
# or the full matrix: --aircraft all
```

Identify automation honestly when probing the real simulator:

```sh
--user-agent "GeoFS-Experimental-Fi/1.0 (+https://github.com/Ferhatduran55/geofs-experimental-fi)"
# env LIVE_DUMMY_UA works too; --ua is the short alias
```

## Targeted and fast runs

```sh
--only mission-transport-e2e    # one scenario (~6 s)
--skip <id>                     # skip by id (comma-separated)
--headed                        # show the browser window (default headless)
--no-screenshot                 # skip frame capture
```

## CI (GitHub Actions, `.github/workflows/simulation.yml`)

- `live-suite` runs the live command above on every push/PR, daily, and on
  manual dispatch — THE gate for every change.
- `publish` writes the newest report + screenshots to the orphan
  `test-reports` branch; the Vercel dashboard renders it.

## Artifacts

`artifacts/live-dummy/<ts>/report.json` (`when`, `interrupted`, `pageUnresponsive`,
`error`, `moduleTests.results`, `pilot.results`, `aircraftMatrix`) plus `frame*.png`.
Ctrl+C (SIGINT) writes `interrupted: true` partial artifacts with everything
completed so far — never lose a run.
