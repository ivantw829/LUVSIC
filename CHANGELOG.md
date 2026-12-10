# Changelog

本專案遵循語意化版本（Semantic Versioning）與 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/) 精神。

自 **2026-12-08** 起專案由新維護者（`ivantw829`）正式接手維護，版本號重新自 **`0.1.0`** 開始計算。為尊重並完整保留專案演進脈絡，原作者（`sillyrun2luv`）時期的 `v1.0.0` ～ `v1.2.6` 歷史更新紀錄全數歸檔於下方「過往開發歷史（Legacy Releases）」章節，Git 歷史提交與既有標籤亦完整保留。

---

## 新維護世代（New Stewardship）

### [Unreleased]

#### Removed
- **移除所有連網功能，改為純本機離線 App**（僅保留「檢查更新」與本機通知）：
  - 移除 Supabase 帳號登入／註冊、信箱驗證回跳、刪除帳號、雲端同步（手動上傳下載與自動同步）。
  - 移除「星球」好友頁、好友搜尋／申請、好友叮囑提醒、好友 PK、排行榜、社交隱私設定與應用內公告系統。
  - 移除 Google Fonts 線上字型與其 Service Worker 快取規則，改用裝置系統字型。
  - 移除 `@supabase/supabase-js` 依賴、`supabase/` 遷移腳本、Supabase 相關環境變數、CI Secrets 注入與 `/supabase-migration` 工作流。
- 暱稱與頭像改為僅存於本機；刪除紀錄不再寫入雲端同步用的 `zwba_deleted` 清單。

### [0.1.0] - 2026-12-08

#### Changed
- **專案接手與版本重啟**：版本號重新自 `0.1.0`（Android `versionCode = 1`）起算，所有 GitHub Pages、Release 下載連結與信箱驗證回跳預設網域切換至 `ivantw829/LUVSIC`。
- **環境變數與後端去硬編碼化**：
  - 移除 CI（`.github/workflows/deploy.yml`）中寫死的原作者 Supabase URL 與 Anon Key，改由 GitHub Actions Secrets / `.env` 注入。
  - 移除公告系統寫死的原作者個人 UUID，升級為資料庫 `public.app_admins` 表與環境變數 `VITE_ADMIN_USER_IDS` 雙軌驗證。
  - 移除原作者收款碼圖片與硬編碼收款連結，保留贊賞彈窗的「即將上線」優雅降級機制。
- **Android Gradle 鏡像優化**：將 `google()` 與 `mavenCentral()` 設為首選套件庫，保留阿里雲鏡像作為備援，提升 macOS 本地與 GitHub Actions 國際節點建置穩定度。

#### Added
- **單一來源版本同步工具**：新增 `scripts/sync-version.mjs`（`npm run version:sync`），一鍵同步 `package.json`、`package-lock.json`、`capacitor.config.ts`、`src/config/appVersion.ts`、`public/version.json` 與 `android/app/build.gradle` 六處版本設定。
- **macOS / Linux APK 自動化建置腳本**：新增 `scripts/build-apk.sh`（`npm run apk:build`），自動偵測 Homebrew OpenJDK 17 / Android Studio JBR 與 Android SDK。
- **完整 Supabase 遷移體系**：補齊原先缺失的 `000_initial_schema.sql` 基礎核心建表腳本，統一收攏散落遷移檔並消除重複編號（`000` ～ `014`），新增 [supabase/README.md](./supabase/README.md)。
- **Antigravity & Claude Code 雙 AI 協作架構**：新增統一工程規範 `AGENTS.md`、`CLAUDE.md`，以及模組化 Skills（`.agents/skills/`）與 Claude Code 斜線指令（`.claude/commands/`）。
- **專案說明文件**：重寫 [README.md](./README.md) 與新增 `.env.example`。

#### Removed
- 清理誤存於 `src/hooks/` 的 Trae AI 對話匯出檔、Windows 專用暫存檔（`sdk-list.txt`、`build-apk.ps1`）與散落的單版更新說明檔（已併入本檔案）。

---

## 過往開發歷史（Legacy Releases · 原作者時期 v1.0.0 ~ v1.2.6）

> 以下完整收錄原作者於初始開發階段至停止維護前（`v1.0.0` ～ `v1.2.6`）的所有版本演進紀錄。

### [Legacy v1.2.6]
- **修復**：修復應用內懸浮計時按鈕單擊閃關（背板/遮罩改為 `pointerDown` 關閉）。
- **修復**：計時中不再同時出現兩個懸浮膠囊——Android 原生懸浮窗改為僅在 App 退至背景時顯示，回到前台自動收起並由應用內懸浮按鈕接管。

