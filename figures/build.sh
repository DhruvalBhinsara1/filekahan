#!/bin/sh
# Rebuild public/*.png. Needs sculta (https://github.com/wrong-nebula/sculta), rustc and macOS sips.
set -e
cd "$(dirname "$0")"
SCULTA=${SCULTA:-sculta}
W=$(mktemp -d)
rustc --edition 2021 -O -o "$W/render" render.rs
for f in hero institute district payment you defective rejected; do
  "$SCULTA" eval --scene --no-fs --out "$W/$f.obj" "$f.sculta" >/dev/null
  if [ $f = hero ]; then "$W/render" "$W/$f.obj" "$W/$f.bmp" dark 1100 800; else "$W/render" "$W/$f.obj" "$W/$f.bmp" light 640 640; fi
  sips -s format png "$W/$f.bmp" --out "../public/$f.png" >/dev/null
done
rm -r "$W"
