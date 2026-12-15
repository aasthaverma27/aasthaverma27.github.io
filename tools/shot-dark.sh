#!/usr/bin/env bash
# Same as shot.sh but with the system colour scheme set to dark.
P=$(mktemp -d)
timeout 90 google-chrome --headless=new --no-sandbox --hide-scrollbars --user-data-dir="$P" \
  --enable-unsafe-swiftshader --use-angle=swiftshader --window-size="${3:-1440,900}" \
  --blink-settings=preferredColorScheme=${SCHEME:-0} --virtual-time-budget="${4:-6000}" --screenshot="$1" "$2" >/dev/null 2>&1
rm -rf "$P"
