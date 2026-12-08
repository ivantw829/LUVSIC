# LUVSIC 專案工程規範 (Antigravity & Claude Code 共用準則)

本檔案為 **LUVSIC（自衛吧 · 節律日記）** 的單一事實來源（Single Source of Truth）。修改程式碼前請務必遵守以下架構原則與防呆紅線。

## 1. 專案定位與核心架構

- **產品型態**：注重隱私、**離線優先（Local-First）** 的個人節律記錄 Web PWA 與 Capacitor 8 Android 原生應用，搭配選配的 Supabase 雲端同步與好友社群功能。
- **維護與版本脈絡**：自 `v0.1.0` 起由 `ivantw829` 接手維護；過往原作者時期 `v1.0.0` ～ `v1.2.6` 紀錄完整保存於 `CHANGELOG.md` 與既有 Git tags，**嚴禁刪除或覆寫舊版歷史紀錄與 legacy Git tags**。
- **溝通與文件語言**：與維護者對話、撰寫文件（`README.md`、`CHANGELOG.md`、註解、Commit 說明）預設使用**繁體中文（台灣慣用詞彙）**。

### 關鍵目錄導覽

- `src/pages/`：四大主視圖（`Overview`、`Record`、`Friends`、`Profile`）與子頁面（`Calendar`、`History`、`Insights`）。由 `useUIStore.view` 切換，無複雜 URL 路由依賴（相容 GitHub Pages `/LUVSIC/` 與 Capacitor 本地協定）。
- `src/store/`：Zustand 狀態管理。核心紀錄與設定位於 `useRecordStore.ts`（`localStorage` key: `zwba_store`）。
- `src/lib/`：同步與原生橋接封裝（`supabase.ts`、`sync.ts`、`autoSync.ts`、`floatingOverlay.ts`、`iconSwitch.ts`、`keepAlive.ts`、`saveFile.ts`、`timerNotify.ts`）。
- `src/locales/`：三語字典（`zh-TW.json`、`zh-CN.json`、`en.json`），由 `useI18nStore.ts` 的 `t()` 讀取。
- `android/app/src/main/java/com/selfdefense/app/`：Android 原生層，包含 `MainActivity`（深鏈注入與圖示狀態對齊）及 4 個自訂 Capacitor Java Plugins（`IconSwitchPlugin`、`FileSavePlugin`、`BackgroundKeepAlivePlugin`、`FloatingTimerPlugin` + `FloatingTimerService`）。
- `supabase/migrations/`：依序編號（`000` ～ `014`）的冪等 PostgreSQL / RLS / RPC 遷移腳本；排錯查詢位於 `supabase/diagnostics/`。
- `scripts/`：`sync-version.mjs`（全專案 6 處版本同步）與 `build-apk.sh`（macOS / Linux 一鍵打包 APK）。

---

## 2. 開發與驗證指令

> **macOS 環境提示**：若非互動式 Shell 找不到 `node` 或 `java`，請確保 `PATH` 包含 `/opt/homebrew/bin`，Android Gradle 編譯需指定 JDK 17（`/opt/homebrew/opt/openjdk@17` 或 Android Studio JBR，`scripts/build-apk.sh` 已自動處理）。

- **型別檢查**：`npm run check`（`tsc -b --noEmit`）
- **程式碼檢查**：`npm run lint`（`eslint .`）
- **前端建置**：`npm run build`（產出至 `dist/`）
- **版本號同步**：`npm run version:sync -- <semver> "<notes>"`
- **Android 打包**：`npm run apk:build`（執行前端建置 + `cap sync` + Gradle `assembleDebug` 產出 `./ziweiba.apk`）

每次完成功能或修復後，至少須通過 `npm run check && npm run lint && npm run build`。

---

## 3. 六大維護紅線與防呆規範（Must-Follow Invariants）

1. **隱私與離線優先紅線**
   - 未設定 `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` 時（`isSupabaseConfigured === false`），所有本地功能必須正常運作，不得拋出未捕獲錯誤或白屏。
   - **密碼鎖 PIN hash（`settings.lock.passwordHash`）僅能存於本機，嚴禁同步至 Supabase**。
   - 任何跨使用者的查詢（好友搜尋、排行榜、好友統計、PK）一律透過 `SECURITY DEFINER` + `SET search_path = public` 的 PostgreSQL RPC 執行，嚴禁開放 `records` 表的跨用戶直接 `SELECT` RLS。

2. **多語系三檔同步（i18n Parity）**
   - 新增或修改任何 UI 顯示字串時，**必須同時更新** `src/locales/zh-TW.json`、`src/locales/zh-CN.json` 與 `src/locales/en.json` 三個語言檔，禁止在元件內寫死單一語系文案。

3. **時間單位與排行榜真實性規則**
   - 本地 `RecordEntry.duration` 單位為**分鐘（float）**，但雲端 `public.records.duration` 單位為**秒（integer）**——轉換邏輯集中於 `src/lib/sync.ts` 的 `toRow` / `fromRow`，切勿混用！
   - `timestamp` 與 `createdAt` 皆為**毫秒時間戳（bigint）**。
   - `isTimerEntry: boolean`：`true` 代表由計時器真實計時產生（計入排行榜與 PK），`false` 代表手動表單補錄（僅供個人回顧，**絕不計入排行榜**）。

4. **Zustand 本地儲存向下相容**
   - 修改 `useRecordStore.ts` 的持久化欄位結構時，必須遞增 `persist` 設定中的 `version`（目前為 `6`），並於 `migrate(persisted)` 補齊舊版資料預設值，確保既有使用者升級後不會遺失本地紀錄。

5. **Web PWA 與 Android 原生雙端相容**
   - 呼叫 Capacitor 或自訂原生 Plugin 前，必須先以 `Capacitor.isNativePlatform()` 判斷並提供 Web 降級方案。
   - **切勿隨意更改** `applicationId` (`com.selfdefense.app`)、`AndroidManifest.xml` 中的三個 `activity-alias`（`.MushroomAlias`、`.AbaloneAlias`、`.DefaultAlias`）或固定簽章 `debug.keystore`，否則會導致已安裝用戶桌面圖示消失或無法覆蓋安裝升級。
   - Web 部署於 GitHub Pages 子路徑 `/LUVSIC/`（`vite.config.ts` 設定 `base: './'`，並由 `index.html` 與 `public/404.html` 保護 Supabase 信箱驗證 `#access_token` hash 不在跳轉時遺失）。

6. **禁止手動散改版本號**
   - 發版時一律使用 `npm run version:sync -- <version> "<notes>"` 同步全部 6 個版本設定檔，並將更新內容寫入 `CHANGELOG.md` 的「新維護世代」區塊（詳見 `.agents/skills/release-version/SKILL.md`）。
