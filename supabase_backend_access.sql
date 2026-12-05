-- ============================================================
-- COD+ 2026 — Backend İçin Güvenli Supabase Erişim Rolü (codplus_backend)
-- Bu scripti çalıştırmadan önce aşağıdaki 'BURAYA_GUCLU_SIFRE_YAZ'
-- metnini en az 12 karakterli güçlü bir şifre ile değiştirin.
-- ÖNERİ: Önce supabase_patch_v2.sql dosyasını çalıştırın, ardından bunu çalıştırın.
-- Hedef Proje: 1905suzi's Project (cddlaxerhedcegtmoryn)
-- ============================================================

BEGIN;

DO $$
DECLARE
  v_password TEXT := 'BURAYA_GUCLU_SIFRE_YAZ';
BEGIN
  IF v_password = 'BURAYA_GUCLU_SIFRE_YAZ' OR length(v_password) < 12 THEN
    RAISE EXCEPTION 'Lütfen çalıştırmadan önce v_password değerini en az 12 karakterli güçlü bir şifre ile değiştirin.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'codplus_backend') THEN
    EXECUTE format(
      'CREATE ROLE codplus_backend LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT',
      v_password
    );
  ELSE
    EXECUTE format(
      'ALTER ROLE codplus_backend WITH LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT',
      v_password
    );
  END IF;
END $$;

-- Şema (CREATE/ALTER/DROP TABLE) yetkisini tamamen kapat, yalnızca şema kullanımı ver
REVOKE CREATE ON SCHEMA public FROM codplus_backend;
GRANT USAGE ON SCHEMA public TO codplus_backend;

-- Mevcut tüm tablo, sequence ve fonksiyonlarda veri okuma/yazma yetkisi ver
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO codplus_backend;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO codplus_backend;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO codplus_backend;

-- Gelecekte ekleyeceğiniz tablo/sequence'ler için varsayılan veri yetkileri
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO codplus_backend;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO codplus_backend;

-- RLS aktif yeni tablolar için backend rolüne tam okuma/yazma politikası ekle
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['student_weaknesses', 'mentor_events', 'shop_transactions']
  LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS codplus_backend_all ON public.%I', t);
      EXECUTE format(
        'CREATE POLICY codplus_backend_all ON public.%I FOR ALL TO codplus_backend USING (true) WITH CHECK (true)',
        t
      );
    END IF;
  END LOOP;
END $$;

COMMIT;

-- Doğrulama çıktısı
SELECT rolname, rolcanlogin, rolsuper, rolcreatedb, rolcreaterole
FROM pg_roles
WHERE rolname = 'codplus_backend';
