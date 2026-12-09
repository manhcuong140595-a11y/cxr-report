package vn.cuog.cxroffline;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ô ghi giờ nhỏ hiện NGAY TRÊN màn hình khoá (không cần mở khoá, không vào app chính).
 * Mở khi bấm vào thân thông báo "⏱ Kế tiếp: …". Chỉ hiện dòng kế tiếp + nút ⏱ / ⏭ / Đóng.
 */
public class StampActivity extends Activity {
    private TextView title, sub, clock;
    private final Handler h = new Handler();
    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (clock != null) clock.setText(Stamp.now());
            h.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        setTheme(android.R.style.Theme_Material_Light_Dialog_NoActionBar);
        super.onCreate(b);
        // Hiện trên màn hình khoá (đặt cả trong manifest lẫn lúc chạy).
        try {
            if (Build.VERSION.SDK_INT >= 27) Activity.class.getMethod("setShowWhenLocked", boolean.class).invoke(this, true);
        } catch (Exception ignored) {
        }
        setFinishOnTouchOutside(true);
        int pad = dp(20);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(pad, pad, pad, dp(14));
        clock = text(34, true, 0xFF0A2A66);
        clock.setGravity(Gravity.CENTER);
        title = text(18, true, 0xFF111111);
        sub = text(13, false, 0xFF555555);
        root.addView(clock);
        root.addView(title);
        root.addView(sub);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setPadding(0, dp(14), 0, 0);
        Button stamp = button("⏱ Ghi giờ", 0xFF1565E8, Color.WHITE);
        Button skip = button("⏭ Bỏ qua", 0xFFDCE6F7, 0xFF0A2A66);
        Button close = button("Đóng", 0xFFEEEEEE, 0xFF333333);
        row.addView(stamp, new LinearLayout.LayoutParams(0, dp(52), 1.4f));
        row.addView(skip, lp(1f));
        row.addView(close, lp(0.8f));
        root.addView(row);
        setContentView(root);
        stamp.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Stamp.act(getApplicationContext(), Stamp.A_STAMP);
                refresh();
            }
        });
        skip.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Stamp.act(getApplicationContext(), Stamp.A_SKIP);
                refresh();
            }
        });
        close.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
        refresh();
    }

    @Override
    protected void onResume() {
        super.onResume();
        h.post(tick);
    }

    @Override
    protected void onPause() {
        super.onPause();
        h.removeCallbacks(tick);
    }

    /** Vẽ lại dòng kế tiếp; hết dòng thì báo xong rồi tự đóng. */
    void refresh() {
        try {
            SharedPreferences p = Stamp.sp(this);
            JSONObject q = new JSONObject(p.getString("queue", "{}"));
            JSONArray items = q.optJSONArray("items");
            int idx = p.getInt("idx", 0);
            String last = p.getString("last", "");
            if (items == null || idx >= items.length()) {
                title.setText(last.isEmpty() ? "Không còn ô giờ nào cần ghi" : last);
                sub.setText("Đã xong. Mở app để xem trên biểu mẫu.");
                h.postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        finish();
                    }
                }, 1500);
                return;
            }
            title.setText("Kế tiếp: " + items.getJSONObject(idx).optString("label"));
            String tpl = q.optString("tid").replace("fsags", "");
            sub.setText((last.isEmpty() ? "" : last + "\n") + q.optString("flight") + " · " + tpl + " · còn " + (items.length() - idx) + " ô");
        } catch (Exception e) {
            Stamp.err(this, "activity", e);
            title.setText("Không đọc được danh sách");
        }
    }

    TextView text(int sp, boolean bold, int color) {
        TextView t = new TextView(this);
        t.setTextSize(sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(2), 0, dp(2));
        return t;
    }

    Button button(String label, int bg, int fg) {
        Button bt = new Button(this);
        bt.setText(label);
        bt.setAllCaps(false);
        bt.setTextSize(16);
        bt.setTextColor(fg);
        GradientDrawable d = new GradientDrawable();
        d.setColor(bg);
        d.setCornerRadius(dp(26));
        bt.setBackground(d);
        return bt;
    }

    LinearLayout.LayoutParams lp(float w) {
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(0, dp(52), w);
        l.setMargins(dp(8), 0, 0, 0);
        return l;
    }

    int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
