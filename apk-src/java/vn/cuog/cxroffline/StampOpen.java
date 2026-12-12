package vn.cuog.cxroffline;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import org.json.JSONObject;

/**
 * Chạm thân thông báo → (mở khoá) → vào app và mở thẳng bảng ⚡ Nhanh của chuyến đang ghim.
 * Không có giao diện: ghi yêu cầu "openReq" để web đọc (CXRStamp.openReq), mở MainActivity rồi đóng ngay.
 * KHÔNG showWhenLocked → hệ thống tự đòi mở khoá trước khi chạy.
 */
public class StampOpen extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        setTheme(android.R.style.Theme_NoDisplay);
        super.onCreate(b);
        try {
            JSONObject q = new JSONObject(Stamp.sp(this).getString("queue", "{}"));
            JSONObject r = new JSONObject().put("fid", q.optString("fid")).put("tid", q.optString("tid")).put("at", System.currentTimeMillis());
            Stamp.sp(this).edit().putString("openReq", r.toString()).apply();
        } catch (Exception e) {
            Stamp.err(this, "open", e);
        }
        Intent i = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (i == null) i = new Intent(this, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
        try { startActivity(i); } catch (Exception e) { Stamp.err(this, "open", e); }
        finish();
    }
}
