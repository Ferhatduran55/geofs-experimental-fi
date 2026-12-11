# GeoFS Experimental Flight Interface

An experimental userscript that adds an enhanced flight interface and optional systems to [GeoFS](https://www.geo-fs.com/). It is designed for Tampermonkey-compatible userscript managers and stores user settings locally through the manager's storage API.

## Features

- **Fuel management:** configurable tank capacity and burn rate with live fuel tracking.
- **Radar and markers:** nearby-aircraft radar, destination/aircraft markers, and appearance controls.
- **Aircraft configuration:** aircraft definitions, engine settings, and saved aircraft profiles.
- **Career, transport, and market:** flight logging, missions, transport offers, and related finances.
- **Profiles and diagnostics:** saved configuration profiles, developer diagnostics, and a searchable watchlog.
- **Persistent settings:** preferences and profiles are stored by the userscript manager and restored in later sessions.

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/).
2. [Install from Greasy Fork](https://update.greasyfork.org/scripts/488227.user.js).
3. Open GeoFS and use the **CONFIG** panel to enable and configure optional modules.

Versioned builds are attached to the [GitHub Releases](https://github.com/Ferhatduran55/geofs-experimental-fi/releases) page as an alternative download. The userscript's configured update channel remains Greasy Fork.

The userscript metadata currently matches GeoFS 3.9 and GeoFS Beta v4. A match in the metadata is not proof of live compatibility: **Beta v4 has not yet completed the manual release verification checklist**. See [Beta v4 readiness](docs/GEOFS_BETA_V4_READINESS.md) before treating that target as release-ready.

## Development

Use Node.js 22 (see `.nvmrc`) and npm. `package-lock.json` is the lockfile used by CI.

```sh
npm ci
npm run typecheck
npm run test:ci
npm run build
npm run verify:release
```

`npm run build` creates a bundled userscript at `dist/index.user.js`. `npm run dev` creates an unminified diagnostic build in the same directory; it is a build command, not a local web server. `dist/` is generated and ignored by Git.

For a fuller release procedure—including versioning, GitHub Actions permissions, branch protection, and the separate Greasy Fork publishing step—see [Release and repository setup](docs/RELEASE.md).

## Contributing

Contributions are welcome. Start with the [contributing guide](.github/CONTRIBUTING.md). Feature work should normally target `dev`; promotion to `master` is a release-candidate review and should only happen after the CI checks and applicable live GeoFS checks pass.

## Support and safety

Report bugs through [Greasy Fork feedback](https://greasyfork.org/scripts/488227/feedback) or the [GitHub issue tracker](https://github.com/Ferhatduran55/geofs-experimental-fi/issues). Include the GeoFS version, userscript manager, reproduction steps, and relevant console output.

This project is experimental and is provided as-is. Simulator APIs and DOM structures can change without notice. Use it at your own risk, and disable the script if it causes unexpected behavior.
