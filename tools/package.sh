#!/bin/sh
# Builds the Chrome Web Store upload: only the files the extension needs at run time.
set -e
cd "$(dirname "$0")/.."
version=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' manifest.json)
out="dist/tidy-scholar-$version.zip"
mkdir -p dist
rm -f "$out"
zip -q -r "$out" manifest.json icons src -x '*.DS_Store'
echo "$out"
unzip -l "$out" | tail -1
