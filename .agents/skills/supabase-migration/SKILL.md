---
name: supabase-migration
description: >-
  撰寫與維護 LUVSIC 的 Supabase PostgreSQL 資料表、RLS 策略與 Security Definer RPC 遷移腳本。當任務涉及修改雲端同步欄位、好友系統、排行榜、公告權限或新增 SQL migration 時啟用此技能。
---

# Supabase 資料庫遷移與隱私安全規範

## 1. 目錄與命名規則

- 正式結構與函數變更一律放入 `supabase/migrations/`，以三位數遞增編號命名（目前最新為 `014_fix_friend_delete_rls.sql`，下一個請命名為 `015_<feature_name>.sql`）。
- 僅供人工排錯的 `SELECT` 診斷查詢請放入 `supabase/diagnostics/`，切勿混入 `migrations/`。
- 新增遷移檔後，同步更新 `supabase/README.md` 的遷移順序表。

## 2. 冪等性要求（Idempotency）

所有 SQL 腳本必須支援在 Supabase SQL Editor 重複執行而不報錯：
- 建表 / 建索引：`CREATE TABLE IF NOT EXISTS`、`CREATE INDEX IF NOT EXISTS`
- 新增欄位：`ALTER TABLE IF EXISTS ... ADD COLUMN IF NOT EXISTS ...`
- 建立 Policy：先 `DROP POLICY IF EXISTS "<name>" ON public.<table>;` 再 `CREATE POLICY`
- 建立 Function：`CREATE OR REPLACE FUNCTION`（若修改回傳 TABLE 欄位簽章，需先 `DROP FUNCTION IF EXISTS`）
- 建立 Trigger：先 `DROP TRIGGER IF EXISTS` 再 `CREATE TRIGGER`

## 3. 資料型別與單位陷阱

- `public.records.duration`：資料庫儲存**秒（`integer`）**，前端本地 Store 儲存**分鐘（`number`）**（轉換位於 `src/lib/sync.ts`）。
- `public.records.timestamp` / `created_at`：**毫秒時間戳（`bigint`）**，切勿與 `timestamptz` 直接隱式轉型比較。
- `public.records.is_timer_entry`：排行榜（`leaderboard_friends`、`leaderboard_global`）、好友統計（`friend_stats`）與好友 PK（`pk_stats`）**必須過濾 `is_timer_entry = true` 且 `deleted_at IS NULL`**。

## 4. 隱私與 RLS 安全邊界

- 每張新表都必須啟用 `ALTER TABLE public.<table> ENABLE ROW LEVEL SECURITY;`。
- 跨用戶讀取只能透過 `SECURITY DEFINER` + `SET search_path = public` 的 RPC 暴露最小必要聚合或公開欄位（`user_id`、`name`、`avatar`），並檢查 `searchable` / `show_aggregates_to_friends` 與雙向 `accepted` 好友關係。
- RPC 建立後務必明確收斂執行權限：
  ```sql
  REVOKE ALL ON FUNCTION public.<fn_name>(...) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION public.<fn_name>(...) TO authenticated;
  ```
- 公告管理員權限統一透過 `public.app_admins` 表判定，**嚴禁在 SQL 內寫死個人 User UUID**。
