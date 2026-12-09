package vn.cuog.cxroffline;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.view.View;

/** Chụp ảnh ô ghi giờ (chỉ dùng khi chạy thử) để xem trước giao diện. */
final class Shot {
    private static void force(View v) {
        v.forceLayout();
        if (v instanceof android.view.ViewGroup) {
            android.view.ViewGroup g = (android.view.ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) force(g.getChildAt(i));
        }
    }

    static void save(Activity a, String path) {
        try {
            View v = a.getWindow().getDecorView();
            int w = 1080 * 9 / 10;
            force(v);
            v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
            v.layout(0, 0, v.getMeasuredWidth(), v.getMeasuredHeight());
            Bitmap bm = Bitmap.createBitmap(v.getMeasuredWidth(), v.getMeasuredHeight(), Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(bm);
            c.drawColor(Color.WHITE);
            v.draw(c);
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(path)) {
                bm.compress(Bitmap.CompressFormat.PNG, 100, o);
            }
        } catch (Exception e) {
            System.out.println("Shot failed: " + e);
        }
    }
}
