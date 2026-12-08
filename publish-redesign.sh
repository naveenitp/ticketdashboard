#!/usr/bin/env bash
# Usage: ./publish-redesign.sh https://github.com/<you>/<repo>.git
set -e
REPO="$1"; [ -z "$REPO" ] && { echo "Usage: $0 <repo-url>"; exit 1; }
SRC="$(cd "$(dirname "$0")" && pwd)"; TMP="$(mktemp -d)"
git clone "$REPO" "$TMP/repo" && cd "$TMP/repo"
git checkout -b redesign
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
(cd "$SRC" && tar --exclude=publish-redesign.sh -cf - .) | tar -xf -
git add -A && git commit -m "Redesign: new UI and project structure"
git push -u origin redesign
echo "Done. main is untouched; the new version is on branch: redesign"
