package cl.bitacora.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Muestra Bitácora desde los archivos de la app y le presta lo que solo Android puede hacer. */
public class MainActivity extends Activity {
    private static final String SITIO = "https://appassets.androidplatform.net/";
    private static final int GUARDAR = 1, ABRIR = 2, PERMISO = 3;
    private static int caidas;
    private static long ultima;

    private WebView web, hoja;
    private View tapa;
    private boolean lista, pidioWidget, seFue;
    private int antesWidget;
    private Actualiza actualiza;
    private long buscada;
    private String pendTexto, pendTipo = "", irA, irCurso, irFecha;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(false);
        FrameLayout raiz = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF7F2E6);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Puente(), "Nativo");
        web.setWebViewClient(new Cliente());
        raiz.addView(web);
        tapa = creaTapa();
        raiz.addView(tapa);
        setContentView(raiz);
        actualiza = new Actualiza(this, new Oyente());
        // Si Android recrea la app, no se repite el toque que la abrió
        toma(b == null ? getIntent() : null);
        web.loadUrl(SITIO + "index.html");
        avisaWebViewAntiguo();
    }

    // ---------- portada: el logo mientras carga la página ----------
    private View creaTapa() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setBackgroundColor(0xFFF7F2E6);
        l.setClickable(true);
        float d = getResources().getDisplayMetrics().density;
        ImageView i = new ImageView(this);
        i.setImageResource(R.drawable.logo);
        i.setContentDescription("Bitácora");
        i.setAdjustViewBounds(true);
        i.setMaxWidth((int) (330 * d));
        LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-1, 0, 1);
        q.setMargins((int) (28 * d), (int) (24 * d), (int) (28 * d), (int) (24 * d));
        l.addView(i, q);
        return l;
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        if (lista) busca();
        if (pidioWidget && seFue) web.postDelayed(this::miraWidget, 900);
        if (Widget.puestos(this).length > 0) new Thread(() -> Widget.refresca(this)).start();
        if (Build.VERSION.SDK_INT < 33) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.__ya&&__ya()", null);
        seFue = true;
        // En Android 12 o menor, tapa el contenido en la lista de apps recientes
        if (Build.VERSION.SDK_INT < 33) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        actualiza.cierra();
        ((FrameLayout) web.getParent()).removeView(web);
        web.destroy();
        if (hoja != null) hoja.destroy();
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (tapa.getVisibility() == View.VISIBLE) { moveTaskToBack(true); return; }
        if (web.canGoBack()) web.goBack(); else moveTaskToBack(true);
    }

    // ---------- abrir desde el widget ----------
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        toma(i);
        if (lista) salta();
    }

    private void toma(Intent i) {
        // Al volver desde la lista de apps recientes no se repite el toque del widget
        boolean viejo = i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        irA = viejo ? null : i.getStringExtra("ir");
        irCurso = viejo ? null : i.getStringExtra("curso");
        irFecha = viejo ? null : i.getStringExtra("fecha");
        if (irA != null) setIntent(new Intent());
    }

    private void muestra() {
        if (lista) return;
        lista = true;
        tapa.animate().alpha(0).setDuration(260).withEndAction(() -> tapa.setVisibility(View.GONE));
        salta();
        busca();
    }

    /** Busca una versión nueva al abrir y, si la app sigue abierta, cada tres horas. */
    private void busca() {
        long ya = SystemClock.elapsedRealtime();
        if (buscada > 0 && ya - buscada < 3 * 3_600_000L) return;
        buscada = ya;
        actualiza.busca();
    }

    private final class Oyente implements Actualiza.Oye {
        @Override public void hay(JSONObject v) { js("window.__version&&__version(" + v + ")"); }
        @Override public void alDia() { js("window.__alDia&&__alDia()"); }
        @Override public void sinRed() {
            buscada = 0;
            js("window.__sinRed&&__sinRed()");
        }
        @Override public void avance(int p) { js("window.__avance&&__avance(" + p + ")"); }
        @Override public void falla(String s) { js("window.__falla&&__falla(" + JSONObject.quote(s) + ")"); }
    }

    /** Tras pedir el widget: avisa si quedó puesto y, si el celular no respondió, muestra cómo hacerlo a mano. */
    private void miraWidget() {
        if (!pidioWidget) return;
        boolean mas = Widget.puestos(this).length > antesWidget;
        pidioWidget = false;
        if (mas) js("window.__widget&&__widget()");
        else if (!seFue) js("window.__widgetMano&&__widgetMano()");
    }

    private void salta() {
        if (irA == null) return;
        js("window.__abre&&__abre(" + JSONObject.quote(irA) + "," + JSONObject.quote(irCurso == null ? "" : irCurso) + "," + JSONObject.quote(irFecha == null ? "" : irFecha) + ")");
        irA = null;
    }

    private void js(String s) { web.evaluateJavascript(s, null); }

    private void avisa(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    private void avisaWebViewAntiguo() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        if (p == null || p.versionName == null) return;
        try {
            if (Integer.parseInt(p.versionName.split("\\.")[0]) < 108) avisa("Actualiza «Android System WebView» en Play Store para que Bitácora funcione bien");
        } catch (NumberFormatException e) {
            // Versión con otro formato: se sigue igual
        }
    }

    // ---------- archivos elegidos por la persona ----------
    @Override
    protected void onActivityResult(int que, int res, Intent d) {
        super.onActivityResult(que, res, d);
        if (que == PERMISO) {
            if (actualiza.puede()) actualiza.instala();
            else js("window.__falla&&__falla('Falta el permiso para instalar')");
            return;
        }
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (u == null) { pendTexto = null; return; }
        try {
            if (que == GUARDAR && pendTexto != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
                    if (o == null) throw new IOException("sin salida");
                    o.write(pendTexto.getBytes(StandardCharsets.UTF_8));
                }
                js(pendTipo.equals("respaldo") ? "__respaldado()" : "__archivo()");
            } else if (que == ABRIR) {
                try (InputStream i = getContentResolver().openInputStream(u)) {
                    if (i == null) throw new IOException("sin entrada");
                    ByteArrayOutputStream o = new ByteArrayOutputStream();
                    byte[] b = new byte[16384];
                    for (int n; (n = i.read(b)) > 0; ) {
                        o.write(b, 0, n);
                        if (o.size() > 20_000_000) throw new IOException("muy grande");
                    }
                    js("__recuperado(" + JSONObject.quote(o.toString("UTF-8")) + ")");
                }
            }
        } catch (IOException | SecurityException e) {
            avisa("No se pudo usar ese archivo");
        }
        pendTexto = null;
    }

    private void elige(Intent i, int que) {
        try {
            startActivityForResult(i, que);
        } catch (ActivityNotFoundException e) {
            avisa("Este celular no tiene un selector de archivos");
        }
    }

    // ---------- lo que la página puede pedir ----------
    private final class Puente {
        @JavascriptInterface public String leer() { return Datos.lee(MainActivity.this, "datos.json"); }

        @JavascriptInterface public void guardar(String t) {
            try {
                Datos.copiaDelDia(MainActivity.this);
                Datos.escribe(MainActivity.this, "datos.json", t);
            } catch (IOException e) {
                runOnUiThread(() -> avisa("No se pudo guardar. Revisa el espacio del celular"));
            }
        }

        @JavascriptInterface public void widget(String t) {
            try {
                Datos.escribe(MainActivity.this, "widget.json", t);
                Widget.refresca(MainActivity.this);
            } catch (IOException e) {
                // El widget se actualizará en el próximo guardado
            }
        }

        @JavascriptInterface public void archivo(String nombre, String mime, String texto) { archivo(nombre, mime, texto, ""); }

        @JavascriptInterface public void archivo(String nombre, String mime, String texto, String tipo) {
            runOnUiThread(() -> {
                pendTexto = texto;
                pendTipo = tipo;
                elige(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, nombre), GUARDAR);
            });
        }

        @JavascriptInterface public void recuperar() {
            runOnUiThread(() -> elige(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ABRIR));
        }

        /** "si" si ya está puesto, "no" si se puede poner desde aquí, "mano" si la pantalla de inicio no lo permite. */
        @JavascriptInterface public String tieneWidget() {
            return Widget.puestos(MainActivity.this).length > 0 ? "si" : Widget.sePuedePedir(MainActivity.this) ? "no" : "mano";
        }

        @JavascriptInterface public void ponerWidget() {
            runOnUiThread(() -> {
                antesWidget = Widget.puestos(MainActivity.this).length;
                seFue = false;
                pidioWidget = Widget.pide(MainActivity.this);
                if (!pidioWidget) js("window.__widgetMano&&__widgetMano()");
                else web.postDelayed(() -> { if (!seFue) miraWidget(); }, 3500);
            });
        }

        @JavascriptInterface public void buscar() { runOnUiThread(() -> actualiza.busca()); }

        /** Descarga e instala la versión nueva. La primera vez, Android pide permiso para esta app. */
        @JavascriptInterface public void actualizar() {
            runOnUiThread(() -> {
                if (actualiza.puede()) { actualiza.instala(); return; }
                try {
                    startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())), PERMISO);
                } catch (ActivityNotFoundException e) {
                    navegador();
                }
            });
        }

        @JavascriptInterface public void navegador() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(Actualiza.DESCARGA)));
                } catch (ActivityNotFoundException e) {
                    avisa("Este celular no tiene navegador");
                }
            });
        }

        @JavascriptInterface public void copiar(String t) {
            runOnUiThread(() -> {
                ClipboardManager p = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (p != null) p.setPrimaryClip(ClipData.newPlainText("Bitácora", t));
            });
        }

        @JavascriptInterface public void imprimir(String html, String nombre) {
            runOnUiThread(() -> {
                hoja = new WebView(MainActivity.this);
                hoja.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView v, String u) {
                        PrintManager m = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        if (m == null) { avisa("Este celular no permite crear PDF"); return; }
                        m.print(nombre, v.createPrintDocumentAdapter(nombre), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.NA_LETTER).build());
                    }
                });
                hoja.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
            });
        }

        @JavascriptInterface public void pantalla(boolean encendida) {
            runOnUiThread(() -> {
                if (encendida) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface public void vibrar() {
            Vibrator v = getSystemService(Vibrator.class);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(8, VibrationEffect.DEFAULT_AMPLITUDE));
        }
    }

    // ---------- la página sale solo de los archivos de la app ----------
    private final class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String u = r.getUrl().toString();
            if (u.startsWith(SITIO)) {
                String p = r.getUrl().getPath();
                p = p == null || p.length() < 2 ? "index.html" : p.substring(1);
                try {
                    return new WebResourceResponse(tipo(p), p.matches(".*\\.(html|js)$") ? "UTF-8" : null, getAssets().open("www/" + p));
                } catch (IOException e) {
                    return nada();
                }
            }
            return u.startsWith("data:") || u.startsWith("blob:") ? null : nada();
        }

        private WebResourceResponse nada() {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "No existe", null, new ByteArrayInputStream(new byte[0]));
        }

        private String tipo(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".jpg")) return "image/jpeg";
            if (p.endsWith(".woff2")) return "font/woff2";
            return "application/octet-stream";
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith(SITIO); }

        @Override public void onPageFinished(WebView v, String u) {
            if (lista) return;
            v.postVisualStateCallback(1, new WebView.VisualStateCallback() {
                @Override public void onComplete(long id) { muestra(); }
            });
            // Por si el aviso de "ya se ve" no llega
            v.postDelayed(MainActivity.this::muestra, 2500);
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Reabre la página, pero no más de tres veces seguidas
            long ya = SystemClock.elapsedRealtime();
            caidas = ya - ultima < 60_000 ? caidas + 1 : 1;
            ultima = ya;
            if (caidas < 3) recreate();
            else {
                avisa("Bitácora no pudo abrir su pantalla. Actualiza «Android System WebView» en Play Store. Tus datos siguen guardados");
                finish();
            }
            return true;
        }
    }
}
