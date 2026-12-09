-- ============================================================
-- COD+ 2026 — n8n Otomasyonları İçin Supabase Şema Hazırlığı
-- Güvenli / Idempotent (tekrar çalıştırılabilir)
-- ============================================================

SET client_encoding = 'UTF8';

BEGIN;

-- 1. Akış 3 (Pasif Öğrenci Hatırlatma) spam koruması için son hatırlatma tarihi
ALTER TABLE public.users
    ADD COLUMN IF NOT EXISTS last_reminder_sent_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_users_role_last_active
    ON public.users (role, last_active);

-- 2. Akış 2 (Anlık Proje & Görev Bildirimleri) için public.tasks tablosu garanti kontrolü
CREATE TABLE IF NOT EXISTS public.tasks (
    id            SERIAL PRIMARY KEY,
    project_id    INTEGER NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    title         VARCHAR(200) NOT NULL,
    description   TEXT,
    status        VARCHAR(30) NOT NULL DEFAULT 'todo'
                  CHECK (status IN ('todo', 'in_progress', 'review', 'manager_approved', 'done')),
    assignee_id   INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
    assignee_name VARCHAR(120),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_project_status
    ON public.tasks (project_id, status);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 3. Görev güncellendiğinde updated_at otomatik yenileme
CREATE OR REPLACE FUNCTION public.fn_touch_tasks_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_tasks_touch_updated_at ON public.tasks;
CREATE TRIGGER trg_tasks_touch_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_touch_tasks_updated_at();

COMMIT;

-- ============================================================
-- SUPABASE DASHBOARD -> DATABASE -> WEBHOOKS YAPILANDIRMASI
-- ============================================================
-- Webhook 1 (Akış 1 - Hoş Geldin E-postası):
--   Name:    codplus-welcome-email
--   Table:   public.users
--   Events:  INSERT
--   Method:  POST
--   URL:     https://<N8N_ALAN_ADINIZ>/webhook/codplus-welcome-email
--   Headers:
--     Content-Type:     application/json
--     x-codplus-secret: <CODPLUS_N8N_SECRET>
--
-- Webhook 2 (Akış 2 - Anlık Proje & Görev Bildirimleri):
--   Name:    codplus-task-notifications
--   Table:   public.tasks
--   Events:  UPDATE
--   Method:  POST
--   URL:     https://<N8N_ALAN_ADINIZ>/webhook/codplus-task-notifications
--   Headers:
--     Content-Type:     application/json
--     x-codplus-secret: <CODPLUS_N8N_SECRET>
