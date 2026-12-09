# COD+ 2026 — Güvenli & Çökmez n8n Otomasyon Entegrasyonu

Bu klasör, **COD+ 2026** platformu için 4 adet üretim-hazır, gizli anahtar içermeyen **n8n** otomasyon akışını ve kurulum yönergelerini içerir.

- Sertifika üretimi veya resmi sertifika gönderimi **bulunmaz**.
- Tüm kullanıcıya görünen metin ve sistem yönergelerinde **COD+ Asistan** / **COD+ AI Mentör** adı kullanılır.

---

## 1. Güvenlik ve Mimari İlkeler

```mermaid
flowchart LR
    UI["Frontend (index.html + script.js)<br/>Sıfır n8n URL / Sıfır Secret"] -->|"POST /api/ai/mentor/workflow<br/>(Auth + Rate Limit)"| BE["backend/server.js<br/>18s Timeout + Graceful Fallback"]
    BE -->|"x-codplus-secret"| W4["n8n Akış 4<br/>04-codplus-ai-mentor.json"]
    BE -.->|"n8n kapalı/timeout ise"| GEM["Doğrudan Gemini 1.5 Flash<br/>(Graceful Fallback)"]
    SB["Supabase PostgreSQL"] -->|"DB Webhook INSERT users<br/>x-codplus-secret"| W1["n8n Akış 1<br/>01-welcome-email.json"]
    SB -->|"DB Webhook UPDATE tasks<br/>x-codplus-secret"| W2["n8n Akış 2<br/>02-task-notifications.json"]
    W3["n8n Akış 3 (Cron: Pazar 18:00)<br/>03-inactive-student-reminder.json"] -->|"REST (Service Role)"| SB
    W1 -->|"HTTPS API"| RS["Resend / Brevo API"]
    W2 -->|"HTTPS API"| RS
    W3 -->|"HTTPS API"| RS
```

1. **Sıfır Frontend Sızıntısı:** `script.js` ve `index.html` içinde hiçbir n8n Webhook URL'si veya gizli anahtar bulunmaz.
2. **Header Doğrulaması (`x-codplus-secret`):** Webhook ile tetiklenen tüm n8n akışları ilk adımda `x-codplus-secret` başlığını `$env.CODPLUS_N8N_SECRET` ile karşılaştırır; uyuşmazsa anında `401 Unauthorized` dönerek akışı sonlandırır.
3. **Auth + Rate Limiting:** Çok adımlı **COD+ AI Mentör** istekleri (`study_plan`, `code_review`) yalnızca `backend/server.js` üzerinden kimlik doğrulama (`requireMentorAuth`) ve kullanıcı başına dakikada en fazla 5 istek (`mentorRateLimiter`, aşılırsa `429 Too Many Requests`) kontrolüyle n8n'e iletilir.
4. **Çökmez Mimari (Graceful Fallback):** n8n kapalı olsa veya `N8N_TIMEOUT_MS` (varsayılan `18000` ms) içinde yanıt vermese bile:
   - Kayıt, dersler, IDE ve görev yönetimi **sıfır kesintiyle** çalışmaya devam eder.
   - `backend/server.js`, otomatik olarak doğrudan **Gemini 1.5 Flash** (veya yerel yapılandırılmış yedek moda) düşer.
5. **Sıfır Arayüz Gecikmesi:** E-posta ve bildirim akışları (Akış 1, 2, 3) tamamen arka planda asenkron çalışır. Normal hızlı **COD+ Asistan** sohbeti mevcut hızlı akışta kalır; çok adımlı **COD+ AI Mentör** yalnızca **"Kişiselleştirilmiş Çalışma Planı Oluştur"** ve **"Detaylı Kod İncelemesi"** butonlarında devreye girer.

---

## 2. Akış Listesi (`n8n/workflows/`)

