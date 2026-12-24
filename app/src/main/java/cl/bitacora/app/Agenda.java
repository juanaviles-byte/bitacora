package cl.bitacora.app;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Decide qué le sirve al docente ahora mismo, a partir de lo que guardó la app. No tiene nombres ni notas. */
final class Agenda {
    private static final Locale CL = new Locale("es", "CL");
    /** Desde esta hora se mira el día siguiente. */
    static final int TARDE = 20;

    static final class Clase {
        String curso = "", objeto = "", unidad = "", linea = "", queda = "";
        boolean cerrada, prueba;
    }

    String titulo = "Bitácora", bajo = "Ábrela una vez para ver aquí tus clases", fecha = "", cuando = "";
    /** Cuenta regresiva de un descanso largo, para los tamaños chicos. */
    String cuenta = "", cuentaDe = "";
    final List<Clase> clases = new ArrayList<>();
    /** Las clases son de hoy y se pueden cerrar. */
    boolean esHoy;
    /** Hoy es feriado o vacaciones. */
    boolean descanso;
    /** Clase que sigue por cerrar, o -1. */
    int actual = -1;
    String prueba = "", proyecto = "";
    int pendientes, sinHoy;

    private static SimpleDateFormat iso() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US); }

    private static String escribe(String f, String forma) {
        try {
            Date d = iso().parse(f);
            return d == null ? f : new SimpleDateFormat(forma, CL).format(d).replace(".", "");
        } catch (ParseException e) {
            return f;
        }
    }

    private static String mayus(String s) { return s.isEmpty() ? s : s.substring(0, 1).toUpperCase(CL) + s.substring(1); }

    private static String suma(String f, int n) {
        Calendar k = Calendar.getInstance();
        try {
            Date d = iso().parse(f);
            if (d != null) k.setTime(d);
        } catch (ParseException e) {
            return f;
        }
        k.add(Calendar.DATE, n);
        return iso().format(k.getTime());
    }

    private static int entre(String a, String b) {
        int n = 0;
        while (a.compareTo(b) < 0 && n < 400) {
            a = suma(a, 1);
            n++;
        }
        return n;
    }

    private static String en(String hoy, String f) {
        int n = entre(hoy, f);
        return n == 0 ? "hoy" : n == 1 ? "mañana" : n < 7 ? "el " + escribe(f, "EEEE") : "el " + escribe(f, "d 'de' MMMM");
    }

    static Agenda lee(String texto, Date ahora) {
        Agenda a = new Agenda();
        if (texto.isEmpty()) return a;
        try {
            a.arma(new JSONObject(texto), ahora);
        } catch (JSONException e) {
            a.clases.clear();
            a.titulo = "Bitácora";
            a.bajo = "Abre la app para actualizar tus clases";
        }
        return a;
    }

    private void arma(JSONObject o, Date ahora) throws JSONException {
        JSONObject dias = o.getJSONObject("dias");
        String hoy = iso().format(ahora);
        Calendar k = Calendar.getInstance();
        k.setTime(ahora);
        boolean tarde = k.get(Calendar.HOUR_OF_DAY) >= TARDE;

        JSONObject d = dias.optJSONObject(hoy);
        boolean libreHoy = d != null && d.has("l"), claseHoy = d != null && d.has("c");
        descanso = libreHoy;
        int faltan = claseHoy ? faltan(d.getJSONArray("c")) : 0;
        boolean usaHoy = claseHoy && faltan > 0 && !tarde;

        // Las clases que pasaron desde la última vez que se abrió la app también cuentan como pendientes
        pendientes = o.optInt("pend");
        String gen = o.optString("gen", hoy);
        for (String f = gen; f.compareTo(hoy) < 0; f = suma(f, 1)) {
            JSONObject x = dias.optJSONObject(f);
            if (x != null && x.has("c")) pendientes += faltan(x.getJSONArray("c"));
        }
        if (claseHoy && tarde) sinHoy = faltan;

        // Próximo día con clases, saltando fines de semana, feriados y vacaciones
        fecha = hoy;
        if (!usaHoy) {
            fecha = "";
            for (int i = 1; i < 130 && fecha.isEmpty(); i++) {
                JSONObject x = dias.optJSONObject(suma(hoy, i));
                if (x != null && x.has("c")) fecha = suma(hoy, i);
            }
        }
        JSONArray ev = o.optJSONArray("ev");
        if (!fecha.isEmpty()) {
            JSONArray c = dias.getJSONObject(fecha).getJSONArray("c");
            for (int i = 0; i < c.length(); i++) {
                JSONArray q = c.getJSONArray(i);
                Clase z = new Clase();
                z.curso = q.getString(0);
                z.objeto = q.getString(1);
                z.linea = q.getString(2);
                z.cerrada = q.optInt(3) == 1;
                z.unidad = q.optString(4);
                z.queda = q.optString(5);
                for (int j = 0; ev != null && j < ev.length(); j++) {
                    JSONArray e = ev.getJSONArray(j);
                    if (e.getString(0).equals(fecha) && e.optString(2).equals(z.curso) && e.optString(3, "P").equals("P")) z.prueba = true;
                }
                clases.add(z);
                if (usaHoy && !z.cerrada && actual < 0) actual = i;
            }
        }
        esHoy = usaHoy;
        if (!usaHoy && !fecha.isEmpty()) {
            int n = entre(hoy, fecha);
            cuando = n == 1 ? "Mañana" : n < 7 ? mayus(escribe(fecha, "EEEE")) : mayus(escribe(fecha, "EEEE d 'de' MMMM"));
        }

        String dia = fecha.isEmpty() ? "" : entre(hoy, fecha) == 1 ? "Mañana, " + escribe(fecha, "EEEE d") : mayus(escribe(fecha, "EEEE d"));
        if (usaHoy) {
            titulo = dia;
            int n = clases.size();
            bajo = faltan == n ? (n == 1 ? "1 clase hoy" : n + " clases hoy") : faltan == 1 ? "Queda 1 por cerrar" : "Quedan " + faltan + " por cerrar";
        } else if (fecha.isEmpty()) {
            titulo = libreHoy ? d.getString("l") : mayus(escribe(hoy, "EEEE d"));
            bajo = libreHoy ? "Hasta " + en(hoy, d.optString("h", hoy)) : "Abre la app para ver tus próximas clases";
        } else {
            int n = entre(hoy, fecha);
            if (libreHoy) {
                titulo = d.getString("l");
                String dia1 = escribe(fecha, "EEEE d 'de' MMMM");
                bajo = "Vuelves " + (n < 7 ? en(hoy, fecha) : "el " + dia1);
                if (n > 6) {
                    // Falta mucho para esas clases: basta la cuenta regresiva
                    StringBuilder s = new StringBuilder();
                    for (int i = 0; i < clases.size(); i++) s.append(i == 0 ? "" : i == clases.size() - 1 ? " y " : ", ").append(clases.get(i).curso);
                    bajo += "\nFaltan " + n + " días. Partes con " + s;
                    cuenta = n + " días";
                    cuentaDe = "para volver a clases, el " + dia1;
                    clases.clear();
                }
            } else {
                titulo = dia;
                bajo = claseHoy && faltan == 0 ? "Hoy quedó todo cerrado" : sinHoy == 1 ? "Hoy quedó 1 clase sin cerrar" : sinHoy > 1 ? "Hoy quedaron " + sinHoy + " sin cerrar" : clases.size() == 1 ? "Tu próxima clase" : "Tus próximas clases";
            }
        }
        for (int j = 0; ev != null && j < ev.length() && prueba.isEmpty(); j++) {
            JSONArray e = ev.getJSONArray(j);
            String f = e.getString(0);
            // Lo de hoy deja de avisarse cuando el día ya terminó
            if (f.compareTo(hoy) < 0 || entre(hoy, f) > 21 || f.equals(hoy) && claseHoy && !usaHoy) continue;
            // La fila del curso ya lo dice
            boolean dicho = false;
            if (f.equals(fecha)) for (Clase z : clases) dicho |= z.prueba && z.curso.equals(e.optString(2));
            if (dicho) continue;
            int n = entre(hoy, f);
            prueba = e.getString(1) + ", " + (n == 0 ? "hoy" : n == 1 ? "mañana" : escribe(f, "EEE d"));
        }
        proyecto = o.optString("pj");
    }

    private static int faltan(JSONArray c) throws JSONException {
        int n = 0;
        for (int i = 0; i < c.length(); i++) if (c.getJSONArray(i).optInt(3) != 1) n++;
        return n;
    }

    int cerradas() {
        int n = 0;
        for (Clase c : clases) if (c.cerrada) n++;
        return n;
    }
}
