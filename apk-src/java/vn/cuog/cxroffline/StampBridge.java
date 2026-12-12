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
        return 3;
    }

    /** Yêu cầu mở bảng ⚡ Nhanh (do chạm thông báo, còn hạn 2 phút): {"fid","tid"} hoặc "" — đọc xong thì xoá. */
    @JavascriptInterface
    public String openReq() {
        android.content.SharedPreferences p = Stamp.sp(a);
        String r = p.getString("openReq", "");
        if (r.isEmpty()) return "";
        p.edit().remove("openReq").apply();
        try {
            if (System.currentTimeMillis() - new org.json.JSONObject(r).optLong("at") > 120000) return "";
        } catch (Exception e) {
            return "";
        }
        return r;
    }

    /** Trạng thái để chẩn đoán: quyền, thông báo bị tắt, hàng đợi, lỗi gần nhất. */
    @JavascriptInterface
    public String status() {
        try {
            android.content.SharedPreferences p = Stamp.sp(a);
            org.json.JSONObject o = new org.json.JSONObject();
            o.put("v", 2);
            o.put("sdk", Build.VERSION.SDK_INT);
            o.put("granted", Build.VERSION.SDK_INT < 33 || a.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == 0);
            o.put("enabled", (Boolean) android.app.NotificationManager.class.getMethod("areNotificationsEnabled").invoke(Stamp.nm(a)));
            o.put("muted", p.getString("muted", ""));
            o.put("idx", p.getInt("idx", 0));
            o.put("hasQueue", p.contains("queue"));
            o.put("shownAt", p.getLong("shownAt", 0));
            o.put("err", p.getString("err", ""));
            try {
                Object ch = android.app.NotificationManager.class.getMethod("getNotificationChannel", String.class).invoke(Stamp.nm(a), Stamp.CH);
                if (ch != null) {
                    o.put("chImportance", ch.getClass().getMethod("getImportance").invoke(ch));
                    o.put("chLock", ch.getClass().getMethod("getLockscreenVisibility").invoke(ch));
                }
            } catch (Exception ignored) {
            }
            return o.toString();
        } catch (Exception e) {
            return "{\"v\":2,\"err\":\"status: " + e.getClass().getSimpleName() + "\"}";
        }
    }

    /** Hỏi quyền thông báo (Android 13+) hoặc mở trang cài đặt thông báo của app. */
    @JavascriptInterface
    public void openSettings() {
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    if (Build.VERSION.SDK_INT >= 33 && a.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0 && a.shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS")) {
                        a.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77);
                        return;
                    }
                    android.content.Intent i = new android.content.Intent("android.settings.APP_NOTIFICATION_SETTINGS");
                    i.putExtra("android.provider.extra.APP_PACKAGE", a.getPackageName());
                    i.putExtra("app_package", a.getPackageName());
                    i.putExtra("app_uid", a.getApplicationInfo().uid);
                    a.startActivity(i);
                } catch (Exception e) {
                    Stamp.err(a, "settings", e);
                }
            }
        });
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
