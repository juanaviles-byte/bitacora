# Bitácora

App docente para Android, con widget, centrada en Historia, Geografía y Ciencias Sociales. Es un apunte personal: las notas oficiales se registran en la plataforma del colegio.

## Qué hay en cada carpeta

- `web/`: las pantallas de la app (HTML, CSS y JavaScript, sin dependencias).
- `app/`: la parte Android (Java): guardado, bloqueo con huella, respaldo, PDF y widget.
- `armar.sh`: copia `web/` dentro de la app y genera `Bitacora.apk`.

## Generar la APK

Requiere JDK 17 o superior, Gradle 8.13 o superior y el SDK de Android 35.

1. Crea `local.properties` con la ruta del SDK: `sdk.dir=/ruta/al/sdk`
2. Copia la carpeta `firma/` (clave de firma) en la raíz. No está en el repositorio.
3. Ejecuta `./armar.sh`

Las actualizaciones solo se instalan sobre la app anterior si usan la misma clave de firma.

## Privacidad

- La app no pide permiso de internet: los datos quedan en el celular.
- El repositorio no debe contener datos de estudiantes, respaldos ni la clave de firma.
