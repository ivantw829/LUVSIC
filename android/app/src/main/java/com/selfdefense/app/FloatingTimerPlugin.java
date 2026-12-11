package com.selfdefense.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * 全局懸浮計時窗 Capacitor 插件
 * - hasPermission / requestPermission：懸浮窗（SYSTEM_ALERT_WINDOW）授權
 * - start / stop：啟停 FloatingTimerService（前台服務 + 懸浮膠囊）
 */
@CapacitorPlugin(name = "FloatingTimer")
public class FloatingTimerPlugin extends Plugin {

    /** 是否已授予"顯示在其他應用上層"權限 */
    @PluginMethod
    public void hasPermission(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("granted", Settings.canDrawOverlays(getContext()));
        call.resolve(ret);
    }

    /** 跳到系統"懸浮窗權限"設置頁（返回後前端需再次 hasPermission 輪詢確認） */
    @PluginMethod
    public void requestPermission(PluginCall call) {
        try {
            Intent i = new Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            JSObject ret = new JSObject();
            ret.put("opened", true);
            call.resolve(ret);
        } catch (Exception e) {
            // 極少數 ROM 禁止直達 → 退化為打開應用詳情頁
            try {
                Intent i = new Intent(
                        android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                JSObject ret = new JSObject();
                ret.put("opened", true);
                call.resolve(ret);
            } catch (Exception e2) {
                JSObject ret = new JSObject();
                ret.put("opened", false);
                call.resolve(ret);
            }
        }
    }

    /** 啟動懸浮窗服務（僅計時中調用；App 在前台，滿足 FGS 啟動限制） */
    @PluginMethod
    public void start(PluginCall call) {
        if (!Settings.canDrawOverlays(getContext())) {
            JSObject ret = new JSObject();
            ret.put("started", false);
            ret.put("reason", "no_permission");
            call.resolve(ret);
            return;
        }
        long startAt = call.getLong("startAt", 0L);
        String title = call.getString("title", "");
        String body = call.getString("body", "");

        Intent i = new Intent(getContext(), FloatingTimerService.class);
        i.setAction(FloatingTimerService.ACTION_START);
        i.putExtra(FloatingTimerService.EXTRA_START_AT, startAt);
        i.putExtra(FloatingTimerService.EXTRA_TITLE, title);
        i.putExtra(FloatingTimerService.EXTRA_BODY, body);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(i);
            } else {
                getContext().startService(i);
            }
            JSObject ret = new JSObject();
            ret.put("started", true);
            call.resolve(ret);
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("started", false);
            ret.put("reason", e.getMessage() == null ? "start_failed" : e.getMessage());
            call.resolve(ret);
        }
    }

    /** 停止懸浮窗服務（用 stopService 直接停，規避 FGS 5 秒 startForeground 強制要求） */
    @PluginMethod
    public void stop(PluginCall call) {
        try {
            getContext().stopService(
                    new Intent(getContext(), FloatingTimerService.class));
        } catch (Exception ignored) {
        }
        call.resolve();
    }
}
