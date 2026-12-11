package com.selfdefense.app;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BackgroundKeepAlive")
public class BackgroundKeepAlivePlugin extends Plugin {

    /**
     * 當前應用是否已加入電池優化忽略白名單
     * - Android < 6 (API < 23)：沒有該機制 → 直接返回 true
     */
    @PluginMethod
    public void isIgnoringBatteryOptimizations(PluginCall call) {
        boolean ignored;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            ignored = pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        } else {
            ignored = true;
        }
        JSObject ret = new JSObject();
        ret.put("ignored", ignored);
        call.resolve(ret);
    }

    /**
     * 嘗試彈系統「忽略電池優化」確認彈窗：
     * - 已加白 → {ignored:true, opened:false}
     * - 彈窗成功打開 → {ignored:false, opened:true}（前端稍後應再次 isIgnoring... 輪詢）
     * - 部分 ROM 禁止 ACTION_REQUEST → 自動降級為打開應用詳情頁，opened=true
     */
    @PluginMethod
    public void requestIgnoreBatteryOptimizations(final PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            JSObject ret = new JSObject();
            ret.put("ignored", true);
            ret.put("opened", false);
            call.resolve(ret);
            return;
        }
        PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
        String pkg = getContext().getPackageName();
        if (pm != null && pm.isIgnoringBatteryOptimizations(pkg)) {
            JSObject ret = new JSObject();
            ret.put("ignored", true);
            ret.put("opened", false);
            call.resolve(ret);
            return;
        }
        boolean opened = false;
        try {
            Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            intent.setData(Uri.parse("package:" + pkg));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            opened = true;
        } catch (Exception e) {
            // 部分 ROM 拒絕彈 ACTION_REQUEST，退化為打開應用詳情
            opened = openAppDetails();
        }
        JSObject ret = new JSObject();
        ret.put("ignored", false);
        ret.put("opened", opened);
        call.resolve(ret);
    }

    /**
     * 打開應用詳情頁：權限 / 自啟動 / 後台電池策略 / 後台彈出界面 都在這個入口。
     * 國內 ROM（小米/華為/OPPO/vivo）建議引導用戶點這裡手動設置。
     */
    @PluginMethod
    public void openAppInfo(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("opened", openAppDetails());
        call.resolve(ret);
    }

    /**
     * 打開系統「電池優化」白名單列表（用戶可以手動找到本應用並切換為「不優化」）
     */
    @PluginMethod
    public void openBatteryOptimizationSettings(PluginCall call) {
        boolean opened = false;
        try {
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            } else {
                intent = new Intent(Settings.ACTION_SETTINGS);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            opened = true;
        } catch (Exception ignored) {
        }
        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    // ============== internal ==============

    private boolean openAppDetails() {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
