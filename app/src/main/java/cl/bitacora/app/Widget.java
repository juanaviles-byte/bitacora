package cl.bitacora.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Clases del día, dónde quedó cada curso y lo próximo. Nunca muestra nombres ni notas. */
public class Widget extends AppWidgetProvider {
    private static final Locale CL = new Locale("es", "CL");
    private static final int[] FILA = {R.id.f1, R.id.f2, R.id.f3}, ICONO = {R.id.i1, R.id.i2, R.id.i3}, CURSO = {R.id.c1, R.id.c2, R.id.c3}, TEXTO = {R.id.t1, R.id.t2, R.id.t3};

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        RemoteViews v = arma(c);
        for (int id : ids) m.updateAppWidget(id, v);
    }

    static void refresca(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, Widget.class));
        if (ids.length > 0) m.updateAppWidget(ids, arma(c));
    }

    private static SimpleDateFormat iso() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US); }

    private static String may(String s) { return s.isEmpty() ? s : s.substring(0, 1).toUpperCase(CL) + s.substring(1); }

    private static String fecha(String f, String forma) {
        try {
            Date d = iso().parse(f);
            return d == null ? f : new SimpleDateFormat(forma, CL).format(d);
        } catch (ParseException e) {
            return f;
        }
    }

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

    private static PendingIntent abre(Context c, String curso, int n) {
        Intent i = new Intent(c, MainActivity.class).setAction("abrir" + n).putExtra("ir", "hoy").putExtra("curso", curso).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, n, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static RemoteViews arma(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setOnClickPendingIntent(R.id.raiz, abre(c, "", 0));
        for (int f : FILA) v.setViewVisibility(f, View.GONE);
        v.setViewVisibility(R.id.nota, View.GONE);
        v.setViewVisibility(R.id.pie, View.GONE);
        String t = Datos.lee(c, "widget.json");
        if (t.isEmpty()) return nota(v, "Bitácora", "Abre la app una vez para ver aquí tus clases.");
        try {
            JSONObject o = new JSONObject(t), dias = o.getJSONObject("dias");
            String hoy = iso().format(new Date());
            JSONObject d = dias.optJSONObject(hoy);
            String f = hoy;
            if (d == null) {
                Calendar k = Calendar.getInstance();
                for (int i = 0; i < 7 && d == null; i++) {
                    k.add(Calendar.DATE, 1);
                    f = iso().format(k.getTime());
                    d = dias.optJSONObject(f);
                }
            }
            if (d == null) nota(v, may(fecha(hoy, "EEEE d")), "Abre la app para actualizar tus clases.");
            else if (d.has("l")) {
                String h = d.optString("h", f), pj = o.optString("pj");
                nota(v, d.getString("l"), (h.equals(f) ? "Sin clases el " + fecha(f, "EEEE d") + "." : "Hasta el " + fecha(h, "d 'de' MMMM") + ".") + (pj.isEmpty() ? "" : "\n" + pj));
            } else {
                v.setTextViewText(R.id.dia, may(fecha(f, "EEEE d")));
                JSONArray a = d.getJSONArray("c");
                for (int i = 0; i < Math.min(3, a.length()); i++) {
                    JSONArray q = a.getJSONArray(i);
                    v.setViewVisibility(FILA[i], View.VISIBLE);
                    v.setImageViewResource(ICONO[i], icono(q.getString(1)));
                    v.setTextViewText(CURSO[i], q.getString(0));
                    v.setTextViewText(TEXTO[i], (q.optInt(3) == 1 ? "✓ " : "") + q.getString(2));
                    v.setOnClickPendingIntent(FILA[i], abre(c, q.getString(0), i + 1));
                }
            }
            pie(v, o, hoy);
        } catch (JSONException e) {
            return nota(v, "Bitácora", "Abre la app para actualizar tus clases.");
        }
        return v;
    }

    private static void pie(RemoteViews v, JSONObject o, String hoy) throws JSONException {
        String s = "";
        JSONArray ev = o.getJSONArray("ev");
        for (int i = 0; i < ev.length() && s.isEmpty(); i++) {
            JSONArray e = ev.getJSONArray(i);
            if (e.getString(0).compareTo(hoy) >= 0) s = e.getString(1) + ": " + (e.getString(0).equals(hoy) ? "hoy" : fecha(e.getString(0), "EEEE d MMM"));
        }
        int p = o.optInt("pend");
        if (s.isEmpty() && p > 0) s = p == 1 ? "1 clase sin registrar" : p + " clases sin registrar";
        if (s.isEmpty()) return;
        v.setViewVisibility(R.id.pie, View.VISIBLE);
        v.setTextViewText(R.id.pie, s);
    }

    private static RemoteViews nota(RemoteViews v, String t, String s) {
        v.setTextViewText(R.id.dia, t);
        v.setViewVisibility(R.id.nota, View.VISIBLE);
        v.setTextViewText(R.id.nota, s);
        return v;
    }
}
