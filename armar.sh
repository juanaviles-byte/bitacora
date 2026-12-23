#!/bin/sh
# Copia la app web y arma el APK firmado
set -e
cd "$(dirname "$0")"
rm -rf app/src/main/assets/www && mkdir -p app/src/main/assets/www
cp -r "${WEB:-web}"/. app/src/main/assets/www/
gradle --no-daemon -q lintRelease assembleRelease
cp app/build/outputs/apk/release/app-release.apk Bitacora.apk
