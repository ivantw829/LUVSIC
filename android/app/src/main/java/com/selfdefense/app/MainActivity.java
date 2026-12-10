package com.selfdefense.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** 深链 scheme：供悬浮窗计时、计时通知等本机入口拉起 App */
    private static final String DEEPLINK_SCHEME = "com.selfdefense.app";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FileSavePlugin.class);
        registerPlugin(BackgroundKeepAlivePlugin.class);
        registerPlugin(FloatingTimerPlugin.class);
        super.onCreate(savedInstanceState);
        // 冷启动若由深链拉起（悬浮窗/通知），launch intent 里带 data
        handleDeepLinkIntent(getIntent());
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        // App 已在后台运行时，由悬浮窗/通知深链拉起会走这里
        handleDeepLinkIntent(intent);
    }

    /**
     * 捕获深链 intent，把完整 URL 注入 WebView 交给 JS 处理。
     * 深链形如：com.selfdefense.app://...（悬浮窗计时 / 计时通知等本机入口）
     */
    private void handleDeepLinkIntent(Intent intent) {
        if (intent == null) return;
        Uri uri = intent.getData();
        if (uri == null) return;
        if (!DEEPLINK_SCHEME.equals(uri.getScheme())) return;
        final String url = uri.toString();
        // 消耗掉這次深連結：否則之後每次 Activity 重建 / 回前景都會讀到同一個 intent 而重複觸發
        intent.setData(null);
        // 多次尝试注入：覆盖冷啟動時 WebView 页面尚未加载完成的时序窗口
        // （JS 端會對短時間內重複的同一深連結去重）
        injectDeepLink(url);
        if (getWindow() != null && getWindow().getDecorView() != null) {
            for (long delay : new long[] {250, 700, 1500, 3000}) {
                getWindow().getDecorView().postDelayed(() -> injectDeepLink(url), delay);
            }
        }
    }

    private void injectDeepLink(String url) {
        try {
            if (getBridge() == null || getBridge().getWebView() == null) return;
            // JSONObject.quote 会产出带双引号的 JSON 字符串，避免 URL 中的特殊字符破坏 JS
            String safe = org.json.JSONObject.quote(url);
            String js = "(function(){try{window.__ZIWEIBA_DEEPLINK__=" + safe
                    + ";window.dispatchEvent(new CustomEvent('ziweiba-deeplink',{detail:"
                    + safe + "}));}catch(e){}})();";
            final WebView wv = getBridge().getWebView();
            wv.post(() -> wv.evaluateJavascript(js, null));
        } catch (Exception ignored) {
            // WebView 尚未就绪等情况，交给后续重试
        }
    }
}
