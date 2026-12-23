package cl.bitacora.app;

import android.content.Context;
import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;

/** Archivos privados de la app. Se escriben completos o no se escriben. */
final class Datos {
    private Datos() {}

    static synchronized void escribe(Context c, String nombre, String texto) throws IOException {
        AtomicFile a = new AtomicFile(new File(c.getFilesDir(), nombre));
        FileOutputStream s = a.startWrite();
        try {
            s.write(texto.getBytes(StandardCharsets.UTF_8));
            a.finishWrite(s);
        } catch (IOException e) {
            a.failWrite(s);
            throw e;
        }
    }

    static synchronized String lee(Context c, String nombre) {
        try {
            return new String(new AtomicFile(new File(c.getFilesDir(), nombre)).readFully(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return "";
        }
    }

    /** Copia interna: la primera de cada día, con las últimas 14. */
    static synchronized void copiaDelDia(Context c) {
        File d = new File(c.getFilesDir(), "copias");
        if (!d.isDirectory() && !d.mkdirs()) return;
        File h = new File(d, new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()) + ".json");
        if (h.exists()) return;
        String t = lee(c, "datos.json");
        if (t.isEmpty()) return;
        try {
            escribe(c, "copias/" + h.getName(), t);
        } catch (IOException e) {
            return;
        }
        File[] l = d.listFiles((x, n) -> n.endsWith(".json"));
        if (l == null) return;
        Arrays.sort(l);
        for (int i = 0; i < l.length - 14; i++) if (!l[i].delete()) break;
    }
}
