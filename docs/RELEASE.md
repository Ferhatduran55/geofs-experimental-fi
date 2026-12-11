# Release and repository setup

This guide is the operational checklist for promoting `dev` to `master` and publishing a userscript release. GitHub Releases and Greasy Fork are separate distribution channels; the automated workflow does not publish to Greasy Fork.

## State at this review

- GitHub's default branch is `master`.
- The repository's latest published GitHub release is `v0.8.0`.
- `package.json` and the checked-in userscript artifact are at `0.8.1`; therefore `v0.8.1` is the next version candidate, not a claim that the release has passed live acceptance.
- **GeoFS Beta v4 has not been verified in a live browser.** Keep the release marked experimental until the manual checklist in [Beta v4 readiness](GEOFS_BETA_V4_READINESS.md) is completed and its evidence is reviewed.

Recheck the GitHub release list and package version before acting; this section is a snapshot, not a versioning mechanism.

## Configuration sources

| Concern | Source of truth |
| --- | --- |
| Package version, Node requirement, repository/issue links | `package.json` |
| Userscript name, description, targets, permissions, Greasy Fork URLs | `package.json` → `userscript.meta` |
| Runtime fallback version | `vite.config.ts` defines `__EFI_VERSION__` from `package.json`; do not hard-code a second version in source files |
| Node major version | `.nvmrc` |
| Exact npm dependency graph | `package-lock.json` (used by CI and releases) |
| Pull-request checks | `.github/workflows/ci.yml` |
| Tag/release automation | `.github/workflows/release.yml` |
| User-facing installation/support links | `README.md` and userscript metadata |

Run `npm run verify:release` after a build. It checks the bundle's version and userscript metadata against the package configuration. It also checks that every configured match and userscript grant is present. There is no generated `index.meta.js`; the builder emits `index.user.js` only, and the release workflow intentionally attaches that single file.

## Prepare a release

1. **Promote code through review.** Feature work normally lands in `dev`; create a reviewed promotion pull request from `dev` to `master`. The `Continuous Integration` workflow runs on pushes and on pull requests targeting either branch. Do not use a successful build as a substitute for simulator testing.
2. **Complete live acceptance.** Follow every applicable step in [Beta v4 readiness](GEOFS_BETA_V4_READINESS.md), test any other GeoFS URL retained in `userscript.meta.match`, and record browser/GeoFS versions, screenshots, and console results. Resolve or explicitly document blockers before release.
3. **Set the version.** For the current candidate, `package.json` is already `0.8.1`, so the corresponding tag must be `v0.8.1`. For a later release, use exactly one of:

   ```sh
   npm run release:patch
   npm run release:minor
   npm run release:major
   ```

   Each command uses npm to update both `package.json` and `package-lock.json`, builds the userscript, validates its metadata, and synchronizes `release/index.user.js`. Review and commit those version/artifact changes before tagging. Do not run a bump command just to publish the existing `0.8.1` candidate.
4. **Tag the accepted `master` commit.** After the promotion has merged and the manual acceptance is complete, create and push the tag matching `package.json`:

   ```sh
   git switch master
   git pull --ff-only origin master
   git tag -a v0.8.1 -m "Release 0.8.1"
   git push origin v0.8.1
   ```

   Substitute the new version when it changes. The release workflow rejects tags that do not match `package.json` or whose commit is not reachable from `master`.
5. **Review the GitHub release.** Pushing a `v*` tag runs locked install, type-check, all tests, a minified build, and metadata verification. On success it creates (or updates on retry) the GitHub release and attaches `dist/index.user.js`.
6. **Publish to Greasy Fork separately.** The userscript's `@downloadURL` and `@updateURL` still point to Greasy Fork script `488227`; GitHub Actions cannot update that listing. Upload the reviewed `dist/index.user.js` to the existing Greasy Fork entry, complete its review/publish flow, and verify that its install and update URLs serve the new version. Do not change the script ID or URLs unless the listing itself changes.

The GitHub release workflow needs no personal token or custom secret: it uses the built-in `GITHUB_TOKEN` with `contents: write` scoped to the publishing job. Do not put credentials in workflow files.

## GitHub repository settings to verify

These are repository-level settings and cannot be guaranteed by files in the checkout:

- In **Settings → Branches** (or repository rulesets), protect `master`: require pull requests, require the `Quality checks` status from `Continuous Integration`, and disallow force pushes and branch deletion. Keep the repository's existing merge strategy; do not require linear history if merge commits are used.
- In **Settings → Actions → General**, allow the repository's required actions (`actions/checkout` and `actions/setup-node`). Ensure the token policy permits the release job's explicitly declared `contents: write` permission. The workflow does not need additional secrets.
- Optionally protect `v*` tags so release tags can only be created by maintainers after `master` acceptance.

The current checkout can confirm `master` is the default branch, but it cannot confirm the branch protection rules. Verify them in GitHub before relying on required checks.

## Local release checks

```sh
npm ci
npm run typecheck
npm run test:ci
npm run build
npm run verify:release -- v0.8.1
node --check scripts/fetch-geofs-version.js
git diff --check
```

`npm run fetch:geofs:check` is a network diagnostic that contacts GeoFS Beta; it is not needed to build or release and should not be used as a substitute for live browser acceptance.
