---
name: android-capacitor
description: >-
  維護 LUVSIC 的 Capacitor 8 Android 原生層、自訂 Java Plugins 與 macOS 本地 APK 打包流程。當任務涉及原生懸浮計時窗、桌面圖示切換、檔案匯出儲存、深鏈回跳或編譯 APK 時啟用此技能。
---

# Android Capacitor 原生層架構與 APK 建置指南

## 1. 自訂原生模組清單（`android/app/src/main/java/com/selfdefense/app/`）

所有自訂 Plugin 皆於 `MainActivity.onCreate()` 註冊，並於 `src/lib/` 提供具備 Web fallback 的 TypeScript 封裝：

| 原生類別 | 前端對應封裝 | 職責與注意事項 |
| :--- | :--- | :--- |
| `MainActivity.java` | `src/store/useAuthStore.ts` / `src/lib/timerNotify.ts` | 攔截 `com.selfdefense.app://` 深鏈（信箱驗證 `auth/callback` 與懸浮窗 `floating/open\|stop`），透過 `window.__ZIWEIBA_DEEPLINK__` 與 `ziweiba-deeplink` CustomEvent 注入 WebView；啟動時對齊桌面圖示 alias。 |
| `FloatingTimerPlugin.java` + `FloatingTimerService.java` | `src/lib/floatingOverlay.ts` | Android 14+ `specialUse` 前景服務與 `SYSTEM_ALERT_WINDOW` 系統級懸浮計時膠囊。僅在 App 退至背景時顯示，回到前台自動隱藏以避免與應用內 `FloatingTimer` 重疊，數據寫入一律回傳 JS 處理。 |
| `IconSwitchPlugin.java` | `src/lib/iconSwitch.ts` | 切換 `AndroidManifest.xml` 的三個 `activity-alias`（`.MushroomAlias`、`.AbaloneAlias`、`.DefaultAlias`）。**切換時必須先啟用新 alias 再停用舊 alias**，確保任一時刻至少有一個 `MAIN/LAUNCHER` 入口。 |
| `FileSavePlugin.java` | `src/lib/saveFile.ts` | Android 10+ 透過 `MediaStore.Downloads` 免權限寫入系統 `Download` 目錄（供 Excel / JSON 匯出使用）。 |
| `BackgroundKeepAlivePlugin.java` | `src/lib/keepAlive.ts` | 檢查並請求忽略電池最佳化（`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`）。 |

## 2. 不可破壞的升級相容性約束

- **`applicationId`**：固定為 `com.selfdefense.app`。
- **簽章設定**：`android/app/build.gradle` 的 `debug` 與 `release` buildTypes 皆綁定倉庫內的固定證書 `signingConfigs.fixed`（`android/app/debug.keystore`），以確保使用者下載新版 `ziweiba.apk` 時可直接覆蓋安裝而不必解除安裝（解除安裝會清空 WebView `localStorage` 內的本地紀錄！）。

## 3. macOS 本地一鍵建置與驗證

於 macOS 建置 APK 時直接執行：

```bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
npm run apk:build
```

`scripts/build-apk.sh` 會自動：
1. 偵測 Homebrew `openjdk@17` 或 Android Studio JBR 並設定 `JAVA_HOME`。
2. 偵測 `~/Library/Android/sdk` 並寫入 `android/local.properties`（此檔已被 `.gitignore` 忽略，勿提交至 Git）。
3. 執行 `npm run build` → `npx cap sync android` → `./gradlew assembleDebug --no-daemon`。
4. 將產出的 APK 複製為專案根目錄的 `./ziweiba.apk`。
