package cl.bitacora.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintManager;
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
import android.widget.Button;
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
    private static final int GUARDAR = 1, ABRIR = 2, CLAVE = 3;
    private static final long GRACIA = 60_000;
    private static int caidas;
    private static long ultima;

    private WebView web, hoja;
    private View tapa;
    private Button boton;
    private SharedPreferences ajustes;
    private boolean abierto, pidiendo, fuera, lista;
    private long salida;
    private String pendTexto, pendTipo = "", irA, irCurso;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        ajustes = getSharedPreferences("ajustes", MODE_PRIVATE);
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
        toma(getIntent());
        web.loadUrl(SITIO + "index.html");
        avisaWebViewAntiguo();
    }

    // ---------- portada: logo al abrir y pantalla de bloqueo ----------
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
        q.setMargins((int) (28 * d), (int) (24 * d), (int) (28 * d), 0);
        l.addView(i, q);
        boton = new Button(this);
        boton.setText("Desbloquear");
        boton.setAllCaps(false);
        boton.setTextSize(17);
        boton.setTextColor(Color.WHITE);
        boton.setBackgroundColor(0xFFB9502A);
        boton.setOnClickListener(v -> pideClave());
        // Ocupa su lugar aunque no se vea, para que el logo no salte
        boton.setVisibility(View.INVISIBLE);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams((int) (220 * d), (int) (52 * d));
        p.bottomMargin = (int) (72 * d);
        l.addView(boton, p);
        return l;
    }

    /** La portada queda mientras la página carga o mientras falta la clave. */
    private void portada() {
        boton.setVisibility(abierto ? View.INVISIBLE : View.VISIBLE);
        if (!lista || !abierto) {
            tapa.animate().cancel();
            tapa.setAlpha(1);
            tapa.setVisibility(View.VISIBLE);
        } else if (tapa.getVisibility() == View.VISIBLE) {
            tapa.animate().alpha(0).setDuration(260).withEndAction(() -> tapa.setVisibility(View.GONE));
        }
    }

    private boolean conClave() {
        KeyguardManager k = getSystemService(KeyguardManager.class);
        return ajustes.getBoolean("candado", false) && k != null && k.isDeviceSecure();
    }

    private void revisa() {
        if (!conClave()) { abierto = true; portada(); return; }
        if (abierto && !fuera && SystemClock.elapsedRealtime() - salida > GRACIA) abierto = false;
        fuera = false;
        portada();
        if (abierto) return;
        if (!pidiendo) pideClave();
    }

    @SuppressWarnings("deprecation")
    private void pideClave() {
        KeyguardManager k = getSystemService(KeyguardManager.class);
        Intent i = k == null ? null : k.createConfirmDeviceCredentialIntent("Bitácora", "Desbloquea para ver tus cursos");
        if (i == null) { abierto = true; portada(); return; }
        pidiendo = true;
        startActivityForResult(i, CLAVE);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        if (Build.VERSION.SDK_INT < 33) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
        if (!pidiendo) revisa();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.__ya&&__ya()", null);
        // En Android 12 o menor, tapa el contenido en la lista de apps recientes
        if (Build.VERSION.SDK_INT < 33) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        if (!pidiendo) salida = SystemClock.elapsedRealtime();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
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
        irA = i == null ? null : i.getStringExtra("ir");
        irCurso = i == null ? null : i.getStringExtra("curso");
    }

    private void muestra() {
        if (lista) return;
        lista = true;
        portada();
        salta();
    }

    private void salta() {
        if (irA == null) return;
        js("window.__abre&&__abre(" + JSONObject.quote(irA) + "," + JSONObject.quote(irCurso == null ? "" : irCurso) + ")");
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
        if (que == CLAVE) {
            pidiendo = false;
            if (res == RESULT_OK) { abierto = true; portada(); }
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
        fuera = true;
        try {
            startActivityForResult(i, que);
        } catch (ActivityNotFoundException e) {
            fuera = false;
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
            if (t.equals(Datos.lee(MainActivity.this, "widget.json"))) return;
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
                        fuera = true;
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

        @JavascriptInterface public boolean tieneCandado() { return ajustes.getBoolean("candado", false); }

        /** Devuelve un aviso si no se pudo activar. */
        @JavascriptInterface public String candado(boolean si) {
            KeyguardManager k = getSystemService(KeyguardManager.class);
            if (si && (k == null || !k.isDeviceSecure())) return "Primero activa un bloqueo de pantalla en tu celular";
            ajustes.edit().putBoolean("candado", si).apply();
            return "";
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
