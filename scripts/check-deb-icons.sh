#!/usr/bin/env bash
# Inspect a built package without installing it or running its maintainer scripts.
set -euo pipefail
deb=${1:?Usage: bash scripts/check-deb-icons.sh path/to/package.deb}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

dpkg-deb --fsys-tarfile "$deb" |
  tar -x -C "$tmp" --wildcards './usr/share/applications/*.desktop' './usr/share/icons/hicolor/*/apps/*.png'

desktop=("$tmp"/usr/share/applications/*.desktop)
[[ ${#desktop[@]} == 1 && -f ${desktop[0]} ]] || {
  echo 'Expected one desktop entry' >&2
  exit 1
}
icon=$(sed -n 's/^Icon=//p' "${desktop[0]}")
[[ $icon =~ ^[a-zA-Z0-9_.-]+$ ]] || {
  echo 'Expected a theme icon name in the desktop entry' >&2
  exit 1
}
for size in 16 24 32 48 64 128 256; do
  file="usr/share/icons/hicolor/${size}x${size}/apps/$icon.png"
  [[ -s "$tmp/$file" ]] || {
    echo "Missing icon: $file" >&2
    exit 1
  }
done
echo "Found all seven menu icon sizes for $icon"
