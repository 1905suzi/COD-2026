-- ============================================================
-- COD+ 2026 — Supabase PostgreSQL Eksik Şema Tamamlama Yaması (v2)
-- Güvenli / Idempotent (tekrar çalıştırılabilir)
-- Hedef Proje: 1905suzi's Project (cddlaxerhedcegtmoryn)
-- ============================================================

SET client_encoding = 'UTF8';

BEGIN;

-- ------------------------------------------------------------
-- 1. public.users: Eksik ekonomi, seri, kalp, mağaza ve proje-kayıt alanları
-- ------------------------------------------------------------
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS mentor_level VARCHAR(80),
  ADD COLUMN IF NOT EXISTS registered_with_project BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS selected_language VARCHAR(20) NOT NULL DEFAULT 'html',
  ADD COLUMN IF NOT EXISTS hearts SMALLINT NOT NULL DEFAULT 5 CHECK (hearts >= 0 AND hearts <= 5),
  ADD COLUMN IF NOT EXISTS heart_mistake_count SMALLINT NOT NULL DEFAULT 0 CHECK (heart_mistake_count >= 0 AND heart_mistake_count <= 3),
  ADD COLUMN IF NOT EXISTS next_heart_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS streak_last_date DATE,
  ADD COLUMN IF NOT EXISTS streak_goal_days SMALLINT NOT NULL DEFAULT 7 CHECK (streak_goal_days IN (3, 7, 14, 30)),
  ADD COLUMN IF NOT EXISTS streak_goal_mode VARCHAR(20) NOT NULL DEFAULT 'sequential' CHECK (streak_goal_mode IN ('direct', 'sequential')),
  ADD COLUMN IF NOT EXISTS streak_freeze_count SMALLINT NOT NULL DEFAULT 0 CHECK (streak_freeze_count >= 0 AND streak_freeze_count <= 2),
  ADD COLUMN IF NOT EXISTS lost_streak_backup INTEGER NOT NULL DEFAULT 0 CHECK (lost_streak_backup >= 0),
  ADD COLUMN IF NOT EXISTS xp_boost_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS owned_frames JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS equipped_frame VARCHAR(50),
  ADD COLUMN IF NOT EXISTS owned_themes JSONB NOT NULL DEFAULT '["cyber_blue"]'::jsonb,
  ADD COLUMN IF NOT EXISTS equipped_theme VARCHAR(50) NOT NULL DEFAULT 'cyber_blue';

-- ------------------------------------------------------------
-- 2. public.projects: Çift davet kodu (GRP + MNT), danışman durumu, kategori ve referans kodu
-- ------------------------------------------------------------
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS mentor_invite_code VARCHAR(30) UNIQUE,
  ADD COLUMN IF NOT EXISTS advisor_status VARCHAR(20) NOT NULL DEFAULT 'unassigned' CHECK (advisor_status IN ('unassigned', 'invited', 'active')),
  ADD COLUMN IF NOT EXISTS category VARCHAR(80),
  ADD COLUMN IF NOT EXISTS reference_code VARCHAR(150);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_projects_distinct_invite_codes'
      AND conrelid = 'public.projects'::regclass
  ) THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT chk_projects_distinct_invite_codes
      CHECK (mentor_invite_code IS NULL OR invite_code IS NULL OR mentor_invite_code <> invite_code);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_projects_advisor_id ON public.projects (advisor_id);

-- ------------------------------------------------------------
-- 3. public.ai_chats: 4 modlu AI telemetrisi (COD+ Koç / COD+ Asistan / COD+ Mentör)
-- ------------------------------------------------------------
ALTER TABLE public.ai_chats
  ADD COLUMN IF NOT EXISTS user_prompt TEXT,
  ADD COLUMN IF NOT EXISTS mode VARCHAR(30) NOT NULL DEFAULT 'general_assistant'
    CHECK (mode IN ('lesson_socratic', 'project_copilot', 'mentor_clone', 'general_assistant')),
  ADD COLUMN IF NOT EXISTS persona_name VARCHAR(40) NOT NULL DEFAULT 'COD+ Asistan',
  ADD COLUMN IF NOT EXISTS language VARCHAR(20),
  ADD COLUMN IF NOT EXISTS lesson_id INTEGER,
  ADD COLUMN IF NOT EXISTS hint_tier SMALLINT,
  ADD COLUMN IF NOT EXISTS can_provide_code BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS detected_weakness VARCHAR(150),
  ADD COLUMN IF NOT EXISTS recommended_lessons JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_ai_chats_user_mode_created
  ON public.ai_chats (user_id, mode, created_at DESC);

