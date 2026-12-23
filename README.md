# Bitácora

App docente para Android, con widget, centrada en Historia, Geografía y Ciencias Sociales. Es un apunte personal: las notas oficiales se registran en la plataforma del colegio.

## Qué hay en cada carpeta

- `web/`: las pantallas de la app (HTML, CSS y JavaScript, sin dependencias).
- `app/`: la parte Android (Java): guardado, respaldo, PDF y widget.
- `armar.sh`: copia `web/` dentro de la app y genera `Bitacora.apk`.

## Generar la APK

Requiere JDK 17 o superior, Gradle 8.13 o superior y el SDK de Android 35.

1. Crea `local.properties` con la ruta del SDK: `sdk.dir=/ruta/al/sdk`
2. Copia la carpeta `firma/` (clave de firma) en la raíz. No está en el repositorio.
3. Ejecuta `./armar.sh`

Las actualizaciones solo se instalan sobre la app anterior si usan la misma clave de firma.

## Actualizaciones

La app lee `version.json` de este repositorio. Si el número es mayor que el instalado, avisa y ofrece actualizar desde la misma app.

Para publicar una versión: sube `versionCode` y `versionName` en `app/build.gradle` y `VERSION` en `web/app.js`, ejecuta `./publicar.sh "Novedad"` y sube los cambios.

Última versión: [Bitacora.apk](https://github.com/juanaviles-byte/bitacora/raw/main/descargas/Bitacora.apk)

## Privacidad

- La app usa internet solo para buscar y bajar versiones nuevas. No envía datos: todo queda en el celular.
- El repositorio es público: no debe contener datos de estudiantes, respaldos ni la clave de firma.
