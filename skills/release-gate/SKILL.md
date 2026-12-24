---
name: release-gate
description: Run the repository quality gate and release flow for the GeoFS EFI userscript (npm run check, verify:release, release:*). Use before finishing any change and when cutting a release.
---

# Release gate

## Definition of done

```sh
npm run check   # typecheck + strict tsc + unit tests + build + verify:release + git diff --check
```

Green `npm run check` = repository healthy. While iterating use
`npm run check:quick` (types + tests, ~15 s), but finish with the full gate.
Browser-level truth comes from the **live** simulation suite against the
deployed official GeoFS v4 (see the `simulation-run` skill) — CI runs it on every
push; confirm the live-suite run is green before declaring done.

## What the gate covers

- `typecheck` / strict `tsc --noEmit --skipLibCheck false` at 0 errors
  (`noUnusedLocals`/`noUnusedParameters` are on).
- `test:ci` — vitest unit suites, including the live-dummy harness tests
  (`src/test/LiveDummy.test.ts`) and scenario stubs (`src/test/TestPilot.test.ts`).
  New pilot scenarios need stubs there too.
- `build` — Vite + userscript-builder produces `dist/index.user.js`.
- `verify:release` — bundle size/metadata sanity (watch the printed byte count).
- `git diff --check` — no whitespace/CRLF damage (repo enforces `* text eol=lf`).

## Release

```sh
npm run release:patch | release:minor | release:major
```

Bumps `package.json` version (no git tag), rebuilds, and runs
`verify:release -- --sync-release`. Commits use `feat:`/`tools:`/`docs:`/`chore:`
prefixes with English bodies; PRs target `dev`.

## Gotchas

- `src/types/scripts.d.ts` is hand-maintained — new script exports need
  declarations or `tsc` fails with TS2305 even when vitest passes.
- Generated artifacts (`artifacts/`, `dist/`, `release/`) are gitignored — never
  commit them. The only published artifact surface is the orphan
  `test-reports` branch maintained by CI.
