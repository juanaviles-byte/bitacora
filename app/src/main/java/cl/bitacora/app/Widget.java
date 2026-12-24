package cl.bitacora.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Typeface;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.RelativeSizeSpan;
import android.text.style.StyleSpan;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Widget de inicio: las clases del día, en qué quedó cada curso y un toque para cerrarlas. */
public class Widget extends AppWidgetProvider {
    private static final String RELOJ = "cl.bitacora.app.RELOJ";
    private static final float COLUMNA = 60;

    // ---------- cuándo se actualiza ----------
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction() == null ? "" : i.getAction();
        if (a.equals(RELOJ) || a.equals(Intent.ACTION_TIME_CHANGED) || a.equals(Intent.ACTION_TIMEZONE_CHANGED)) refresca(c);
        else super.onReceive(c, i);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) pone(c, m, id);
        programa(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { pone(c, m, id); }

    @Override
    public void onDisabled(Context c) { c.getSystemService(AlarmManager.class).cancel(reloj(c)); }

    static int[] puestos(Context c) { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, Widget.class)); }

    static void refresca(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = puestos(c);
        for (int id : ids) pone(c, m, id);
        if (ids.length > 0) programa(c);
    }

    private static PendingIntent reloj(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Widget.class).setAction(RELOJ), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Cambia solo dos veces al día: a medianoche y al terminar la tarde. No despierta el celular. */
    static long proximo(long ahora) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ahora);
        k.set(Calendar.MINUTE, 0);
        k.set(Calendar.SECOND, 5);
        k.set(Calendar.MILLISECOND, 0);
        if (k.get(Calendar.HOUR_OF_DAY) < Agenda.TARDE) k.set(Calendar.HOUR_OF_DAY, Agenda.TARDE);
        else {
            k.set(Calendar.HOUR_OF_DAY, 0);
            k.add(Calendar.DATE, 1);
        }
        return k.getTimeInMillis();
    }

    private static void programa(Context c) { c.getSystemService(AlarmManager.class).setWindow(AlarmManager.RTC, proximo(System.currentTimeMillis()), 600_000, reloj(c)); }

    // ---------- poner desde la app ----------
    static boolean sePuedePedir(Context c) { return AppWidgetManager.getInstance(c).isRequestPinAppWidgetSupported(); }

    static boolean pide(Context c) {
        try {
            Bundle b = new Bundle();
            b.putParcelable(AppWidgetManager.EXTRA_APPWIDGET_PREVIEW, vista(c, Agenda.lee(Datos.lee(c, "widget.json"), new Date()), 340, 250));
            return AppWidgetManager.getInstance(c).requestPinAppWidget(new ComponentName(c, Widget.class), b, reloj(c));
        } catch (RuntimeException e) {
            return false;
        }
    }

    // ---------- dibujo ----------
    private static synchronized void pone(Context c, AppWidgetManager m, int id) {
        try {
            m.updateAppWidget(id, segun(c, Agenda.lee(Datos.lee(c, "widget.json"), new Date()), m.getAppWidgetOptions(id)));
        } catch (RuntimeException | OutOfMemoryError e) {
            // Si el dibujo falla, al menos queda el acceso a la app
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_lista);
            v.setTextViewText(R.id.bajo, "Toca para ver tus clases");
            v.setOnClickPendingIntent(android.R.id.background, abre(c, "hoy", "", ""));
            m.updateAppWidget(id, v);
        }
    }

    @SuppressWarnings("deprecation")
    private static RemoteViews segun(Context c, Agenda a, Bundle o) {
        if (Build.VERSION.SDK_INT >= 31) {
            List<SizeF> l = o.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
            if (l != null && !l.isEmpty()) {
                Map<SizeF, RemoteViews> v = new HashMap<>();
                for (SizeF s : l) if (v.size() < 4) v.put(s, vista(c, a, s.getWidth(), s.getHeight()));
                return new RemoteViews(v);
            }
        }
        int w0 = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), h0 = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT);
        int w1 = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH), h1 = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (w0 <= 0 || h1 <= 0) return vista(c, a, 320, 220);
        // Vertical usa ancho mínimo y alto máximo; horizontal, al revés
        return new RemoteViews(vista(c, a, w1 > 0 ? w1 : w0, h0 > 0 ? h0 : h1), vista(c, a, w0, h1));
    }

    static RemoteViews vista(Context c, Agenda a, float w, float h) {
        w = Math.max(60, Math.min(w, 900));
        h = Math.max(40, Math.min(h, 900));
        return h < 100 ? tira(c, a, w, h) : w < 210 ? chico(c, a, w, h) : lista(c, a, w, h);
    }

    /** Una fila: para tamaños de un solo espacio de alto. */
    private static RemoteViews tira(Context c, Agenda a, float w, float h) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_tira);
        // El río cruza solo bajo el dibujo, para no estorbar al texto
        fondo(c, v, w, h, p -> p.rio(Math.min(16, h * .25f), -10, h * .3f, 20, h * .5f, 40, h * .6f, 46, h + 10));
        una(c, v, a, w >= 230 * letra(c));
        return v;
    }

    /** Un curso: el que toca ahora. */
    private static RemoteViews chico(Context c, Agenda a, float w, float h) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_chico);
        // Con letra grande cede el paisaje, nunca el botón
        float l = letra(c), fijo = 28 + Math.max(34, 24 * l), linea = 17.5f * l;
        boolean cabe = !a.esHoy || h * .84f >= fijo + 40 + linea, boton = a.esHoy && cabe;
        float abajo = fijo + (boton ? 40 : 0), e = h < 135 ? 0 : Math.max(h * .16f, Math.min(Math.min(h * .36f, w / Pintor.ANCHO), h - abajo - 2 * linea));
        float izq = w - e * Pintor.ANCHO;
        fondo(c, v, w, h, p -> {
            if (e > 0) p.escena(c, izq, 0, e);
            if (e > 0 && !a.clases.isEmpty()) p.rio(9, izq + e * Pintor.ANCHO * Pintor.SALIDA, e - 2, izq + e * Pintor.ANCHO * Pintor.SALIDA - 10, e + 5, 40, e + 6, 31, e + 12, 31, e + 30);
        });
        v.setViewPadding(R.id.cuerpo, dp(c, 12), dp(c, e + 12), dp(c, 12), dp(c, 10));
        una(c, v, a, cabe);
        if (a.clases.isEmpty()) return v;
        Agenda.Clase z = a.clases.get(Math.max(0, a.actual));
        int lineas = Math.max(1, Math.min(5, (int) ((h - e - abajo) / linea)));
        v.setTextViewText(R.id.curso, z.curso);
        SpannableStringBuilder t = new SpannableStringBuilder();
        if (!a.esHoy) t.append(fuerte(a.cuando + ". ", ""));
        if (z.prueba) t.append(fuerte(a.esHoy ? "Prueba hoy. " : "Prueba. ", ""));
        t.append(z.linea);
        if (lineas > 3 && !z.queda.isEmpty()) t.append("\n").append(z.queda);
        v.setTextViewText(R.id.linea, t);
        v.setInt(R.id.linea, "setMaxLines", lineas);
        return v;
    }

    /** Contenido común de los tamaños de un solo curso. */
    private static void una(Context c, RemoteViews v, Agenda a, boolean cabeBoton) {
        v.setOnClickPendingIntent(android.R.id.background, abre(c, "hoy", "", ""));
        if (a.clases.isEmpty()) {
            v.setTextViewText(R.id.curso, a.cuenta.isEmpty() ? a.titulo : a.cuenta);
            v.setTextViewText(R.id.linea, a.cuenta.isEmpty() ? a.bajo : a.cuentaDe);
            v.setImageViewResource(R.id.objeto, R.drawable.o_barco);
            v.setViewVisibility(R.id.boton, View.GONE);
            v.setContentDescription(android.R.id.background, a.titulo + ". " + a.bajo);
            return;
        }
        Agenda.Clase z = a.clases.get(Math.max(0, a.actual));
        v.setImageViewResource(R.id.objeto, icono(z.objeto));
        SpannableStringBuilder t = new SpannableStringBuilder(z.curso);
        if (z.prueba) {
            t.append(a.esHoy ? "  Prueba hoy" : "  Prueba");
            t.setSpan(new RelativeSizeSpan(.72f), z.curso.length(), t.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        }
        v.setTextViewText(R.id.curso, t);
        v.setTextViewText(R.id.linea, a.esHoy ? z.linea : fuerte(a.cuando + ". ", z.linea));
        v.setViewVisibility(R.id.boton, a.esHoy && cabeBoton ? View.VISIBLE : View.GONE);
        v.setOnClickPendingIntent(android.R.id.background, destino(c, a, z));
        v.setContentDescription(android.R.id.background, dice(a, z));
    }

    /** El valle arriba, el río y una fila por clase. */
    private static RemoteViews lista(Context c, Agenda a, float w, float h) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_lista);
        float letra = letra(c);
        List<String[]> pies = new ArrayList<>();
        if (!a.prueba.isEmpty()) pies.add(new String[]{a.prueba, "calendario"});
        if (a.pendientes > 0 && !a.descanso) pies.add(new String[]{a.pendientes == 1 ? "1 clase atrasada" : a.pendientes > 9 ? "Hay clases atrasadas" : a.pendientes + " clases atrasadas", "pendientes"});
        if (pies.isEmpty() && !a.proyecto.isEmpty() && !a.esHoy) pies.add(new String[]{a.proyecto, "taller"});
        if (letra > 1.2f && pies.size() > 1) pies.remove(1);
        float pie = pies.isEmpty() || h < 190 ? 0 : h >= 230 ? 40 : 32, abajo = pie > 0 ? pie + 4 : 8, banda = h >= 230 ? 12 : h >= 150 ? 8 : 6;
        int total = a.clases.size();
        if (total == 0) return vacia(c, a, v, w, h, pie, pies);

        // El valle ocupa lo que sobra, sin quitarle espacio a las clases
        float base = h >= 330 ? 100 : h >= 230 ? 72 : h >= 150 ? 46 : 30;
        float cielo = Math.min(Math.max(base, h - banda - abajo - 84 * letra * total), w * .5f / Pintor.ANCHO), arriba = cielo + banda;

        // Si no caben todas, se parte por la que toca ahora
        int caben = Math.max(1, (int) ((h - arriba - abajo) / (35 * letra))), n = Math.min(total, caben);
        int desde = Math.max(0, Math.min(Math.max(0, a.actual), total - n)), ahora = a.actual - desde;
        float hay = Math.min(h - arriba - abajo, 92 * letra * n);
        // Con poco espacio, la clase que toca ocupa más que las otras (5 a 3, como en los diseños)
        boolean dobles = hay / n >= 50 * letra, destaca = !dobles && ahora >= 0 && ahora < n && hay * 5 / (5 + 3 * (n - 1)) >= 46 * letra;
        float[] alto = new float[n], centro = new float[n];
        float y = arriba;
        for (int i = 0; i < n; i++) {
            alto[i] = destaca ? hay * (i == ahora ? 5 : 3) / (5 + 3 * (n - 1)) : hay / n;
            centro[i] = y + alto[i] / 2;
            y += alto[i];
        }
        float fin = y, izq = w - cielo * Pintor.ANCHO, cx = 8 + COLUMNA / 2, sale = izq + cielo * Pintor.ANCHO * Pintor.SALIDA;
        float g = h >= 230 ? Math.min(18, hay / n * .32f) : h >= 150 ? 9 : 6;
        fondo(c, v, w, h, p -> {
            p.escena(c, izq, 0, cielo);
            float[] q = new float[10 + 2 * n];
            int k = 0;
            q[k++] = sale;
            q[k++] = cielo - 2;
            q[k++] = sale - 16;
            q[k++] = cielo + banda * .5f;
            q[k++] = cx + 26;
            q[k++] = cielo + banda * .9f;
            for (int i = 0; i < n; i++) {
                q[k++] = cx + (i % 2 == 0 ? -4 : 5);
                q[k++] = centro[i];
            }
            q[k++] = cx;
            q[k++] = fin - (pie > 0 ? 2 : 8);
            q[k++] = cx;
            q[k] = pie > 0 ? h - pie : fin - 8;
            p.rio(g, q);
            if (a.esHoy && h >= 230 && letra < 1.2f) p.barco(sale - 20 + (cx + 44 - sale) * (a.cerradas() + .5f) / total, cielo + banda * .75f, 2.6f);
        });

        v.setTextViewText(R.id.titulo, a.titulo);
        String bajo = total > n ? "Se ven " + n + " de " + total + " clases" : a.bajo;
        if (pie == 0 && total == n && !pies.isEmpty() && a.esHoy) bajo = pies.get(0)[0];
        v.setTextViewText(R.id.bajo, bajo);
        float margen = cielo >= 72 ? 12 : 6;
        v.setViewVisibility(R.id.bajo, margen + 37 * letra <= cielo + banda * .7f - g / 2 ? View.VISIBLE : View.GONE);
        v.setViewPadding(R.id.cabeza, dp(c, 14), dp(c, margen), dp(c, w - izq - 4), 0);
        v.setInt(R.id.titulo, "setMaxLines", cielo >= 90 ? 2 : 1);
        v.setInt(R.id.bajo, "setMaxLines", cielo >= 90 ? 2 : 1);
        v.setOnClickPendingIntent(android.R.id.background, abre(c, "hoy", "", ""));

        v.removeAllViews(R.id.filas);
        v.setViewPadding(R.id.filas, dp(c, 8), dp(c, arriba), dp(c, 8), dp(c, Math.max(0, h - fin)));
        for (int i = 0; i < n; i++) v.addView(R.id.filas, fila(c, a, a.clases.get(desde + i), desde + i, dobles || destaca && i == ahora, alto[i]));
        pie(c, v, pie, pies);
        return v;
    }

    /** Sin clases que mostrar: el valle se queda con todo el espacio. */
    private static RemoteViews vacia(Context c, Agenda a, RemoteViews v, float w, float h, float pie, List<String[]> pies) {
        float l = letra(c), tope = h < 150 ? 30 * l : a.cuenta.isEmpty() ? 58 * l : 74 * l, e = Math.min(h - pie - tope, w / Pintor.ANCHO);
        fondo(c, v, w, h, p -> p.escena(c, w - e * Pintor.ANCHO, h - pie - e, e));
        v.setTextViewText(R.id.titulo, a.titulo);
        v.setTextViewText(R.id.bajo, a.bajo);
        v.setViewVisibility(R.id.bajo, h >= 150 ? View.VISIBLE : View.GONE);
        v.setInt(R.id.bajo, "setMaxLines", a.cuenta.isEmpty() ? 1 : 2);
        v.setViewPadding(R.id.cabeza, dp(c, 14), dp(c, h >= 150 ? 12 : 6), dp(c, 14), 0);
        v.setOnClickPendingIntent(android.R.id.background, abre(c, "hoy", "", ""));
        v.removeAllViews(R.id.filas);
        pie(c, v, pie, pies);
        return v;
    }

    private static void pie(Context c, RemoteViews v, float pie, List<String[]> pies) {
        v.setViewVisibility(R.id.pies, pie > 0 ? View.VISIBLE : View.GONE);
        if (pie > 0) {
            v.setInt(R.id.pie1, "setMinHeight", dp(c, pie));
            v.setInt(R.id.pie2, "setMinHeight", dp(c, pie));
            pinta(c, v, R.id.pie1, pies.get(0));
            boolean dos = pies.size() > 1;
            v.setViewVisibility(R.id.pie2, dos ? View.VISIBLE : View.GONE);
            v.setViewVisibility(R.id.raya, dos ? View.VISIBLE : View.GONE);
            if (dos) pinta(c, v, R.id.pie2, pies.get(1));
        }
    }

    private static void pinta(Context c, RemoteViews v, int id, String[] q) {
        v.setTextViewText(id, q[0]);
        v.setOnClickPendingIntent(id, abre(c, q[1], "", ""));
    }

    private static RemoteViews fila(Context c, Agenda a, Agenda.Clase z, int i, boolean doble, float alto) {
        float dibujo = Math.min(alto - 2, 54);
        RemoteViews v = new RemoteViews(c.getPackageName(), doble ? R.layout.w_fila : R.layout.w_fila1);
        v.setImageViewResource(R.id.objeto, icono(z.objeto));
        int lado = dp(c, Math.max(0, (COLUMNA - dibujo) / 2)), alza = dp(c, Math.max(0, (alto - dibujo) / 2));
        v.setViewPadding(R.id.objeto, lado, alza, lado, alza);
        // Clase cerrada: un velo del color del papel, sin que se vea el río a través
        if (z.cerrada) {
            if (Build.VERSION.SDK_INT >= 31) v.setColorInt(R.id.objeto, "setColorFilter", 0x99F7F2E6, 0x99241812);
            else v.setInt(R.id.objeto, "setColorFilter", oscuro(c) ? 0x99241812 : 0x99F7F2E6);
        }
        v.setTextViewText(R.id.curso, z.curso);
        if (doble) {
            int lineas = Math.max(1, Math.min(3, (int) ((alto - 25 * letra(c)) / (18.5f * letra(c)))));
            v.setTextViewText(R.id.unidad, !z.prueba ? z.unidad : (a.esHoy ? "Prueba hoy" : "Prueba") + (z.unidad.isEmpty() ? "" : ", " + z.unidad));
            v.setTextViewText(R.id.linea, lineas > 1 && !z.queda.isEmpty() ? z.linea + "\n" + z.queda : z.linea);
            v.setInt(R.id.linea, "setMaxLines", lineas);
        } else v.setTextViewText(R.id.linea, z.prueba ? fuerte("Prueba. ", z.linea) : z.linea);
        v.setViewVisibility(R.id.boton, i == a.actual ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.listo, z.cerrada ? View.VISIBLE : View.GONE);
        v.setOnClickPendingIntent(R.id.fila, destino(c, a, z));
        v.setContentDescription(R.id.fila, dice(a, z));
        return v;
    }

    private static CharSequence fuerte(String antes, String t) {
        SpannableStringBuilder s = new SpannableStringBuilder(antes);
        s.setSpan(new StyleSpan(Typeface.BOLD), 0, antes.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        return s.append(t);
    }

    private static boolean toca(Agenda a, Agenda.Clase z) { return a.actual >= 0 && a.clases.get(a.actual) == z; }

    private static String dice(Agenda a, Agenda.Clase z) {
        return z.curso + ". " + (z.prueba ? "Prueba. " : "") + (z.unidad.isEmpty() ? "" : z.unidad + ". ") + z.linea + ". " + (z.queda.isEmpty() ? "" : z.queda + ". ")
                + (z.cerrada ? "Clase cerrada" : toca(a, z) ? "Toca para cerrar la clase" : a.esHoy ? "Por cerrar" : a.cuando);
    }

    /** Solo la clase que toca va directo al cierre: un dedo corrido en otra fila no abre un registro equivocado. */
    private static PendingIntent destino(Context c, Agenda a, Agenda.Clase z) { return abre(c, toca(a, z) ? "cerrar" : "hoy", z.curso, a.fecha); }

    private static PendingIntent abre(Context c, String ir, String curso, String fecha) {
        Intent i = new Intent(c, MainActivity.class).setData(Uri.parse("bitacora://" + ir + "/" + Uri.encode(curso) + "/" + fecha))
                .putExtra("ir", ir).putExtra("curso", curso).putExtra("fecha", fecha).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private interface Trazo { void pinta(Pintor p); }

    /** Fondo a medida. Desde Android 12 lleva versión clara y oscura, y el celular elige. */
    private static void fondo(Context c, RemoteViews v, float w, float h, Trazo t) {
        if (Build.VERSION.SDK_INT >= 31) v.setIcon(R.id.dibujo, "setImageIcon", Icon.createWithBitmap(mapa(c, w, h, false, t)), Icon.createWithBitmap(mapa(c, w, h, true, t)));
        else v.setImageViewBitmap(R.id.dibujo, mapa(c, w, h, oscuro(c), t));
    }

    private static boolean oscuro(Context c) { return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }

    private static Bitmap mapa(Context c, float w, float h, boolean noche, Trazo t) {
        float d = c.getResources().getDisplayMetrics().density;
        Pintor p = new Pintor(w, h, Math.min(d, 2), c.getResources().getDimension(R.dimen.w_radio) / d, noche);
        t.pinta(p);
        return p.listo();
    }

    private static float letra(Context c) { return Math.max(1, c.getResources().getConfiguration().fontScale); }

    private static int dp(Context c, float n) { return Math.round(n * c.getResources().getDisplayMetrics().density); }

    private static int icono(String n) {
        switch (n) {
            case "barco": return R.drawable.o_barco;
            case "tren": return R.drawable.o_tren;
            case "cofre": return R.drawable.o_cofre;
            case "castillo": return R.drawable.o_castillo;
            case "prensa": return R.drawable.o_prensa;
            default: return R.drawable.o_cupula;
        }
    }
}
