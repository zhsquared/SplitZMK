#!/bin/sh
# Installs the SplitZMK Herdr mod: command palette entries for the 3D review, the stick
# check and the boards in KiCad, each opening a tab in this clone.
set -eu
repo=$(cd "$(dirname "$0")/.." && pwd)
dest=${HERDR_APP_HOME:-$HOME/.config/herdr-app}/mods/splitzmk
mkdir -p "$dest"
sed "s|@REPO@|$repo|g" "$repo/herdr/mod.json" > "$dest/mod.json"
cp "$repo/herdr/main.js" "$dest/main.js"
herdr-app check "$dest"
echo "Installed $dest; open the command palette and type SplitZMK."
