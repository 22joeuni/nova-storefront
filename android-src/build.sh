#!/usr/bin/env bash
# Builds the NØVA WebView APK using only the Android command-line build tools.
# No Gradle, no Android Studio. Tested with JDK 17, build-tools 34.0.0, platforms;android-34.
#
#   ./build.sh /path/to/sdk /path/to/index.html [/path/to/nova-release.jks]
#
# /path/to/sdk must contain build-tools/34.0.0 and platforms/android-34.
# The second argument is the single-file storefront build (docs/index.html in this repo).
# Without a keystore argument the APK is signed with a debug key so it can be sideloaded.
set -euo pipefail
SDK=${1:?usage: build.sh SDK_DIR INDEX_HTML [KEYSTORE]}
HTML=${2:?usage: build.sh SDK_DIR INDEX_HTML [KEYSTORE]}
KS=${3:-}
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/out"

command -v java >/dev/null || { echo "java not on PATH (need JDK 17)"; exit 1; }
rm -rf "$OUT"; mkdir -p "$OUT/classes" "$OUT/dex" "$HERE/assets"
cp "$HTML" "$HERE/assets/index.html"

# 1. resources
"$BT/aapt2" compile --dir "$HERE/res" -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$ANDROID_JAR" \
  --manifest "$HERE/AndroidManifest.xml" -A "$HERE/assets" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code 1 --version-name 1.0 \
  "$OUT/res.zip"

# 2. java -> class -> dex
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -classpath "$ANDROID_JAR" \
  -d "$OUT/classes" $(find "$HERE/src" -name '*.java')
"$BT/d8" --min-api 24 --lib "$ANDROID_JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')

# 3. package: resources + classes.dex, then align
cp "$OUT/base.apk" "$OUT/app-unsigned.apk"
(cd "$OUT" && zip -q -j app-unsigned.apk dex/classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"

# 4. sign
if [ -n "$KS" ]; then
  "$BT/apksigner" sign --ks "$KS" --ks-key-alias nova --out "$OUT/nova-storefront-1.0.apk" "$OUT/app-aligned.apk"
else
  # No keystore given: make a throwaway one so the APK still sideloads.
  keytool -genkeypair -keystore "$OUT/debug.jks" -alias nova -keyalg RSA -keysize 2048 \
    -validity 10950 -dname "CN=NOVA debug" -storetype PKCS12 \
    -storepass debugpass -keypass debugpass
  "$BT/apksigner" sign --ks "$OUT/debug.jks" --ks-key-alias nova --ks-pass pass:debugpass \
    --key-pass pass:debugpass --out "$OUT/nova-storefront-1.0.apk" "$OUT/app-aligned.apk"
fi
"$BT/apksigner" verify --print-certs "$OUT/nova-storefront-1.0.apk"
ls -l "$OUT/nova-storefront-1.0.apk"
