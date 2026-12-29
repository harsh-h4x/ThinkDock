# npm package preview

The ThinkDock Node.js CLI is suitable for an npm-format tarball and local installation. The package at the current source is `thinkdock-workspace@0.1.2-preview.1`, deliberately marked `private: true` to prevent accidental registry publication. This candidate has not been published to npm; registry name availability/ownership has not been checked. The earlier 0.1.1 demonstration is a recorded source revision, not a currently available tagged GitHub release. Build from this source checkout; no release tag or registry package is available.

## Test the package without accounts or model credentials

From a freshly checked-out copy of this revision on Node.js 20 or newer:

```sh
npm test
npm run test:package
npm pack --dry-run --offline --ignore-scripts --json
npm pack --offline --ignore-scripts
```

Copy the produced `thinkdock-workspace-0.1.2-preview.1.tgz` into a new, unrelated directory. From that directory:

```sh
npm init -y
npm install --offline --ignore-scripts --no-audit --no-fund ./thinkdock-workspace-0.1.2-preview.1.tgz
npm exec --offline -- thinkdock --help
npm exec --offline -- thinkdock compare mock/a mock/b --task "Design a CSV parser" --format json
```

The automated smoke check packs the checkout, creates a fresh temporary consumer project, installs the actual tarball without network or lifecycle scripts, exercises the installed command in mock and stdin modes, verifies the consent guard, prints the SHA-256 of that specific tarball, and removes the temporary directory. GitHub Actions runs it alongside the unit tests on Linux, Windows and macOS. On 29 December 2026, [all six OS/Node matrix jobs passed](https://github.com/harsh-h4x/ThinkDock/actions/runs/52387466965) for source revision `740a3a4`. The package has no npm runtime dependencies. Its allowlist includes the CLI, core, the manual browser comparison desk, documentation, license, tests, and existing synthetic demo media. Use `npm pack --dry-run` to inspect packaged paths before building; it must not contain account data, environment files, credentials, or unrelated repository contents. The browser desk is local HTML, not a browser extension or automated model login.

Verification scope: offline unit and mock CLI tests only. Mock answers are fixed demonstration text, not live model responses. No provider account or API token is needed; no network inference is part of the verification.

## Before publishing to a registry

- Owner reviews the package's current code, metadata and version, checks registry name ownership and publishing terms, and chooses an appropriate public name/version.
- Run a fresh isolated package test on all supported platforms and retain the SHA-256 of the exact tarball to be distributed.
- Keep the package private until the owner intentionally approves publication. No publishing workflow, token, account, trusted publisher or registry login is configured by these instructions.
- Once published, independently verify the exact package version and consumer install from the registry; local npm-format packaging does not establish registry publication.
