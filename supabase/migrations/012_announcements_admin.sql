-- ======================================================
-- 012_announcements_admin.sql
-- 公告系統管理員權限（去硬編碼化：改由 app_admins 表控管）
--
-- 新增管理員方式（於 Supabase SQL Editor 執行）：
--   INSERT INTO public.app_admins (user_id, note)
--   VALUES ('<你的 auth.users UUID>', 'Maintainer');
-- ======================================================

CREATE TABLE IF NOT EXISTS public.app_admins (
  user_id    uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  note       text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.app_admins ENABLE ROW LEVEL SECURITY;

-- 已登入使用者僅能查詢「自己是否為管理員」，不會洩漏其他管理員清單
DROP POLICY IF EXISTS "app_admins_select_self" ON public.app_admins;
CREATE POLICY "app_admins_select_self"
  ON public.app_admins
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT ON public.app_admins TO authenticated;

-- 允許管理員讀取全部公告（包含已下線 active = false 的歷史公告）及新增/編輯/刪除
DROP POLICY IF EXISTS "announcements_admin_write" ON public.announcements;
CREATE POLICY "announcements_admin_write"
  ON public.announcements
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.app_admins a WHERE a.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.app_admins a WHERE a.user_id = auth.uid())
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
