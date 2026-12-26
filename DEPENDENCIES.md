# Dependency and release evidence

This note records declared dependencies from the repository manifests, not a vulnerability scan, security certification, signed attestation or exhaustive SBOM. Recheck it against the exact release tag being evaluated.

- Manifest: [package.json](package.json)
- Runtime: Node.js ≥20; the private package has no declared npm runtime dependencies.
- Build/test environment: CI tests Node 22 and 24 on Linux, Windows and macOS using checkout/setup-node actions.

## Capture local dependency evidence

Record `node --version`, `npm --version`, and `npm ls --all`. Model-provider services are external service dependencies, not installed npm packages: record the provider and model identifiers separately, without credentials or prompts.

Keep this output with the exact release commit, OS/architecture, runtime or compiler version, and SHA-256 hashes of distributed files. Dependency metadata can expose local installation paths; review or redact privacy-sensitive details before sharing. Keep development, build, and runtime inventories distinct. An empty third-party package list does not eliminate risks from the language runtime, operating system, build tools, or CI actions.

## Release review checklist

- Review intended dependency changes and their licenses against the exact manifest/lock file.
- Test an isolated clean environment with synthetic fixtures before distributing a changed version.
- Compare package and artifact SHA-256 values against a separately trusted release source; hashes alone do not prove publisher authenticity.
- Retain a machine-readable dependency inventory for each platform and distribution artifact. Do not call it a complete SBOM unless its format, scope, relationships and coverage have been validated.
- Record any real signing or provenance verification separately; do not describe unsigned release hashes as attestations.
- Follow [SECURITY.md](SECURITY.md) for private security reports. Never include customer data, credentials, or undisclosed vulnerability details in a public issue.

These notes do not change CI workflows, access permissions, repository settings, or publication authority.
