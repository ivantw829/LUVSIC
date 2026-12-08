# Supabase 後端初始化與遷移指南

本專案採 **Local-first（離線優先）** 設計：未配置 Supabase 環境變數時，App 仍可完整使用本地紀錄、計時、圖表、匯出匯入與密碼鎖功能；配置 Supabase 後即可啟用雲端同步、好友系統、排行榜、好友 PK 與公告中心。

## 1. 建立 Supabase 專案與環境變數

1. 前往 [Supabase Dashboard](https://supabase.com/dashboard) 建立新專案。
2. 於 **Project Settings → API** 取得：
   - `Project URL` → 對應 `VITE_SUPABASE_URL`
   - `anon public` Key → 對應 `VITE_SUPABASE_ANON_KEY`
3. 複製專案根目錄 `.env.example` 為 `.env` 並填入上述兩個值。

## 2. Authentication（信箱驗證跳轉）設定

於 **Authentication → URL Configuration**：
- **Site URL**：`https://ivantw829.github.io/LUVSIC/`（或你的實際網域）
- **Redirect URLs** 加入：
  - `https://ivantw829.github.io/LUVSIC/`
  - `https://ivantw829.github.io/LUVSIC/*`
  - `com.selfdefense.app://auth/callback`（Android 原生 APK 信箱驗證深鏈回跳）

## 3. 依序執行 SQL Migrations

於 **SQL Editor** 依檔名編號順序（`000` → `014`）執行 `supabase/migrations/` 內的所有腳本（皆具備 `IF NOT EXISTS` / `CREATE OR REPLACE` 冪等保護）：

| 順序 | 檔案 | 說明 |
| :--- | :--- | :--- |
| 000 | `000_initial_schema.sql` | 建立核心表 `records`、`user_settings`、`user_profile` 與基礎 RLS |
| 001 | `001_social_phase1.sql` | 好友關係表 `friendships` 與搜尋/申請 RPC |
| 002 | `002_ensure_profile.sql` | 補齊 `user_profile` INSERT RLS 策略 |
| 004 | `004_enable_profile_realtime.sql` | 開啟 `user_profile` 多端 Realtime 即時同步 |
| 005 | `005_leaderboard.sql` | 好友榜與全球排行榜 RPC |
| 006 | `006_friend_stats.sql` | 好友詳情聚合統計 RPC |
| 008 | `008_unique_name_and_timer_entry.sql` | 暱稱唯一約束 + 區分計時紀錄 `is_timer_entry`（補錄不上榜） |
| 009 | `009_delete_my_account.sql` | 帳號與雲端資料完整刪除 RPC (`delete_my_account`) |
| 010 | `010_pk_stats.sql` | 好友 PK 對戰統計 RPC |
| 011 | `011_announcements.sql` | 應用內公告系統資料表 `announcements` |
| 012 | `012_announcements_admin.sql` | 公告管理員白名單表 `app_admins` 與寫入權限策略 |
| 013 | `013_friend_reminders.sql` | 好友叮囑提醒表 `friend_reminders`、每日配額與清理 RPC |
| 014 | `014_fix_friend_delete_rls.sql` | 修正雙方刪除已接受好友時的 RLS UPDATE 策略 |

> `supabase/diagnostics/` 目錄下為排錯查詢腳本（僅含 `SELECT` 診斷），日常建置無需執行。

## 4. 設定公告系統管理員

註冊並登入你的帳號後，到 **Authentication → Users** 複製你的 `User UID`，於 SQL Editor 執行：

```sql
INSERT INTO public.app_admins (user_id, note)
VALUES ('你的-user-uuid', 'Primary Maintainer');
```

（選配）亦可同步將該 UUID 填入 `.env` 或 GitHub Secrets 的 `VITE_ADMIN_USER_IDS`。
