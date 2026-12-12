package vn.cuog.cxroffline;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Activity;
import android.app.Application;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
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
public class StampTest {
    static final String Q = "{\"fid\":\"F1\",\"tid\":\"fsags42.3\",\"flight\":\"L2\",\"items\":[{\"id\":\"h5Start\",\"label\":\"5. A/C chocked & coned\"},{\"id\":\"h6Start\",\"label\":\"6. Walk around check (see B)\"},{\"id\":\"h7Start\",\"label\":\"7. Door open & receive documents\"}]}";
    Activity act;
    Context app;
    NotificationManager nm;

    @Before
    public void setUp() {
        act = Robolectric.buildActivity(MainActivity.class).setup().get();
        app = RuntimeEnvironment.getApplication();
        nm = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    Notification only() {
        java.util.List<Notification> l = shadowOf(nm).getAllNotifications();
        assertEquals("số thông báo", 1, l.size());
        return l.get(0);
    }

    String title(Notification n) { return String.valueOf(n.extras.getCharSequence(Notification.EXTRA_TITLE)); }
    String text(Notification n) { return String.valueOf(n.extras.getCharSequence(Notification.EXTRA_TEXT)); }

    /** Bấm nút trên banner màu: 0 = Ghi, 1 = Bỏ qua, 2 = Tắt (cùng Intent mà RemoteViews gửi tới StampReceiver). */
    void press(Notification n, int i) {
        new StampReceiver().onReceive(app, new Intent(new String[] {Stamp.A_STAMP, Stamp.A_SKIP, Stamp.A_OFF}[i]));
    }

    @Test
    @Config(sdk = 34)
    public void ghimHienThongBaoManHinhKhoa_va_GhiGio() throws Exception {
        shadowOf((Application) app).grantPermissions("android.permission.POST_NOTIFICATIONS");
        StampBridge b = new StampBridge(act);
        b.pin(Q);
        Notification n = only();
        NotificationChannel ch = nm.getNotificationChannel("cxr_stamp2");
        assertNotNull("kênh thông báo", ch);
        assertEquals("kênh hiện trên màn hình khoá", Notification.VISIBILITY_PUBLIC, ch.getLockscreenVisibility());
        assertEquals("cxr_stamp2", n.getChannelId());
        assertEquals("mức thường (hiện trên màn hình khoá)", NotificationManager.IMPORTANCE_DEFAULT, ch.getImportance());
        assertNull("không âm thanh", ch.getSound());
        assertFalse("không rung", ch.shouldVibrate());
        assertEquals(Notification.VISIBILITY_PUBLIC, n.visibility);
        assertTrue("ghim (ongoing)", (n.flags & Notification.FLAG_ONGOING_EVENT) != 0);
        assertEquals("5. A/C chocked & coned", title(n));
        assertNotNull("banner màu thu gọn", n.contentView);
        assertNotNull("banner màu mở rộng", n.bigContentView);
        assertEquals("không lặp nút hệ thống dưới thẻ màu", 0, n.actions == null ? 0 : n.actions.length);
        System.out.println("[34] Thông báo: " + title(n) + " | " + text(n));
        // Bấm ⏱ Ghi giờ
        press(n, 0);
        n = only();
        assertEquals("6. Walk around check (see B)", title(n));
        assertTrue(text(n), text(n).contains("Đã ghi 5. A/C chocked & coned: "));
        System.out.println("[34] Sau khi bấm ⏱: " + title(n) + " | " + text(n));
        // Bấm ⏭ Bỏ qua
        press(n, 1);
        n = only();
        assertEquals("7. Door open & receive documents", title(n));
        // Web lấy giờ
        JSONArray got = new JSONArray(b.take());
        assertEquals(1, got.length());
        JSONObject s = got.getJSONObject(0);
        assertEquals("F1", s.getString("fid"));
        assertEquals("fsags42.3", s.getString("tid"));
        assertEquals("h5Start", s.getString("id"));
        assertTrue(s.getString("time").matches("\\d{2}:\\d{2}"));
        assertEquals("[]", b.take());
        System.out.println("[34] Web nhận: " + got);
        // Ghi dòng cuối → thông báo tự tắt
        press(n, 0);
        assertEquals(0, shadowOf(nm).getAllNotifications().size());
        JSONObject st = new JSONObject(b.status());
        System.out.println("[34] status(): " + st);
        assertTrue(st.getBoolean("granted"));
        assertTrue(st.getBoolean("enabled"));
        assertEquals("", st.getString("err"));
    }

    @Test
    @Config(sdk = 34)
    public void tat_thiGhimLaiKhongHien_cho_denKhiGhimLai() throws Exception {
        shadowOf((Application) app).grantPermissions("android.permission.POST_NOTIFICATIONS");
        StampBridge b = new StampBridge(act);
        b.pin(Q);
        press(only(), 2); // ✕ Tắt
        assertEquals(0, shadowOf(nm).getAllNotifications().size());
        b.pin(Q.replace("L2", "L2 "));
        assertEquals("đã tắt chuyến này → không hiện lại", 0, shadowOf(nm).getAllNotifications().size());
        assertEquals("F1", new JSONObject(b.status()).getString("muted"));
        b.unmute();
        b.pin(Q);
        assertEquals(1, shadowOf(nm).getAllNotifications().size());
    }

    @Test
    @Config(sdk = 33)
    public void android13_chuaCapQuyen_hoiQuyen_vaMoCaiDat() throws Exception {
        StampBridge b = new StampBridge(act);
        b.pin(Q);
        org.robolectric.shadows.ShadowLooper.idleMainLooper();
        String[] asked = shadowOf(act).getLastRequestedPermission() == null ? null : shadowOf(act).getLastRequestedPermission().requestedPermissions;
        assertNotNull("đã hỏi quyền thông báo", asked);
        assertEquals("android.permission.POST_NOTIFICATIONS", asked[0]);
        JSONObject st = new JSONObject(b.status());
        System.out.println("[33] status() khi chưa cấp quyền: " + st);
        assertFalse(st.getBoolean("granted"));
        b.openSettings();
        org.robolectric.shadows.ShadowLooper.idleMainLooper();
        Intent next = shadowOf(act).getNextStartedActivity();
        assertNotNull("mở trang cài đặt thông báo", next);
        assertEquals("android.settings.APP_NOTIFICATION_SETTINGS", next.getAction());
        assertEquals(act.getPackageName(), next.getStringExtra("android.provider.extra.APP_PACKAGE"));
        System.out.println("[33] openSettings() mở: " + next.getAction());
    }

    @Test
    @Config(sdk = 26)
    public void android8_vanHien() throws Exception {
        StampBridge b = new StampBridge(act);
        b.pin(Q);
        Notification n = only();
        assertEquals("5. A/C chocked & coned", title(n));
        assertTrue(new JSONObject(b.status()).getBoolean("granted"));
        System.out.println("[26] Thông báo: " + title(n));
    }
    @Test
    @Config(sdk = 34)
    public void chamThongBao_moOGhiGioTrenManHinhKhoa_vaNutKhongCanMoKhoa() throws Exception {
        shadowOf((Application) app).grantPermissions("android.permission.POST_NOTIFICATIONS");
        StampBridge b = new StampBridge(act);
        b.pin(Q);
        Notification n = only();
        Intent content = shadowOf(n.contentIntent).getSavedIntent();
        assertEquals("chạm thông báo → vào app mở bảng ⚡ Nhanh", StampOpen.class.getName(), content.getComponent().getClassName());
        org.robolectric.android.controller.ActivityController<StampOpen> oc = Robolectric.buildActivity(StampOpen.class, content).setup();
        Intent next = shadowOf(oc.get()).getNextStartedActivity();
        assertNotNull("mở app chính", next);
        assertTrue("StampOpen tự đóng", oc.get().isFinishing());
        JSONObject req = new JSONObject(b.openReq());
        assertEquals("F1", req.getString("fid"));
        assertEquals("fsags42.3", req.getString("tid"));
        assertEquals("đọc 1 lần", "", b.openReq());
        System.out.println("[34] Chạm thông báo → " + content.getComponent().getShortClassName() + " → " + next + " | openReq " + req);
        content = new Intent(app, StampActivity.class);
        // Mở ô ghi giờ (bản gọn), bấm nút to "⏱ Ghi HH:MM"
        StampActivity sa = Robolectric.buildActivity(StampActivity.class, content).setup().get();
        assertEquals("5. A/C chocked & coned", sa.title.getText().toString());
        assertTrue(sa.stamp.getText().toString().matches("⏱  Ghi \\d{2}:\\d{2}"));
        assertEquals("L2 · còn 3", sa.info.getText().toString());
        Shot.save(sa, "/tmp/stamp-1.png");
        sa.stamp.performClick();
        assertTrue("báo đã ghi", sa.stamp.getText().toString().startsWith("✓  Đã ghi "));
        Shot.save(sa, "/tmp/stamp-2.png");
        org.robolectric.shadows.ShadowLooper.idleMainLooper(1, java.util.concurrent.TimeUnit.SECONDS);
        assertEquals("6. Walk around check (see B)", sa.title.getText().toString());
        Shot.save(sa, "/tmp/stamp-3.png");
        System.out.println("[34] Ô ghi giờ gọn: " + sa.title.getText() + " | " + sa.stamp.getText() + " | " + sa.info.getText());
        JSONArray got = new JSONArray(b.take());
        assertEquals("h5Start", got.getJSONObject(0).getString("id"));
        assertEquals("thông báo cập nhật theo", "6. Walk around check (see B)", title(only()));
    }

    void render(android.widget.RemoteViews rv, String path) throws Exception {
        android.widget.FrameLayout host = new android.widget.FrameLayout(act);
        host.addView(rv.apply(act, host));
        host.measure(android.view.View.MeasureSpec.makeMeasureSpec(984, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(0, android.view.View.MeasureSpec.UNSPECIFIED));
        host.layout(0, 0, host.getMeasuredWidth(), host.getMeasuredHeight());
        android.graphics.Bitmap bm = android.graphics.Bitmap.createBitmap(host.getMeasuredWidth(), host.getMeasuredHeight(), android.graphics.Bitmap.Config.ARGB_8888);
        android.graphics.Canvas cv = new android.graphics.Canvas(bm);
        cv.drawColor(0xFFF2F4F8);
        host.draw(cv);
        try (java.io.FileOutputStream o = new java.io.FileOutputStream(path)) { bm.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, o); }
    }

    @Test
    @Config(sdk = 34, qualifiers = "w411dp-h891dp-xxhdpi")
    public void bannerThuGon_coNutGhiVaBoQua() throws Exception {
        shadowOf((Application) app).grantPermissions("android.permission.POST_NOTIFICATIONS");
        new StampBridge(act).pin("{\"fid\":\"F1\",\"tid\":\"fsags42.3\",\"flight\":\"VJ221/VJ789\",\"items\":[{\"id\":\"h11Start\",\"label\":\"11. Cabin cleaning · Start\"},{\"id\":\"h11End\",\"label\":\"11. Cabin cleaning · Finish\"}]}");
        Notification n = only();
        assertEquals("11. Cabin cleaning", title(n));
        assertTrue(text(n), text(n).startsWith("Start · còn 2 · VJ221/VJ789"));
        render(n.contentView, "/tmp/banner-own.png");
        render(n.bigContentView, "/tmp/banner-big.png");
        android.widget.RemoteViews rv = Notification.Builder.recoverBuilder(act, n).createContentView();
        android.widget.FrameLayout host = new android.widget.FrameLayout(act);
        android.view.View v = rv.apply(act, host);
        host.addView(v);
        int w = 1080 - 2 * 48;
        host.measure(android.view.View.MeasureSpec.makeMeasureSpec(w, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(0, android.view.View.MeasureSpec.UNSPECIFIED));
        host.layout(0, 0, host.getMeasuredWidth(), host.getMeasuredHeight());
        android.graphics.Bitmap bm = android.graphics.Bitmap.createBitmap(host.getMeasuredWidth(), host.getMeasuredHeight(), android.graphics.Bitmap.Config.ARGB_8888);
        android.graphics.Canvas cv = new android.graphics.Canvas(bm);
        cv.drawColor(0xFFF2F4F8);
        host.draw(cv);
        try (java.io.FileOutputStream o = new java.io.FileOutputStream("/tmp/banner.png")) { bm.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, o); }
        System.out.println("[34] Banner: " + title(n) + " | " + text(n) + " | " + bm.getWidth() + "x" + bm.getHeight());
    }

    @Test
    @Config(sdk = 34)
    public void dongBo_nhapOTrangChinh_vaGiuOBoQua() throws Exception {
        shadowOf((Application) app).grantPermissions("android.permission.POST_NOTIFICATIONS");
        StampBridge b = new StampBridge(act);
        b.pin(Q);
        press(only(), 1); // Bỏ qua dòng 5
        assertEquals("6. Walk around check (see B)", title(only()));
        // Ở trang chính người dùng nhập giờ dòng 6 → web gửi danh sách mới (còn 5 và 7)
        String q2 = Q.replace(",{\"id\":\"h6Start\",\"label\":\"6. Walk around check (see B)\"}", "");
        assertNotEquals(Q, q2);
        b.pin(q2);
        assertEquals("dòng 5 đã bỏ qua vẫn bỏ qua, dòng 6 đã nhập → tới dòng 7", "7. Door open & receive documents", title(only()));
        assertTrue(text(only()), text(only()).startsWith("còn 1"));
        // Chuyến khác → danh sách bỏ qua làm mới
        b.pin(Q.replace("\"F1\"", "\"F2\""));
        assertEquals("5. A/C chocked & coned", title(only()));
        System.out.println("[34] Đồng bộ: bỏ qua được giữ, ô nhập ở trang chính tự rời khỏi thông báo");
    }
}
