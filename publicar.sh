#!/bin/sh
# Arma la APK y prepara version.json, que es lo que la app consulta para avisar que hay una versión nueva.
# Uso: ./publicar.sh "Novedad 1" "Novedad 2"   Después: git add, commit y push.
set -e
cd "$(dirname "$0")"
./armar.sh
mkdir -p descargas
CODIGO=$(sed -n 's/.*versionCode \([0-9]*\).*/\1/p' app/build.gradle)
NOMBRE=$(sed -n "s/.*versionName '\([^']*\)'.*/\1/p" app/build.gradle)
rm -f descargas/*.apk
# El nombre con versión evita que GitHub entregue una copia antigua; el otro es el enlace fijo
cp Bitacora.apk "descargas/Bitacora-$NOMBRE.apk"
cp Bitacora.apk descargas/Bitacora.apk
python3 - "$CODIGO" "$NOMBRE" "$@" <<'P'
import hashlib, json, sys
c, n, *nov = sys.argv[1:]
f = f"descargas/Bitacora-{n}.apk"
h = hashlib.sha256(open(f, "rb").read()).hexdigest()
json.dump({"codigo": int(c), "nombre": n, "archivo": f, "sha256": h, "novedades": nov}, open("version.json", "w"), ensure_ascii=False, indent=1)
P
echo "Lista la $NOMBRE ($CODIGO)"
