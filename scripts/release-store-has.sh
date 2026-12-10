#!/usr/bin/env bash
# Says whether a store lists a version of the extension, for .github/workflows/release.yml.
#   scripts/release-store-has.sh marketplace|openvsx X.Y.Z
# Prints "yes" or "no". Fails if the store can't be asked, so a store that's down never reads as
# "no". Reads PUBLISHER, EXTENSION and VSCE_VERSION from the environment.
set -euo pipefail

STORE="$1"
VERSION="$2"

case "$STORE" in
  marketplace)
    VERSIONS="$(npx --yes "@vscode/vsce@$VSCE_VERSION" show "$PUBLISHER.$EXTENSION" --json | jq -r '.versions[].version')"
    if grep -qxF "$VERSION" <<< "$VERSIONS"; then echo yes; else echo no; fi
    ;;
  openvsx)
    STATUS="$(curl -sS -o /dev/null -w '%{http_code}' "https://open-vsx.org/api/$PUBLISHER/$EXTENSION/$VERSION")"
    case "$STATUS" in
      200) echo yes ;;
      404) echo no ;;
      *)
        echo "::error::Open VSX answered HTTP $STATUS for $PUBLISHER.$EXTENSION $VERSION" >&2
        exit 1
        ;;
    esac
    ;;
  *)
    echo "usage: $0 marketplace|openvsx X.Y.Z" >&2
    exit 1
    ;;
esac
