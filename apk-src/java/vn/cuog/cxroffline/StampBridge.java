package vn.cuog.cxroffline;

import android.app.Activity;
import android.os.Build;
import android.webkit.JavascriptInterface;

/** Cầu nối window.CXRStamp cho phần web. */
public class StampBridge {
    private final Activity a;
    private boolean asked;

    public StampBridge(Activity a) {
        this.a = a;
    }

    /** Ghim hàng đợi ô giờ còn trống của chuyến đang mở. */
    @JavascriptInterface
    public void pin(String json) {
        askPermission();
        Stamp.pin(a.getApplicationContext(), json);
    }

    /** Bỏ tắt (khi người dùng mở lại chuyến đã tắt thông báo, phần web có thể gọi). */
    @JavascriptInterface
    public void unmute() {
        Stamp.sp(a).edit().remove("muted").apply();
    }

    @JavascriptInterface
    public void clear() {
        Stamp.clear(a.getApplicationContext());
    }

    /** Lấy các giờ đã bấm trên màn hình khoá (JSON) và xoá khỏi hàng chờ. */
    @JavascriptInterface
    public String take() {
        return Stamp.take(a.getApplicationContext());
    }

    @JavascriptInterface
    public int version() {
        return 1;
    }

    private void askPermission() {
        if (asked || Build.VERSION.SDK_INT < 33) return;
        asked = true;
        final String perm = "android.permission.POST_NOTIFICATIONS";
        if (a.checkSelfPermission(perm) == 0) return;
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                a.requestPermissions(new String[]{perm}, 77);
            }
        });
    }
}
