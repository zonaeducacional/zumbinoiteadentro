#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

BUILD_ROOT="${BUILD_ROOT:-/home/sergio/.gemini/build_env}"
JAVA_HOME="${JAVA_HOME:-$BUILD_ROOT/jdk-21.0.9+10}"
ANDROID_HOME="${ANDROID_HOME:-$BUILD_ROOT/android-sdk}"
export JAVA_HOME ANDROID_HOME
export PATH="$JAVA_HOME/bin:$PATH"

tools="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
apk_out="dist/A-Ultima-Parada-v1.0.2-Android.apk"

NODE_BIN="/home/sergio/.nvm/versions/node/v22.23.3/bin/node"
if [[ ! -x "$NODE_BIN" ]]; then
  NODE_BIN="$(command -v node)"
fi
"$NODE_BIN" scripts/build.mjs

rm -rf android/build/assets android/build/classes android/build/dex
mkdir -p android/build/assets android/build/classes android/build/dex dist
cp dist/index.html android/build/assets/index.html

"$tools/aapt2" compile --dir android/res -o android/build/compiled-resources.zip
"$tools/aapt2" link -I "$platform" \
  --manifest android/AndroidManifest.xml \
  -A android/build/assets \
  -o android/build/resources.apk \
  android/build/compiled-resources.zip

javac --release 8 -classpath "$platform" -d android/build/classes android/GameActivity.java
"$tools/d8" --min-api 24 --lib "$platform" --output android/build/dex \
  android/build/classes/br/zonaeducacional/aultimaparada/*.class

cp android/build/resources.apk android/build/unsigned.apk
(cd android/build/dex && zip -q ../unsigned.apk classes.dex)
"$tools/zipalign" -f 4 android/build/unsigned.apk android/build/aligned.apk

key="android/build/release.keystore"
if [[ ! -f "$key" ]]; then
  keytool -genkeypair \
    -keystore "$key" \
    -alias aultimaparada \
    -storepass android \
    -keypass android \
    -dname "CN=Zona Educacional, O=Zona Educacional, L=Salinas da Margarida, ST=BA, C=BR" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 3650
fi

"$tools/apksigner" sign \
  --ks "$key" \
  --ks-pass pass:android \
  --ks-key-alias aultimaparada \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$apk_out" \
  android/build/aligned.apk

"$tools/apksigner" verify --verbose "$apk_out"
echo "[android] APK gerado em: $(pwd)/$apk_out"
