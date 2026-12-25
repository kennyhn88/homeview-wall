#!/usr/bin/env bash
# Full program APK: web/ panel bundled as assets/wall, served by LocalServer.
set -euo pipefail
cd "$(dirname "$0")/.."
BT="$ANDROID_HOME/build-tools/33.0.2"; [ -x "$BT/aapt2" ] || BT=$(ls -d "$ANDROID_HOME"/build-tools/*/ | sort -V | tail -1)
AJ="$ANDROID_HOME/platforms/android-33/android.jar"; [ -f "$AJ" ] || AJ=$(ls "$ANDROID_HOME"/platforms/*/android.jar | sort -V | tail -1)
rm -rf build dist; mkdir -p build/classes build/assets/wall dist
cp -R web/. build/assets/wall/
# Sample imagery so the bundled panel is complete out of the box
# (user renders/photos on HA still win via LocalServer proxy fallback).
mkdir -p build/assets/wall/photos build/assets/wall/rooms
cp docs/screenshots/02_standby.png build/assets/wall/photos/01_sample.jpg
cp docs/screenshots/03_home3d.png build/assets/wall/home_3d_wide.jpg
cp docs/screenshots/04_room3d.png build/assets/wall/rooms/living.jpg
cp docs/screenshots/04_room3d.png build/assets/wall/rooms/master.jpg
cp docs/screenshots/04_room3d.png build/assets/wall/rooms/study.jpg
"$BT/aapt2" link -o build/base.apk -I "$AJ" --manifest android/AndroidManifest.xml -A build/assets --min-sdk-version 26 --target-sdk-version 33
find android/src -name '*.java' > build/sources.txt
javac -source 8 -target 8 -cp "$AJ" -d build/classes @build/sources.txt
"$BT/d8" --lib "$AJ" --output build $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk
cd build && zip -q unsigned.apk classes.dex && cd ..
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
base64 -d android/debug.keystore.b64 > build/debug.jks
"$BT/apksigner" sign --ks build/debug.jks --ks-pass pass:android --key-pass pass:android --out dist/homeview-wall.apk build/aligned.apk
"$BT/apksigner" verify --print-certs dist/homeview-wall.apk
ls -l dist/