| Dosya | Tetikleyici | Açıklama |
| :--- | :--- | :--- |
| `01-welcome-email.json` | Supabase `INSERT` (`public.users`) | `x-codplus-secret` doğrular, Resend API ile mobil uyumlu *"COD+'a Hoş Geldin! 🚀"* HTML e-postası gönderir. |
| `02-task-notifications.json` | Supabase `UPDATE` (`public.tasks`) | `old_record.status !== record.status` denetimi yapar; `review` → **Proje Yöneticisi'ne**, `manager_approved` / `done` → **Danışman'a** anlık bildirim gönderir. |
| `03-inactive-student-reminder.json` | Cron (`0 18 * * 0` · Pazar 18:00) | 7+ gündür pasif ve son 7 günde hatırlatma almamış öğrencilere kaldıkları dil/seviyeyi hatırlatır ve `last_reminder_sent_at` alanını günceller. |
| `04-codplus-ai-mentor.json` | Backend Webhook (`/codplus-ai-mentor`) | Supabase'den öğrenci zayıflıkları + müfredatı çekip Gemini 1.5 Flash ile yapılandırılmış JSON (`study_plan` veya `code_review`) üretir. |

---

## 3. Kurulum Adımları

### Adım 1 — Supabase Şema Hazırlığı
Supabase **SQL Editor** ekranında [`n8n/supabase_n8n_setup.sql`](./supabase_n8n_setup.sql) dosyasını çalıştırın. Bu betik `public.users.last_reminder_sent_at` kolonunu ve `public.tasks` kısıtlarını idempotent biçimde hazırlar.

### Adım 2 — Ortam Değişkenleri
1. **n8n Sunucusu** ortam değişkenlerine (`.env` veya Docker/Cloud Env) şu değişkenleri tanımlayın:
   - `CODPLUS_N8N_SECRET` *(en az 32 karakter rastgele gizli anahtar)*
   - `SUPABASE_URL` *(örn. `https://xxxx.supabase.co`)*
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY` *(veya Brevo kullanacaksanız ilgili HTTP düğümünü Brevo `https://api.brevo.com/v3/smtp/email` + `api-key` başlığına çevirin)*
   - `RESEND_FROM_EMAIL` *(örn. `COD+ Asistan <noreply@alanadiniz.com>`)*
   - `RESEND_REPLY_TO` *(örn. `destek@alanadiniz.com`)*
   - `GEMINI_API_KEY`
   - `CODPLUS_APP_URL`
   - `DISCORD_WEBHOOK_URL` *(opsiyonel)*
2. **Backend (`backend/.env`):** [`backend/.env.example`](../backend/.env.example) dosyasını `.env` olarak kopyalayıp aynı `CODPLUS_N8N_SECRET` ve `N8N_AI_MENTOR_WEBHOOK_URL` değerlerini girin.

### Adım 3 — n8n'e Tek Tıkla İçe Aktarma (Import)
1. n8n panelinde **Workflows → Import from File** menüsünü açın.
2. `n8n/workflows/` klasöründeki 4 `.json` dosyasını sırayla içe aktarın.
3. Her bir workflow'u **Active** konumuna getirin ve Production Webhook URL'lerini kopyalayın.

### Adım 4 — Supabase Database Webhooks Kurulumu
Supabase Paneli → **Database → Webhooks → Create a new hook**:
1. **Hoş Geldin E-postası:**
   - Table: `public.users` · Event: `INSERT`
   - URL: `https://<N8N_DOMAIN>/webhook/codplus-welcome-email`
   - HTTP Header: `x-codplus-secret: <CODPLUS_N8N_SECRET>`
2. **Anlık Görev Bildirimleri:**
   - Table: `public.tasks` · Event: `UPDATE`
   - URL: `https://<N8N_DOMAIN>/webhook/codplus-task-notifications`
   - HTTP Header: `x-codplus-secret: <CODPLUS_N8N_SECRET>`

### Adım 5 — E-posta Teslim Edilebilirliği (Spam Koruması)
- Gönderici alan adınızı (örn. `alanadiniz.com`) **Resend** veya **Brevo** panelinde doğrulayın.
- DNS kayıtlarınıza **SPF**, **DKIM** ve **DMARC** (`p=quarantine` veya `p=none` başlangıç) kayıtlarını ekleyin.
- `from` adresi ile `reply_to` adresinin doğrulanmış alan adınızla tutarlı olduğundan emin olun.
