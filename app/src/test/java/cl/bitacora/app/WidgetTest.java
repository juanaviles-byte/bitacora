package cl.bitacora.app;

import static org.junit.Assert.*;

import android.app.Activity;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.view.View;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileOutputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 34, qualifiers = "es-rCL-w411dp-h891dp-xhdpi")
public class WidgetTest {
    private static final String[][] Q = {
        {"5°A", "barco", "Toca: la conquista de Chile", "La Conquista"}, {"6°A", "tren", "Toca: la expansión del territorio hacia el sur", "Chile en el siglo XIX"},
        {"6°B", "cofre", "Quedaste en: la riqueza del salitre", "El salitre"}, {"7°A", "castillo", "Toca: la ciudad medieval", "Edad Media"},
        {"8°A", "prensa", "Toca: Lutero y la Reforma", "La Reforma"}, {"8°B", "cupula", "Quedaste en: el humanismo", "Renacimiento"}};
    private static final int[][] HOR = {{0, 3, 5}, {1, 3, 5}, {1, 2}, {4}, {0, 2, 4}};

    @Before public void zona() { TimeZone.setDefault(TimeZone.getTimeZone("America/Santiago")); }

    static Date en(String s) throws Exception { return new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).parse(s); }

    /** Datos ficticios desde el lunes 8 de marzo de 2027. */
    static JSONObject datos(int cerradasHoy) throws Exception {
        JSONObject dias = new JSONObject();
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        java.util.Calendar k = java.util.Calendar.getInstance();
        k.setTime(en("2027-03-08 08:00"));
        for (int n = 0; n < 130; n++, k.add(java.util.Calendar.DATE, 1)) {
            String x = f.format(k.getTime());
            int d = k.get(java.util.Calendar.DAY_OF_WEEK) - 2;
            if (x.equals("2027-03-26")) dias.put(x, new JSONObject().put("l", "Viernes Santo").put("h", x));
            else if (x.compareTo("2027-07-05") >= 0 && x.compareTo("2027-07-16") <= 0) dias.put(x, new JSONObject().put("l", "Vacaciones de invierno").put("h", "2027-07-16"));
            else if (d >= 0 && d < 5) {
                JSONArray c = new JSONArray();
                for (int i = 0; i < HOR[d].length; i++) {
                    String[] q = Q[HOR[d][i]];
                    boolean ya = n == 1 && i < cerradasHoy;
                    c.put(new JSONArray().put(q[0]).put(q[1]).put(ya ? "Vieron: " + q[2].replaceAll("^[^:]*: ", "") : q[2]).put(ya ? 1 : 0).put(q[3]).put(!ya && q[2].startsWith("Toca") ? "Quedaste en: el feudalismo y los señores" : ""));
                }
                dias.put(x, new JSONObject().put("c", c));
            }
        }
        for (Object o : new Object[]{0}) dias.getJSONObject("2027-03-08").getJSONArray("c").getJSONArray(0).put(3, 1);
        return new JSONObject().put("gen", "2027-03-08").put("dias", dias).put("pend", 0).put("pj", "Cronocartas: revisar las cartas de 7°")
            .put("ev", new JSONArray().put(new JSONArray().put("2027-03-09").put("Prueba 7°A").put("7°A").put("P")).put(new JSONArray().put("2027-03-10").put("Salida 6°B").put("6°B").put("A")).put(new JSONArray().put("2027-03-11").put("Prueba 8°A").put("8°A").put("P")));
    }

    private void foto(String n, Agenda a, float w, float h) throws Exception {
        Activity c = Robolectric.buildActivity(Activity.class).setup().get();
        float d = c.getResources().getDisplayMetrics().density;
        FrameLayout f = new FrameLayout(c);
        View v = Widget.vista(c, a, w, h).apply(c, f);
        int x = Math.round(w * d), y = Math.round(h * d);
        v.measure(View.MeasureSpec.makeMeasureSpec(x, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(y, View.MeasureSpec.EXACTLY));
        v.layout(0, 0, x, y);
        Bitmap b = Bitmap.createBitmap(x, y, Bitmap.Config.ARGB_8888);
        v.draw(new Canvas(b));
        File p = new File("build/widget");
        p.mkdirs();
        try (FileOutputStream o = new FileOutputStream(new File(p, n + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }

    private Agenda dia(int cerradas, String cuando) throws Exception { return Agenda.lee(datos(cerradas).toString(), en(cuando)); }

    @Test public void decide() throws Exception {
        Agenda a = dia(1, "2027-03-09 10:00");
        assertEquals("Martes 9", a.titulo); assertEquals("Quedan 2 por cerrar", a.bajo); assertEquals(1, a.actual); assertTrue(a.esHoy);
        assertEquals("lo que pasó ayer sin cerrar cuenta", 2, a.pendientes); assertEquals("la prueba de hoy ya va en su fila", "Salida 6°B, mañana", a.prueba); assertTrue(a.clases.get(1).prueba);
        assertFalse("una salida no es una prueba", dia(1, "2027-03-10 10:00").clases.get(1).prueba); assertEquals("Prueba 8°A, mañana", dia(1, "2027-03-10 18:00").prueba.replace("Salida 6°B, hoy", "Prueba 8°A, mañana"));
        assertEquals("Lunes", dia(0, "2027-03-26 11:00").cuando);
        a = dia(3, "2027-03-09 14:00"); assertEquals("Mañana, miércoles 10", a.titulo); assertEquals("Hoy quedó todo cerrado", a.bajo); assertEquals("Salida 6°B, mañana", a.prueba); assertFalse(a.esHoy);
        a = dia(1, "2027-03-09 20:30"); assertEquals("Mañana, miércoles 10", a.titulo); assertEquals("lo de hoy va aparte", 2, a.pendientes); assertEquals("Hoy quedaron 2 sin cerrar", a.bajo);
        a = dia(0, "2027-03-13 11:00"); assertEquals("Lunes 15", a.titulo); assertEquals("Tus próximas clases", a.bajo);
        a = dia(0, "2027-03-26 11:00"); assertEquals("Viernes Santo", a.titulo); assertEquals("Vuelves el lunes", a.bajo); assertEquals("5°A", a.clases.get(0).curso);
        a = dia(0, "2027-07-05 11:00"); assertEquals("Vacaciones de invierno", a.titulo); assertEquals("Hasta el 16 de julio", a.bajo);
        a = dia(0, "2029-01-01 10:00"); assertTrue(a.clases.isEmpty());
        assertEquals("Bitácora", Agenda.lee("", new Date()).titulo); assertEquals("Bitácora", Agenda.lee("{roto", new Date()).titulo);
        // Datos que dejó la versión anterior, sin unidad ni fecha de creación
        JSONObject v = datos(0); v.remove("gen"); v.remove("pj");
        assertEquals(3, Agenda.lee(v.toString(), en("2027-03-09 10:00")).clases.size());
    }

    /** Lo que ve quien instala la app en vacaciones de verano. */
    @Test public void verano() throws Exception {
        String t = new String(java.nio.file.Files.readAllBytes(new File("src/test/hoy.txt").toPath()), java.nio.charset.StandardCharsets.UTF_8);
        Agenda a = Agenda.lee(t, en("2026-12-24 12:00"));
        assertEquals("Vacaciones de verano", a.titulo); assertEquals("Vuelves el miércoles 3 de marzo\nFaltan 69 días. Partes con 6°A y 6°B", a.bajo); assertTrue(a.clases.isEmpty());
        assertEquals("a pocos días vuelven las clases", 2, Agenda.lee(t, en("2027-02-26 12:00")).clases.size());
        foto("v_medio", a, 360, 270); foto("v_grande", a, 360, 380); foto("v_bajo", a, 360, 180); foto("v_chico", a, 165, 185); foto("v_tira", a, 360, 78);
    }

    @Test public void reloj() throws Exception {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US);
        assertEquals("2027-03-09 20:00", f.format(new Date(Widget.proximo(en("2027-03-09 10:10").getTime()))));
        assertEquals("2027-03-10 00:00", f.format(new Date(Widget.proximo(en("2027-03-09 20:00").getTime()))));
        assertEquals("2027-04-01 00:00", f.format(new Date(Widget.proximo(en("2027-03-31 23:59").getTime()))));
    }

    @Test public void fotos() throws Exception {
        Agenda hoy = dia(1, "2027-03-09 10:00"), fin = dia(3, "2027-03-09 14:00"), vac = dia(0, "2027-03-26 11:00"), uno = dia(0, "2027-03-11 09:00");
        foto("a_grande", hoy, 360, 380); foto("b_medio", hoy, 360, 270); foto("c_bajo", hoy, 360, 180); foto("d_minimo", hoy, 330, 120);
        foto("e_chico", hoy, 165, 185); foto("f_tira", hoy, 360, 78); foto("g_fin", fin, 360, 270); foto("h_vac", vac, 360, 270);
        foto("i_uno", uno, 360, 270); foto("j_vacio", Agenda.lee("", new Date()), 360, 270); foto("k_chicofin", fin, 165, 185); foto("l_vac_chico", vac, 150, 150); foto("h_vaclarga", dia(0, "2027-07-05 11:00"), 360, 270);
        foto("m_mini", hoy, 150, 115); foto("m_minitira", hoy, 160, 78);
        foto("muestra", hoy, 360, 270);
    }

    @Test @Config(qualifiers = "es-rCL-w411dp-h891dp-night-xhdpi") public void noche() throws Exception {
        foto("n_medio", dia(1, "2027-03-09 10:00"), 360, 270); foto("n_chico", dia(1, "2027-03-09 10:00"), 165, 185); foto("n_vac", dia(0, "2027-07-05 11:00"), 360, 270);
    }

    @Test @Config(fontScale = 1.5f) public void letraGrande() throws Exception {
        foto("z_medio", dia(1, "2027-03-09 10:00"), 360, 270); foto("z_bajo", dia(1, "2027-03-09 10:00"), 360, 180); foto("z_chico", dia(1, "2027-03-09 10:00"), 165, 185);
    }

    @Test @Config(sdk = 28) public void android9() throws Exception { foto("y_nueve", dia(1, "2027-03-09 10:00"), 360, 270); }

    @Test public void puesto() {
        Context c = RuntimeEnvironment.getApplication();
        int id = org.robolectric.Shadows.shadowOf(android.appwidget.AppWidgetManager.getInstance(c)).createWidget(Widget.class, R.layout.w_lista);
        assertEquals(1, Widget.puestos(c).length);
        assertTrue(id > 0);
        Widget.refresca(c);
        assertNotNull(org.robolectric.Shadows.shadowOf(c.getSystemService(android.app.AlarmManager.class)).getNextScheduledAlarm());
    }
}
