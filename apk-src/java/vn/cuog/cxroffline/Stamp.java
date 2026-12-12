package vn.cuog.cxroffline;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Thông báo ghim "Ghi giờ" trên màn hình khoá.
 * Hàng đợi (queue) do phần web gửi sang: {fid, tid, flight, items:[{id,label}]}.
 * Bấm "⏱ Ghi giờ" → lưu {fid,tid,id,time} vào "pending" rồi chuyển sang dòng kế; phần web lấy "pending" khi mở app.
 * Không đọc/ghi dữ liệu chuyến bay trực tiếp — chỉ giữ hàng đợi và các giờ vừa bấm.
 */
final class Stamp {
    static final String CH = "cxr_stamp2"; // kênh mới: mức thường (không kêu) để hiện trên màn hình khoá
    static final String CH_OLD = "cxr_stamp";
    static final int NID = 4207;
    static final String A_STAMP = "vn.cuog.cxroffline.STAMP";
    static final String A_SKIP = "vn.cuog.cxroffline.SKIP";
    static final String A_OFF = "vn.cuog.cxroffline.OFF";
    static final int FLAG_IMMUTABLE = 0x04000000;

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("cxr_stamp", Context.MODE_PRIVATE);
    }

    static String now() {
        return new SimpleDateFormat("HH:mm", Locale.US).format(new Date());
    }

    /** Lưu hàng đợi mới (bỏ qua nếu giống hệt hàng đợi đang ghim hoặc chuyến này đã bị tắt). */
    static synchronized void pin(Context c, String json) {
        try {
            JSONObject q = new JSONObject(json);
            SharedPreferences p = sp(c);
            String fid = q.optString("fid");
            if (fid.equals(p.getString("muted", ""))) return;
            if (json.equals(p.getString("queueRaw", ""))) { show(c); return; }
            // Danh sách mới từ web (đã bỏ các ô nhập ở trang chính / bảng ⚡ Nhanh). Cùng chuyến + mẫu → giữ các ô đã "Bỏ qua".
            String key = fid + "|" + q.optString("tid");
            boolean same = key.equals(p.getString("skipKey", ""));
            JSONArray skipped = same ? new JSONArray(p.getString("skipped", "[]")) : new JSONArray();
            java.util.HashSet<String> sk = new java.util.HashSet<>();
            for (int i = 0; i < skipped.length(); i++) sk.add(skipped.optString(i));
            JSONArray all = q.optJSONArray("items"), keep = new JSONArray();
            if (all != null) for (int i = 0; i < all.length(); i++) if (!sk.contains(all.getJSONObject(i).optString("id"))) keep.put(all.getJSONObject(i));
            q.put("items", keep);
            p.edit().putString("queueRaw", json).putString("queue", q.toString()).putInt("idx", 0)
                    .putString("skipKey", key).putString("skipped", skipped.toString())
                    .putString("last", same ? p.getString("last", "") : "").apply();
            show(c);
        } catch (Exception e) {
            err(c, "pin", e);
        }
    }

    /** Ghi lại lỗi gần nhất để phần web hiện ra (chẩn đoán trên máy thật). */
    static void err(Context c, String where, Throwable e) {
        try {
            sp(c).edit().putString("err", where + ": " + e.getClass().getSimpleName() + " " + String.valueOf(e.getMessage())).apply();
        } catch (Exception ignored) {
        }
    }

    static synchronized void clear(Context c) {
        sp(c).edit().remove("queue").remove("queueRaw").putInt("idx", 0).apply();
        nm(c).cancel(NID);
    }

    static synchronized String take(Context c) {
        SharedPreferences p = sp(c);
        String s = p.getString("pending", "[]");
        p.edit().putString("pending", "[]").apply();
        return s;
    }

    static synchronized void act(Context c, String action) {
        SharedPreferences p = sp(c);
        try {
            JSONObject q = new JSONObject(p.getString("queue", "{}"));
            JSONArray items = q.optJSONArray("items");
            int idx = p.getInt("idx", 0);
            if (A_OFF.equals(action)) {
                p.edit().putString("muted", q.optString("fid")).remove("queue").remove("queueRaw").apply();
                nm(c).cancel(NID);
                return;
            }
            if (items == null || idx >= items.length()) { nm(c).cancel(NID); return; }
            JSONObject it = items.getJSONObject(idx);
            String last = p.getString("last", "");
            if (A_STAMP.equals(action)) {
                String t = now();
                JSONArray pend = new JSONArray(p.getString("pending", "[]"));
                JSONObject s = new JSONObject();
                s.put("fid", q.optString("fid"));
                s.put("tid", q.optString("tid"));
                s.put("id", it.optString("id"));
                s.put("time", t);
                pend.put(s);
                last = "Đã ghi " + it.optString("label") + ": " + t;
                p.edit().putString("pending", pend.toString()).apply();
            } else {
                last = "Bỏ qua " + it.optString("label");
                JSONArray sk = new JSONArray(p.getString("skipped", "[]"));
                sk.put(it.optString("id"));
                p.edit().putString("skipped", sk.toString()).putString("skipKey", q.optString("fid") + "|" + q.optString("tid")).apply();
            }
            p.edit().putInt("idx", idx + 1).putString("last", last).apply();
            if (idx + 1 >= items.length()) {
                p.edit().remove("queue").remove("queueRaw").apply();
                nm(c).cancel(NID);
                return;
            }
            show(c);
        } catch (Exception e) {
            err(c, "act", e);
        }
    }

    static NotificationManager nm(Context c) {
        return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    static void ensureChannel(Context c) throws Exception {
        if (Build.VERSION.SDK_INT < 26) return;
        Class<?> chc = Class.forName("android.app.NotificationChannel");
        NotificationManager m = nm(c);
        // Kênh cũ ở mức "im lặng" (LOW) bị MagicOS/Android 15 ẩn khỏi màn hình khoá → xoá.
        try { NotificationManager.class.getMethod("deleteNotificationChannel", String.class).invoke(m, CH_OLD); } catch (Exception ignored) { }
        // IMPORTANCE_DEFAULT (3) nhưng không âm thanh, không rung → vẫn hiện trên màn hình khoá, không làm phiền.
        Object ch = chc.getConstructor(String.class, CharSequence.class, int.class)
                .newInstance(CH, "Ghi giờ nhanh (màn hình khoá)", 3);
        chc.getMethod("setSound", android.net.Uri.class, android.media.AudioAttributes.class).invoke(ch, null, null);
        chc.getMethod("enableVibration", boolean.class).invoke(ch, false);
        chc.getMethod("setLockscreenVisibility", int.class).invoke(ch, Notification.VISIBILITY_PUBLIC);
        chc.getMethod("setShowBadge", boolean.class).invoke(ch, false);
        chc.getMethod("setDescription", String.class).invoke(ch, "Nút ⏱ Ghi giờ cho dòng Time check kế tiếp, dùng được khi máy đang khoá");
        NotificationManager.class.getMethod("createNotificationChannel", chc).invoke(m, ch);
    }

    static PendingIntent bc(Context c, String action, int code) {
        Intent i = new Intent(c, StampReceiver.class).setAction(action);
        return PendingIntent.getBroadcast(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | FLAG_IMMUTABLE);
    }

    /** Nút trên thông báo: báo rõ KHÔNG cần mở khoá (Android 12+: setAuthenticationRequired(false)). */
    @SuppressWarnings("deprecation")
    static Notification.Action action(int icon, String label, PendingIntent pi) {
        Notification.Action.Builder ab = new Notification.Action.Builder(icon, label, pi);
        if (Build.VERSION.SDK_INT >= 31) {
            try { Notification.Action.Builder.class.getMethod("setAuthenticationRequired", boolean.class).invoke(ab, false); } catch (Exception ignored) { }
        }
        return ab.build();
    }

    /** "11. Cabin cleaning · Start" → tiêu đề "11. Cabin cleaning", dòng dưới bắt đầu bằng "Start" (banner thu gọn hẹp vì có 2 nút). */
    static String[] split(String label) {
        int k = label.lastIndexOf(" · ");
        return k > 0 ? new String[] {label.substring(0, k), label.substring(k + 3) + " · "} : new String[] {label, ""};
    }

    /** Id tài nguyên theo tên (layout/thẻ màu nằm trong res/ của APK, dựng bằng apk-src/build-res.sh). */
    static int rid(Context c, String name, String type) {
        return c.getResources().getIdentifier(name, type, c.getPackageName());
    }

    /** Banner màu (gradient xanh → tím) với nút Ghi / Bỏ qua ngay trên banner thu gọn. false = không dùng được → dự phòng. */
    static boolean colorful(Context c, Notification.Builder b, String title, String sub, String last) {
        if (Build.VERSION.SDK_INT < 24) return false;
        int small = rid(c, "stamp_small", "layout"), big = rid(c, "stamp_big", "layout");
        int tId = rid(c, "st_title", "id"), sId = rid(c, "st_sub", "id"), gId = rid(c, "st_stamp", "id"), kId = rid(c, "st_skip", "id"), oId = rid(c, "st_off", "id");
        if (small == 0 || big == 0 || tId == 0 || sId == 0 || gId == 0 || kId == 0 || oId == 0) return false;
        try {
            android.widget.RemoteViews s = new android.widget.RemoteViews(c.getPackageName(), small);
            s.setTextViewText(tId, title);
            s.setTextViewText(sId, sub);
            s.setOnClickPendingIntent(gId, bc(c, A_STAMP, 1));
            s.setOnClickPendingIntent(kId, bc(c, A_SKIP, 2));
            android.widget.RemoteViews l = new android.widget.RemoteViews(c.getPackageName(), big);
            l.setTextViewText(tId, title);
            l.setTextViewText(sId, sub + (last.isEmpty() ? "" : "\n" + last));
            l.setOnClickPendingIntent(gId, bc(c, A_STAMP, 1));
            l.setOnClickPendingIntent(kId, bc(c, A_SKIP, 2));
            l.setOnClickPendingIntent(oId, bc(c, A_OFF, 3));
            Class<?> st = Class.forName("android.app.Notification$DecoratedCustomViewStyle");
            b.setStyle((Notification.Style) st.newInstance());
            Class<?> rv = android.widget.RemoteViews.class;
            Notification.Builder.class.getMethod("setCustomContentView", rv).invoke(b, s);
            Notification.Builder.class.getMethod("setCustomBigContentView", rv).invoke(b, l);
            Notification.Builder.class.getMethod("setCustomHeadsUpContentView", rv).invoke(b, s);
            b.setColor(0xFF1565E8);
            return true;
        } catch (Exception e) {
            err(c, "colorful", e);
            return false;
        }
    }

    @SuppressWarnings("deprecation")
    static void show(Context c) {
        try {
            SharedPreferences p = sp(c);
            JSONObject q = new JSONObject(p.getString("queue", "{}"));
            JSONArray items = q.optJSONArray("items");
            int idx = p.getInt("idx", 0);
            if (items == null || idx >= items.length()) { nm(c).cancel(NID); return; }
            ensureChannel(c);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26
                    ? (Notification.Builder) Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, CH)
                    : new Notification.Builder(c);
            String[] lb = split(items.getJSONObject(idx).optString("label"));
            String last = p.getString("last", "");
            String flight = q.optString("flight");
            String tpl = q.optString("tid").replace("fsags", "");
            b.setSmallIcon(android.R.drawable.ic_menu_recent_history)
                    .setContentTitle(lb[0])
                    .setContentText(lb[1] + "còn " + (items.length() - idx) + " · " + flight + " · " + tpl + (last.isEmpty() ? "" : " · " + last))
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(false)
                    .setVisibility(Notification.VISIBILITY_PUBLIC)
                    .setCategory(Notification.CATEGORY_STATUS)
                    // Chạm thân thông báo → mở khoá → vào app, mở thẳng bảng ⚡ Nhanh (theo yêu cầu, thay ô ghi giờ nhỏ).
                    .setContentIntent(PendingIntent.getActivity(c, 4,
                            new Intent(c, StampOpen.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION),
                            PendingIntent.FLAG_UPDATE_CURRENT | FLAG_IMMUTABLE));
            String sub = lb[1] + "còn " + (items.length() - idx) + " · " + flight + " · " + tpl;
            if (!colorful(c, b, lb[0], sub, last)) {
                // Dự phòng (Android < 7 hoặc thiếu layout): kiểu "thanh điều khiển", nút hiện ngay trên banner thu gọn.
                b.setStyle(new Notification.MediaStyle().setShowActionsInCompactView(0, 1))
                        .addAction(action(android.R.drawable.ic_lock_idle_alarm, "⏱ Ghi giờ", bc(c, A_STAMP, 1)))
                        .addAction(action(android.R.drawable.ic_media_next, "⏭ Bỏ qua", bc(c, A_SKIP, 2)))
                        .addAction(action(android.R.drawable.ic_menu_close_clear_cancel, "✕ Tắt", bc(c, A_OFF, 3)));
            }
            nm(c).notify(NID, b.build());
            sp(c).edit().putLong("shownAt", System.currentTimeMillis()).remove("err").apply();
        } catch (Exception e) {
            err(c, "show", e);
        }
    }
}
