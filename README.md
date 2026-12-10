# LUVSIC（自衛吧 · 節律日記）

[線上使用](https://ivantw829.github.io/LUVSIC/) ・ [專案介紹頁](https://ivantw829.github.io/LUVSIC/intro/) ・ [更新紀錄](./CHANGELOG.md)

LUVSIC 是注重隱私、離線優先（Local-First）的個人節律記錄與覺察應用，同時支援 Web PWA 與 Android 原生 APK（Capacitor 8）。所有資料只存在你的裝置上，不需要帳號；唯一的連網行為是檢查新版本。

> 自 `v0.1.0` 起由 `ivantw829` 接手維護；過往 `v1.0.0` ～ `v1.2.6` 的完整更新軌跡請參閱 [CHANGELOG.md](./CHANGELOG.md)。專案介紹頁的原始碼位於 [`public/intro/index.html`](./public/intro/index.html)。

## 功能

- **節律紀錄與雙模式計時**
  - 手動表單補錄，或透過**應用內懸浮計時膠囊**即時記錄真實時長。
  - **Android 原生跨應用懸浮窗**：App 退至背景時自動切換為系統級前景服務懸浮膠囊（`FloatingTimerService`），支援背景保活與常駐通知一鍵返回記錄。
  - 自訂形式庫、道具庫與快捷預設組合；支援每日 / 每週 / 每隔 N 小時本地提醒通知。
- **多維度統計與資料自主**
  - 概覽儀表板、日曆頁（週 / 月 / 年視圖）、時段熱力圖、週柱狀圖、趨勢折線圖與節律評分環。
  - 支援 JSON 備份匯入/匯出與 Excel 報表匯出（Android 透過原生 `MediaStore` 寫入系統下載資料夾）。
- **隱私防護與偽裝**
  - **本地 PIN 密碼鎖**：SHA-256 雜湊僅存於本機 `localStorage`，絕不上傳雲端。
  - **桌面圖示偽裝切換（Android）**：可於蘑菇戰士、鮑魚戰士與經典圖示間切換。
  - 內建繁體中文、簡體中文、English 三語即時切換與多款主題配色。
- **完全離線、零帳號**
  - 無雲端同步、無社群、無分析追蹤，也不載入線上字型；通知皆為裝置本機排程。
  - 僅「關於 → 檢查更新」與 PWA Service Worker 會連網確認是否有新版本。

## 技術架構

| 層級 | 技術選型 |
| :--- | :--- |
| 前端框架 | React 18 + TypeScript 5.8 + Vite 6 |
| 狀態管理 | Zustand 5（`localStorage` 持久化 + 版本自動遷移 `migrate`） |
| 樣式與圖示 | Tailwind CSS 3.4 + Lucide React |
| PWA 離線支援 | `vite-plugin-pwa` (Workbox 靜態資源預快取) |
| 跨平台原生層 | Capacitor 8 Android + 4 個自訂 Java 原生 Plugins |

## 快速開始（本地開發）

### 環境需求
- **Node.js** >= 20（建議 22+）
- **Android APK 打包（選配）**：JDK 17（macOS 可執行 `brew install openjdk@17`）與 Android SDK（Platform 36 / Build-Tools 36.0.0）

### 安裝與啟動

```bash
# 1. 安裝依賴
npm install

# 2. （選配）設定環境變數（僅可覆寫版本檢查網址）
cp .env.example .env

# 3. 啟動開發伺服器
npm run dev
```

### 常用指令

| 指令 | 說明 |
| :--- | :--- |
| `npm run dev` | 啟動 Vite 本地開發伺服器 |
| `npm run check` | 執行 TypeScript 型別檢查 (`tsc -b --noEmit`) |
| `npm run lint` | 執行 ESLint 程式碼檢查 |
| `npm run build` | 型別檢查並打包生產環境 PWA 至 `dist/` |
| `npm run version:sync -- <ver> [notes]` | 單一來源同步全專案 6 處版本號與更新說明 |
| `npm run cap:sync` | 將 `dist/` 同步至 Capacitor Android 專案 |
| `npm run apk:build` | macOS / Linux 一鍵建置前端並打包 `ziweiba.apk` |

## GitHub Actions CI/CD 部署

**自動部署與發版**：每次推送到 `main` 分支時，[deploy.yml](./.github/workflows/deploy.yml) 會自動：
- 建置並部署最新 Web PWA 至 **GitHub Pages**
- 編譯固定簽章 Android APK（`ziweiba.apk`），讀取 `public/version.json` 建立/更新對應 `v<version>` 的 **GitHub Release**

## AI 輔助維護（Antigravity & Claude Code）

本專案已針對 **Google Antigravity** 與 **Claude Code** 建立雙工具共用的規則與工作流：
- **核心工程規範**：[AGENTS.md](./AGENTS.md)（Antigravity 自動載入）與 [CLAUDE.md](./CLAUDE.md)（Claude Code 自動載入並引用 `AGENTS.md`）。
- **專用維護技能 / 斜線指令**：
  - 發版與版本號同步：[`.agents/skills/release-version/SKILL.md`](./.agents/skills/release-version/SKILL.md) / Claude `/release`
  - Android 原生層與 APK 打包：[`.agents/skills/android-capacitor/SKILL.md`](./.agents/skills/android-capacitor/SKILL.md) / Claude `/android-build`
