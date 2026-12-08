-- ======================================================
-- 000_initial_schema.sql
-- 基礎核心資料表：records / user_settings / user_profile
--
-- 注意：
--   - records.duration 單位為「秒（integer）」，前端本地為「分鐘（float）」，由 src/lib/sync.ts 轉換
--   - records.timestamp / created_at 為毫秒時間戳（bigint）
--   - 密碼鎖 hash 僅存本機 localStorage，絕不同步至 user_settings
-- ======================================================

-- 1. 紀錄表
CREATE TABLE IF NOT EXISTS public.records (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  local_id       text        NOT NULL,
  timestamp      bigint      NOT NULL,
  duration       integer     NOT NULL DEFAULT 0,
  forms          text[]      DEFAULT '{}',
  tools          text[]      DEFAULT '{}',
  note           text,
  created_at     bigint      DEFAULT 0,
  updated_at     timestamptz DEFAULT now(),
  deleted_at     timestamptz,
  is_timer_entry boolean     NOT NULL DEFAULT false
);

CREATE UNIQUE INDEX IF NOT EXISTS records_user_local_unique
  ON public.records(user_id, local_id);

CREATE INDEX IF NOT EXISTS records_user_timestamp_idx
  ON public.records(user_id, timestamp DESC);

-- 2. 使用者設定表（不含密碼鎖 hash）
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id      uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  reminder     jsonb,
  theme_id     text,
  custom_color text,
  updated_at   timestamptz DEFAULT now()
);

-- 3. 個人資料表
CREATE TABLE IF NOT EXISTS public.user_profile (
  user_id                    uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name                       text,
  avatar                     text,
  searchable                 boolean     NOT NULL DEFAULT true,
  show_aggregates_to_friends boolean     NOT NULL DEFAULT true,
  updated_at                 timestamptz DEFAULT now()
);

-- 4. 自動更新 updated_at 觸發器
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS records_touch ON public.records;
CREATE TRIGGER records_touch
  BEFORE UPDATE ON public.records
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS user_settings_touch ON public.user_settings;
CREATE TRIGGER user_settings_touch
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS user_profile_touch ON public.user_profile;
CREATE TRIGGER user_profile_touch
  BEFORE UPDATE ON public.user_profile
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 5. Row Level Security（僅本人可讀寫自己的紀錄與設定）
ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profile ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "records_own_all" ON public.records;
DROP POLICY IF EXISTS "用户管理自己的记录" ON public.records;
CREATE POLICY "records_own_all" ON public.records
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_settings_own_all" ON public.user_settings;
DROP POLICY IF EXISTS "用户管理自己的设置" ON public.user_settings;
CREATE POLICY "user_settings_own_all" ON public.user_settings
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_profile_own_all" ON public.user_profile;
DROP POLICY IF EXISTS "用户管理自己的资料" ON public.user_profile;
CREATE POLICY "user_profile_own_all" ON public.user_profile
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
