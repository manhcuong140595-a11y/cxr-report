package vn.cuog.cxroffline;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Nhận nút bấm trên thông báo (chạy được cả khi máy đang khoá). */
public class StampReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (i == null || i.getAction() == null) return;
        Stamp.act(c.getApplicationContext(), i.getAction());
    }
}
