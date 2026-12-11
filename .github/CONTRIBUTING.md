# Contributing to GeoFS Experimental Flight Interface

Thanks for helping improve the project. The userscript interacts with a live simulator, so tests and a successful build are necessary but do not replace in-browser verification for GeoFS-facing changes.

## Development setup

1. Install Node.js 22 and npm. The expected Node major version is recorded in `.nvmrc`.
2. Clone the repository and install the locked dependencies:

   ```sh
   npm ci
   ```

3. Run the checks before opening a pull request:

   ```sh
   npm run typecheck
   npm run test:ci
   npm run build
   npm run verify:release
   ```

   The userscript bundle is written to `dist/index.user.js`. `npm run dev` makes an unminified diagnostic build; it does not start a web server. Do not commit `dist/`.

## Branch and pull-request flow

- Feature and fix pull requests should normally target `dev`.
- Promotion from `dev` to `master` is a release-candidate review. It must include passing CI and any required live GeoFS checks.
- Keep pull requests focused. Include a summary, test results, and manual verification notes when simulator behavior or UI is affected.
- Never claim beta-v4 compatibility based only on unit tests or a successful build; use the checklist in [`docs/GEOFS_BETA_V4_READINESS.md`](../docs/GEOFS_BETA_V4_READINESS.md).

## Code guidelines

- Follow existing TypeScript and SolidJS conventions.
- Keep simulator calls behind the runtime adapter where practical; account for GeoFS API and DOM timing differences.
- Add regression tests for behavior changes and document new user-visible features.
- Do not commit generated `dist/`, local GeoFS downloads, credentials, or environment files.

## Release changes

Do not bump a version for ordinary feature work. When maintainers approve a release version, use one of `npm run release:patch`, `npm run release:minor`, or `npm run release:major`. These commands update `package.json` and `package-lock.json`, build the bundle, and sync `release/index.user.js`. Review and commit all version/artifact changes together. See [`docs/RELEASE.md`](../docs/RELEASE.md) for the master/tag/Greasy Fork release steps.

## Bug reports and feature requests

Use the GitHub issue tracker or [Greasy Fork feedback](https://greasyfork.org/scripts/488227/feedback). Include the GeoFS version, browser/userscript manager, exact reproduction steps, and console output where relevant.
