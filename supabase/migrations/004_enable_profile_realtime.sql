-- ======================================================
-- 004_enable_profile_realtime.sql
-- 開啟 user_profile 表的 Realtime 訂閱（多端即時同步暱稱/頭像/隱私設定）
-- ======================================================

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.user_profile;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.user_profile REPLICA IDENTITY FULL;