### [Legacy v1.2.5]
- **新功能**：定時提醒「間隔模式」改為以小時為單位（每隔 N 小時提醒一次）。
- **優化**：懸浮窗開始計時改為先彈出選擇形式/道具面板。
- **修復**：補齊刪除好友時的 Supabase RLS 更新權限遷移（允許雙方將 `accepted` 狀態改為 `cancelled`）。

### [Legacy v1.2.4]
- **修復**：修正註冊驗證信跳轉 `/LUVSIC/` 路徑與尾斜線問題，註冊流程改回標準信箱驗證註冊。

### [Legacy v1.2.2]
- **新功能**：新增 Android 原生跨應用全局懸浮計時窗（`FloatingTimerService` 前景服務 + `SYSTEM_ALERT_WINDOW`）。
- **修復**：CI 建置改用倉庫內固定簽章 keystore，修復 GitHub Actions 自動打包 APK 失敗問題。

### [Legacy v1.2.0]
- **新功能**：
  - **多語言支援**：新增簡體中文 / 繁體中文 / English 三語無縫切換。
  - **應用鎖**：新增 4～8 位數 PIN 密碼鎖（本地 SHA-256 雜湊儲存，不上雲）。
  - **好友叮囑提醒**：支援好友間發送每日限額提醒、收件匣已讀/刪除與離線快取。
  - **浮動計時升級**：支援自由拖曳位置、紅色脈動計時膠囊、防誤觸結束選單，並按真實經過時間精確計算。
  - **背景計時常駐通知**：退至背景或清理後仍按真實時間持續計時，點擊常駐通知可拉回 App 並直接開啟記錄頁。
  - **經典款圖示**：桌面圖示切換新增「經典款」，可與蘑菇戰士/鮑魚戰士自由切換。
- **修復與優化**：
  - 修復信箱驗證連結在手機內建瀏覽器 / GitHub Pages 出現 404 與丟失 URL hash 的問題，支援 Android `com.selfdefense.app://` 深鏈直接拉起 App 完成驗證。
  - 匯出檔案（Excel / JSON）改經由原生保存面板寫入系統下載目錄（`FileSavePlugin`）。
  - 新增「其他設定」獨立面板與背景保活電池最佳化白名單引導（`BackgroundKeepAlivePlugin`）。

### [Legacy v1.1.5]
- **優化**：固定 APK 簽章證書，支援新舊版本 APK 直接覆蓋安裝升級，無須解除安裝、無損保留本地資料。

### [Legacy v1.1.4]
- **新功能**：新增 Android 桌面應用圖示偽裝切換（蘑菇戰士 / 鮑魚戰士，`IconSwitchPlugin` + `activity-alias`）。
- **新功能**：記錄頁隱私安全提示、浮動計時按鈕顯示開關、JSON 備份匯入，以及本地紀錄少於雲端時自動暫停覆蓋同步的保護機制。

### [Legacy v1.1.3]
- **新功能**：新增 Supabase 後端驅動的應用內公告系統，並將公告中心入口整合至「我的」頁面，支援管理員發布、上下線與刪除公告。
- **修復**：統一 Android Gradle Java 編譯目標版本為 JDK 17，移除硬編碼本機 SDK 路徑以相容 CI 環境。

### [Legacy v1.1.0]
- **新功能**：上線社群與雲端階段功能——好友搜尋與申請系統、多端個人資料 Realtime 即時同步、好友榜與全球時長排行榜（僅計入真實計時紀錄 `isTimerEntry`，手動補錄不上榜）、好友詳情統計、好友 PK 對戰面板，以及一鍵永久刪除雲端與本地帳號功能。

### [Legacy v1.0.4]
- **新功能**：新增日曆視圖頁（支援週 / 月 / 年視圖切換與當日紀錄明細檢視）。

### [Legacy v1.0.3]
- **新功能**：概覽頁問候標語隨時間即時動態更新。
- **CI/CD**：建立 GitHub Actions 自動建置 PWA 部署至 GitHub Pages，並自動編譯 Android APK 上傳至 GitHub Releases。

### [Legacy v1.0.2]
- **新功能**：新增雲端帳號登出功能與應用內檢查更新 / APK 下載提示。

### [Legacy v1.0.0 ~ v1.0.1]
- **初始版本**：「自衛吧 · 節律日記」首版發布——提供私密節律記錄、自訂形式與道具預設、多維度統計圖表（時段熱力圖、週趨勢、評分環）、多主題配色、PWA 離線支援與 Supabase 基礎雲端同步。
