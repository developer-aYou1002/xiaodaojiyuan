#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
dest="$tmp/小岛纪元.app"
res="$dest/Contents/Resources"
mkdir -p "$res/game" "$dest/Contents/MacOS"
cp mac/verify.js "$res/"
cp -R assets index.html game.css game.js "$res/game/"
mkdir "$tmp/Icon.iconset"
for pixels in 16 32 128 256 512; do
  sips -z "$pixels" "$pixels" mac/Icon.png --out "$tmp/Icon.iconset/icon_${pixels}x${pixels}.png" >/dev/null
  sips -z "$((pixels*2))" "$((pixels*2))" mac/Icon.png --out "$tmp/Icon.iconset/icon_${pixels}x${pixels}@2x.png" >/dev/null
done
iconutil -c icns "$tmp/Icon.iconset" -o "$res/Icon.icns"
cat > "$dest/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>game.xiaodaojiyuan.isles</string>
<key>CFBundleExecutable</key><string>Island</string>
<key>CFBundleIconFile</key><string>Icon</string>
<key>CFBundleName</key><string>小岛纪元</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>1</string>
<key>CFBundleShortVersionString</key><string>0.3</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
swiftc -O mac/main.swift -o "$dest/Contents/MacOS/Island"
codesign --force --sign - "$dest"
codesign --verify --strict "$dest"
"$dest/Contents/MacOS/Island" --verify
if [[ -d 小岛纪元.app ]]; then mv 小岛纪元.app "$tmp/previous.app"; fi
mv "$dest" .
ditto -c -k --keepParent 小岛纪元.app 小岛纪元-macOS.zip
