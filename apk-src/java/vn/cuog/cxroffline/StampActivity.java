package vn.cuog.cxroffline;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ô ghi giờ gọn, hiện NGAY TRÊN màn hình khoá (không cần mở khoá, không vào app chính).
 *   [Tên dòng kế tiếp]                    [✕]
 *   [        ⏱ Ghi 21:29        ]  ← 1 nút to
 *   Bỏ qua ›              VJ221 · còn 30
 */
public class StampActivity extends Activity {
    static final int BLUE = 0xFF1565E8, INK = 0xFF111827, MUTED = 0xFF6B7280;
    TextView title, info, skip; // (truy cập trong bài thử)
    Button stamp;
    final Handler h = new Handler();
    boolean flashing;
    final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (stamp != null && !flashing) stamp.setText("⏱  Ghi " + Stamp.now());
            h.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        setTheme(android.R.style.Theme_Material_Light_Dialog_NoActionBar);
        super.onCreate(b);
        try {
            if (Build.VERSION.SDK_INT >= 27) Activity.class.getMethod("setShowWhenLocked", boolean.class).invoke(this, true);
        } catch (Exception ignored) {
        }
        setFinishOnTouchOutside(true);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(18), dp(12), dp(10), dp(14));

        // Hàng 1: tên dòng kế tiếp + nút ✕
        LinearLayout top = new LinearLayout(this);
        top.setGravity(Gravity.CENTER_VERTICAL);
        title = new TextView(this);
        title.setTextSize(17);
        title.setTextColor(INK);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setMaxLines(2);
        title.setEllipsize(TextUtils.TruncateAt.END);
        top.addView(title, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        TextView close = new TextView(this);
        close.setText("✕");
        close.setTextSize(20);
        close.setTextColor(MUTED);
        close.setGravity(Gravity.CENTER);
        close.setContentDescription("Đóng");
        top.addView(close, new LinearLayout.LayoutParams(dp(44), dp(44)));
        root.addView(top);

        // Hàng 2: 1 nút to "⏱ Ghi HH:MM"
        stamp = new Button(this);
        stamp.setAllCaps(false);
        stamp.setTextSize(22);
        stamp.setTypeface(Typeface.DEFAULT_BOLD);
        stamp.setTextColor(Color.WHITE);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(BLUE);
        bg.setCornerRadius(dp(16));
        stamp.setBackground(bg);
        stamp.setStateListAnimator(null);
        LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(64));
        sp.setMargins(0, dp(10), dp(8), dp(6));
        root.addView(stamp, sp);

        // Hàng 3: "Bỏ qua ›" (chữ nhỏ) + thông tin chuyến
        android.widget.FrameLayout bottom = new android.widget.FrameLayout(this);
        skip = new TextView(this);
        skip.setText("Bỏ qua ›");
        skip.setTextSize(15);
        skip.setTextColor(BLUE);
        skip.setPadding(0, dp(8), dp(12), dp(8));
        bottom.addView(skip, new android.widget.FrameLayout.LayoutParams(-2, -2, Gravity.START | Gravity.CENTER_VERTICAL));
        info = new TextView(this);
        info.setTextSize(13);
        info.setTextColor(MUTED);
        info.setGravity(Gravity.END);
        info.setMaxLines(1);
        info.setPadding(0, 0, dp(8), 0);
        bottom.addView(info, new android.widget.FrameLayout.LayoutParams(-2, -2, Gravity.END | Gravity.CENTER_VERTICAL));
        root.addView(bottom, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        setContentView(root);

        close.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
        stamp.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (flashing) return;
                final String t = Stamp.now();
                Stamp.act(getApplicationContext(), Stamp.A_STAMP);
                // Báo "✓ Đã ghi" ~1 giây rồi chuyển dòng kế tiếp.
                flashing = true;
                stamp.setText("✓  Đã ghi " + t);
                ((GradientDrawable) stamp.getBackground()).setColor(0xFF16A34A);
                h.postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        flashing = false;
                        ((GradientDrawable) stamp.getBackground()).setColor(BLUE);
                        stamp.setText("⏱  Ghi " + Stamp.now());
                        refresh();
                    }
                }, 900);
            }
        });
        skip.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (flashing) return;
                Stamp.act(getApplicationContext(), Stamp.A_SKIP);
                refresh();
            }
        });
        stamp.setText("⏱  Ghi " + Stamp.now());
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
            if (items == null || idx >= items.length()) {
                title.setText("Đã ghi xong các ô giờ");
                info.setText("");
                stamp.setEnabled(false);
                skip.setVisibility(View.INVISIBLE);
                h.postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        finish();
                    }
                }, 1200);
                return;
            }
            title.setText(items.getJSONObject(idx).optString("label"));
            info.setText(q.optString("flight") + " · còn " + (items.length() - idx));
        } catch (Exception e) {
            Stamp.err(this, "activity", e);
            title.setText("Không đọc được danh sách");
        }
    }

    int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