-- ------------------------------------------------------------
-- 4. Yeni Tablo: public.student_weaknesses (AI için gerçek ders hata/zayıflık hafızası)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_weaknesses (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lang_key VARCHAR(20) NOT NULL,
  lesson_id INTEGER NOT NULL,
  lesson_title VARCHAR(200) NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 1 CHECK (attempts >= 1),
  last_error TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_weakness UNIQUE (user_id, lang_key, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_student_weaknesses_user_updated
  ON public.student_weaknesses (user_id, updated_at DESC);

ALTER TABLE public.student_weaknesses ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- 5. Yeni Tablo: public.mentor_events (COD+ Mentör klonu için danışman/yönetici aksiyon kaydı)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentor_events (
  id BIGSERIAL PRIMARY KEY,
  mentor_id INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
  mentor_name VARCHAR(120) NOT NULL,
  mentor_role VARCHAR(30) NOT NULL DEFAULT 'danisman',
  event_type VARCHAR(50) NOT NULL CHECK (
    event_type IN (
      'task_assigned',
      'advisor_supervision_note',
      'manager_task_approved',
      'advisor_task_approved',
      'task_revision_requested',
      'member_authorized'
    )
  ),
  project_id INTEGER REFERENCES public.projects(id) ON DELETE SET NULL,
  task_id INTEGER REFERENCES public.tasks(id) ON DELETE SET NULL,
  assignee VARCHAR(120),
  tech VARCHAR(80),
  feedback TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mentor_events_mentor_created
  ON public.mentor_events (mentor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_mentor_events_project_created
  ON public.mentor_events (project_id, created_at DESC);

ALTER TABLE public.mentor_events ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- 6. Yeni Tablo: public.shop_transactions (Elmas ekonomisi & mağaza satın alma denetim kaydı)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shop_transactions (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_type VARCHAR(40) NOT NULL CHECK (
    item_type IN (
      'streak_freeze',
      'streak_restore',
      'xp_boost',
      'profile_frame',
      'assistant_theme',
      'gem_pack'
    )
  ),
  item_id VARCHAR(60) NOT NULL,
  gems_delta INTEGER NOT NULL DEFAULT 0,
  price_try NUMERIC(10, 2),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shop_transactions_user_created
  ON public.shop_transactions (user_id, created_at DESC);

ALTER TABLE public.shop_transactions ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- 7. Trigger: Danışmanın proje ekip üyesi (project_members) olarak eklenmesini DB seviyesinde engelle
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_prevent_advisor_in_project_members()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = NEW.project_id
      AND p.advisor_id IS NOT NULL
      AND p.advisor_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'Danışman, proje ekip üyesi olarak eklenemez; projeyi yalnızca Danışman Panelinden takip eder.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_advisor_in_project_members ON public.project_members;
CREATE TRIGGER trg_prevent_advisor_in_project_members
  BEFORE INSERT OR UPDATE ON public.project_members
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_prevent_advisor_in_project_members();

-- ------------------------------------------------------------
-- 8. Proje uygunluk fonksiyonu ve trigger'ları (search_path = public + registered_with_project desteği)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_user_project_eligible(p_user_id integer)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_role VARCHAR(20);
BEGIN
  SELECT role INTO v_role FROM public.users WHERE id = p_user_id;
  IF v_role IN ('danisman', 'admin') THEN
    RETURN TRUE;
  END IF;
  RETURN EXISTS (
    SELECT 1
    FROM public.user_language_progress p
    JOIN public.language_project_requirements r ON r.language = p.language
    WHERE p.user_id = p_user_id AND p.current_level >= r.required_level
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_projects_level_check()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF COALESCE(NEW.is_corporate, FALSE) = TRUE THEN
    RETURN NEW;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = NEW.creator_id AND COALESCE(u.registered_with_project, FALSE) = TRUE
  ) THEN
    RETURN NEW;
  END IF;
  IF NOT public.fn_user_project_eligible(NEW.creator_id) THEN
    RAISE EXCEPTION 'Topluluk projesi oluşturmak için bir dilde gerekli seviyeye ulaşmalısınız (Kurumsal/Yarışma projeleri için is_corporate=TRUE kullanın).';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_project_members_level_check()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.joined_via = 'application' AND NOT public.fn_user_project_eligible(NEW.user_id) THEN
    RAISE EXCEPTION 'Projeye başvurmak için bir dilde gerekli seviyeye ulaşmalısınız. Danışman daveti veya grup kodu ile seviyeden bağımsız katılabilirsiniz.';
  END IF;
  RETURN NEW;
END;
$$;

COMMIT;

-- ------------------------------------------------------------
-- 9. Hızlı Doğrulama Çıktısı (SQL Editor sonucunu görmeniz için)
-- ------------------------------------------------------------
SELECT
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('student_weaknesses', 'mentor_events', 'shop_transactions')
ORDER BY tablename;
