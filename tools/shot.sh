#!/usr/bin/env bash
# Screenshot a page with headless Chrome (WebGL via SwiftShader).
# usage: tools/shot.sh out.png url [W,H] [virtual_time_ms]
set -u
P=$(mktemp -d)
timeout 90 google-chrome --headless=new --no-sandbox --hide-scrollbars --user-data-dir="$P" \
  --enable-unsafe-swiftshader --use-angle=swiftshader --window-size="${3:-1440,900}" \
  --virtual-time-budget="${4:-6000}" --screenshot="$1" "$2" >/dev/null 2>&1
rm -rf "$P"
