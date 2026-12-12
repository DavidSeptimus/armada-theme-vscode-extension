
### Releasing

Releases are made by the [Release workflow](./.github/workflows/release.yml), run by hand on `master` from the Actions
tab. Pick a `patch`, `minor` or `major` bump. With **dry run** on, the default, the run only packages the .vsix and
uploads it with the release notes as workflow artifacts. With it off, the run turns `## [Unreleased]` in `CHANGELOG.md`
into the new version's section, publishes the .vsix to the VS Code Marketplace and Open VSX, pushes the version bump and
changelog to `master` with a `vX.Y.Z` tag, and creates the GitHub release. The workflow's header explains how to recover
from a failed run.

- **VS Code Marketplace:** at https://marketplace.visualstudio.com/manage, open the DavidSeptimus publisher, then
  **Trusted Publishing > Create**.
- **Open VSX:** at https://open-vsx.org, **Settings > Trusted Publishers**, for the DavidSeptimus namespace.
