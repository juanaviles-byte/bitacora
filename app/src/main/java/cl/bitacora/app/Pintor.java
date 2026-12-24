package cl.bitacora.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Rect;
import android.graphics.RectF;

/** Dibuja el fondo del widget a su medida: el valle arriba y el río que baja uniendo las clases. Fondo transparente. */
final class Pintor {
    /** Proporción de la escena y punto donde el río sale por abajo. */
    static final float ANCHO = 640f / 373, SALIDA = .612f;
    private static final float B = 3; // lado de cada bloque, en dp

    private final float w, h;
    private final boolean noche;
    private final Bitmap mapa;
    private final Canvas c;
    private final Paint p = new Paint();

    Pintor(float w, float h, float densidad, float radio, boolean noche) {
        this.w = w;
        this.h = h;
        this.noche = noche;
        // Nunca más de medio millón de píxeles: suficiente para bloques y liviano para la pantalla de inicio
        float e = Math.min(densidad, (float) Math.sqrt(500_000 / (w * h)));
        mapa = Bitmap.createBitmap(Math.max(1, Math.round(w * e)), Math.max(1, Math.round(h * e)), Bitmap.Config.ARGB_8888);
        c = new Canvas(mapa);
        c.scale(e, e);
        Path r = new Path();
        r.addRoundRect(new RectF(0, 0, w, h), radio, radio, Path.Direction.CW);
        c.clipPath(r);
    }

    Bitmap listo() { return mapa; }

    void escena(Context x, float izq, float y, float alto) {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inScaled = false;
        Bitmap v = BitmapFactory.decodeResource(x.getResources(), noche ? R.drawable.w_valle_n : R.drawable.w_valle, o);
        if (v == null) return;
        if (noche) estrellas(izq, y, alto);
        p.setFilterBitmap(true);
        c.drawBitmap(v, new Rect(0, 0, v.getWidth(), v.getHeight()), new RectF(izq, y, izq + alto * ANCHO, y + alto), p);
        v.recycle();
    }

    private void estrellas(float izq, float y0, float alto) {
        p.setColor(0xFFF1E3B8);
        for (int i = 0; i < 9; i++) {
            float x = izq + alto * ANCHO * (.1f + .1f * i + .08f * azar(i, 11)), y = y0 + alto * (.02f + .2f * azar(i, 3) * (i > 4 ? 1 : .5f));
            c.drawRect(x, y, x + 1.5f, y + 1.5f, p);
        }
        float l = Math.max(6, alto * .1f), x = izq + alto * ANCHO * .8f;
        c.drawRect(x, y0 + alto * .08f, x + l, y0 + alto * .08f + l, p);
    }

    private static float azar(int a, int b) {
        int n = a * 374761393 + b * 668265263;
        n = (n ^ (n >>> 13)) * 1274126177;
        return ((n ^ (n >>> 16)) & 0xFFFF) / 65535f;
    }

    /** Río de bloques por los puntos dados (x0,y0,x1,y1...), con orillas y destellos. */
    void rio(float ancho, float... q) {
        int agua = noche ? 0xFF2F5F95 : 0xFF62B0E0, orilla = noche ? 0xFF24476F : 0xFF3F86B8, luz = noche ? 0xFF5B8BC0 : 0xFFA9DAF2;
        for (int j = 0; j * B < h; j++) {
            for (int i = 0; i * B < w; i++) {
                float x = i * B + B / 2, y = j * B + B / 2, m = 1e9f;
                for (int k = 0; k + 3 < q.length; k += 2) m = Math.min(m, lejos(x, y, q[k], q[k + 1], q[k + 2], q[k + 3]));
                float r = ancho / 2 + (azar(i / 2, j / 2) - .5f) * B * 1.3f;
                if (m > r) continue;
                p.setColor(m > r - B * 1.2f ? orilla : azar(i / 3, j) > .86f ? luz : agua);
                c.drawRect(i * B, j * B, i * B + B + .3f, j * B + B + .3f, p);
            }
        }
    }

    private static float lejos(float x, float y, float ax, float ay, float bx, float by) {
        float dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l == 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        float px = ax + t * dx - x, py = ay + t * dy - y;
        return (float) Math.sqrt(px * px + py * py);
    }

    /** Barquito que marca por dónde vas. x,y es el centro de la línea de agua. */
    void barco(float x, float y, float u) {
        String[] f = {"....mo..", "..rrm...", ".rrrmrr.", ".vvvmvv.", ".rrrmrr.", "....m...", "MMMMMMMM", ".mmmmmm."};
        for (int j = 0; j < f.length; j++) {
            for (int i = 0; i < 8; i++) {
                char z = f[j].charAt(i);
                if (z == '.') continue;
                p.setColor(z == 'r' ? 0xFFB9502A : z == 'o' ? 0xFFECB04A : z == 'v' ? (noche ? 0xFFD9CDB2 : 0xFFFBF4E2) : z == 'M' ? 0xFF8A5230 : 0xFF5E3520);
                c.drawRect(x + (i - 4) * u, y + (j - 7) * u, x + (i - 3) * u + .2f, y + (j - 6) * u + .2f, p);
            }
        }
    }
}
