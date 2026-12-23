package cl.bitacora.app;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Única parte de la app que usa internet: lee el número de la última versión en GitHub y baja la APK.
 * No envía ningún dato. Android solo instala la APK si tiene la misma firma que esta.
 */
final class Actualiza {
    private static final String RAIZ = "https://raw.githubusercontent.com/juanaviles-byte/bitacora/main/";
    static final String DESCARGA = "https://github.com/juanaviles-byte/bitacora/raw/main/descargas/Bitacora.apk";
    private static final String ACCION = "cl.bitacora.app.INSTALA";

    interface Oye {
        void hay(JSONObject v);
        void alDia();
        void sinRed();
        void avance(int porciento);
        void falla(String porque);
    }

    private final Activity a;
    private final Oye oye;
    private JSONObject ultima;
    private boolean ocupada;
    private final BroadcastReceiver respuesta = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) { responde(i); }
    };

    Actualiza(Activity a, Oye oye) {
        this.a = a;
        this.oye = oye;
        IntentFilter f = new IntentFilter(ACCION);
        if (Build.VERSION.SDK_INT >= 33) a.registerReceiver(respuesta, f, Context.RECEIVER_NOT_EXPORTED);
        else registraAntiguo(f);
    }

    @SuppressWarnings("UnspecifiedRegisterReceiverFlag")
    private void registraAntiguo(IntentFilter f) { a.registerReceiver(respuesta, f); }

    void cierra() { a.unregisterReceiver(respuesta); }

    private static int instalada(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
        } catch (PackageManager.NameNotFoundException e) {
            return Integer.MAX_VALUE;
        }
    }

    /** Si tiene permiso para instalar. En Android se concede una sola vez. */
    boolean puede() { return a.getPackageManager().canRequestPackageInstalls(); }

    void busca() {
        new Thread(() -> {
            try {
                JSONObject v = new JSONObject(new String(baja(RAIZ + "version.json?t=" + System.currentTimeMillis() / 60000, null, 65536), StandardCharsets.UTF_8));
                boolean nueva = v.getInt("codigo") > instalada(a);
                v.getString("nombre");
                v.getString("archivo");
                v.getString("sha256");
                a.runOnUiThread(() -> {
                    ultima = nueva ? v : null;
                    if (nueva) oye.hay(v); else oye.alDia();
                });
            } catch (IOException | JSONException e) {
                a.runOnUiThread(oye::sinRed);
            }
        }).start();
    }

    void instala() {
        JSONObject v = ultima;
        if (v == null || ocupada) return;
        ocupada = true;
        new Thread(() -> {
            File f = new File(a.getCacheDir(), "actualizacion.apk");
            try {
                String ar = v.getString("archivo");
                if (!ar.matches("[A-Za-z0-9._/-]+") || ar.contains("..")) throw new IOException("nombre");
                baja(RAIZ + ar, f, 80_000_000);
                if (!huella(f).equalsIgnoreCase(v.getString("sha256"))) throw new IOException("La descarga llegó incompleta");
                entrega(f);
            } catch (IOException | JSONException | NoSuchAlgorithmException | SecurityException e) {
                ocupada = false;
                a.runOnUiThread(() -> oye.falla("No se pudo descargar. Revisa tu conexión e intenta de nuevo"));
            } finally {
                if (!f.delete()) f.deleteOnExit();
            }
        }).start();
    }

    /** Descarga a un archivo o, si no hay archivo, a la memoria. */
    private byte[] baja(String dir, File f, int tope) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(dir).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new IOException("respuesta " + c.getResponseCode());
            int total = c.getContentLength(), van = 0, antes = -1;
            ByteArrayOutputStream mem = new ByteArrayOutputStream();
            try (InputStream i = c.getInputStream(); OutputStream o = f == null ? mem : new FileOutputStream(f)) {
                byte[] b = new byte[32768];
                for (int n; (n = i.read(b)) > 0; ) {
                    o.write(b, 0, n);
                    van += n;
                    if (van > tope) throw new IOException("muy grande");
                    int p = total > 0 ? (int) (van * 100L / total) : 0;
                    if (f != null && p != antes) {
                        antes = p;
                        a.runOnUiThread(() -> oye.avance(p));
                    }
                }
            }
            return mem.toByteArray();
        } finally {
            c.disconnect();
        }
    }

    private static String huella(File f) throws IOException, NoSuchAlgorithmException {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream i = new FileInputStream(f)) {
            byte[] b = new byte[32768];
            for (int n; (n = i.read(b)) > 0; ) d.update(b, 0, n);
        }
        StringBuilder s = new StringBuilder();
        for (byte x : d.digest()) s.append(String.format(Locale.US, "%02x", x));
        return s.toString();
    }

    private void entrega(File f) throws IOException {
        PackageInstaller p = a.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams q = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        q.setAppPackageName(a.getPackageName());
        q.setSize(f.length());
        int id = p.createSession(q);
        try (PackageInstaller.Session s = p.openSession(id)) {
            try (InputStream i = new FileInputStream(f); OutputStream o = s.openWrite("bitacora", 0, f.length())) {
                byte[] b = new byte[32768];
                for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
                s.fsync(o);
            }
            int m = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(a, id, new Intent(ACCION).setPackage(a.getPackageName()), m).getIntentSender());
        }
    }

    @SuppressWarnings("deprecation")
    private void responde(Intent i) {
        int e = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (e == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent k = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (k != null) a.startActivity(k);
            return;
        }
        ocupada = false;
        if (e == PackageInstaller.STATUS_SUCCESS) return;
        oye.falla(e == PackageInstaller.STATUS_FAILURE_ABORTED ? "Actualización cancelada"
                : e == PackageInstaller.STATUS_FAILURE_STORAGE ? "Falta espacio en el celular"
                : "Android no pudo instalarla. Prueba con la descarga en el navegador");
    }
}
