# COD+ 2026 — Supabase PostgreSQL, JWT & Render AI Köprüsü Backend API

Bu klasör (`backend/`), **COD+ 2026** platformunun **Supabase PostgreSQL (`pg`)**, **JWT (`jsonwebtoken`)**, **bcrypt**, **2 Aşamalı Proje/Görev Yönetimi**, **Ekonomi/Mağaza**, **Rate Limiting** ve **4 Modlu Render AI Köprüsü** sunucusudur.

---

## 1. Kurulum & Yerel Çalıştırma

### 1.1 Bağımlılıkları Yükleyin
```bash
cd backend
npm install
```

### 1.2 `.env` Dosyasını Oluşturun
`.env.example` dosyasını `.env` olarak kopyalayıp gizli anahtarlarınızı ekleyin:

```env
PORT=5000
SUPABASE_URL=https://cddlaxerhedcegtmoryn.supabase.co
SUPABASE_SECRET_KEY=<GIZLI_ANAHTARI_BURAYA_YAPISTIR>
DATABASE_URL=postgresql://postgres.cddlaxerhedcegtmoryn:<SIFRENIZ>@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres
DB_SSL=true
JWT_SECRET=guclu_rastgele_bir_jwt_anahtari
CORS_ORIGIN=https://1905suzi.github.io,http://localhost:5500,http://127.0.0.1:5500
RENDER_AI_URL=https://cod2026-socratic-ai.onrender.com
AI_SERVICE_KEY=
GEMINI_API_KEY=
```

*(`.env` ve `node_modules/` dosyaları `backend/.gitignore` ile GitHub'a gönderilmeyecek şekilde korunmaktadır.)*

### 1.3 Sunucuyu Başlatın
```bash
npm start
# veya geliştirme modu:
npm run dev
```

Sağlık kontrolü: `GET http://localhost:5000/api/health`

---

## 2. API Endpoint Listesi

### Sağlık & Güvenlik
| Metot | Endpoint | Yetki | Açıklama |
|---|---|---|---|
| `GET` | `/api/health` | Herkese açık | PostgreSQL Pool bağlantısı, şema durumu ve AI/Supabase durumu |

### Aşama 1 — Kimlik Doğrulama, Profil & Proje ile Kayıt
| Metot | Endpoint | Yetki | Açıklama |
|---|---|---|---|
| `POST` | `/api/auth/register` | Rate-limit | Bireysel öğrenci kaydı (`role: 'ogrenci'`, `education_level`) |
| `POST` | `/api/auth/register-with-project` *(ve `/api/auth/register-project`)* | Rate-limit | 3 modlu kayıt: `create` / `join-team` (`GRP-...`) / `join-mentor` (`MNT-...`, `project_members`'a eklemez) |
| `POST` | `/api/auth/login` | Rate-limit | `bcrypt` doğrulama + JWT access token |
| `GET` | `/api/auth/me` *(ve `/api/users/me`)* | JWT | Kullanıcı profili, dil ilerlemesi ve danışman bilgisi |
| `PUT` | `/api/users/profile` *(ve `/api/users/me`)* | JWT | Profil, `education_level`, `mentor_level`, `bio`, `department`, `known_languages`, `domain_area`, `avatar_url` güncelleme |

### Aşama 2 — Ders İlerlemesi, Ekonomi, Mağaza & Zayıflık Hafızası
| Metot | Endpoint | Yetki | Açıklama |
|---|---|---|---|
| `GET` | `/api/progress` | JWT | 7 dildeki (`html:30, css:40, javascript:50, python:40, csharp:50, sql:50, cpp:50` = 310 ders) açık seviye ve tamamlanan dersler |
| `POST` | `/api/lessons/complete` | JWT | Kilit doğrulama, seviye açma, XP (`50 × 2x`), Elmas (`+10` / Mini Proje `+30`) ve günlük seri güncelleme |
| `POST` | `/api/lessons/mistake` | JWT | `heart_mistake_count` (3 yanlışta `-1 ❤️`, `+30 dk`), `code_logs`, `user_topic_mastery` ve `student_weaknesses` UPSERT |
| `GET` | `/api/users/me/weaknesses` *(ve `/api/students/:userId/weaknesses`)* | JWT / AI Key | Konu bazlı hata sayıları, `%` dağılımı ve zayıf dersler |
| `GET` | `/api/economy` | JWT | Sunucu tarafı 30 dk can yenileme, elmas, seri, `2x XP` ve envanter |
| `POST` | `/api/hearts/practice-reward` | JWT | 3 pratik sorusu tamamlandığında `+1 ❤️` (max 5) |
| `POST` | `/api/streak/goal` | JWT | Seçmeli seri hedefi (`select` / `claim`: 7, 14, 30 gün) |
| `POST` | `/api/shop/purchase` | JWT | Atomik elmas bakiyesi kontrolü, `users` güncelleme ve `shop_transactions` logu |
| `POST` | `/api/shop/equip` | JWT | Sahip olunan `profile_frame` veya `assistant_theme` kuşanma |

### Aşama 3 — Proje, Görev, Çift Kod & Danışman Paneli
| Metot | Endpoint | Yetki | Açıklama |
|---|---|---|---|
| `GET` / `POST` / `PATCH` | `/api/projects` & `/api/projects/:id` | JWT | Proje listeleme, oluşturma (`GRP-...`, `MNT-...`) ve `repo_url` / `live_url` güncelleme |
| `POST` | `/api/projects/join-by-code` | JWT | `GRP-...` → `project_members` (`joined_via='group_code'`); `MNT-...` → `projects.advisor_id` (ekip üyesi yapmaz) |
| `GET` | `/api/github/proxy` | JWT | `GITHUB_TOKEN` ile güvenli GitHub `contents` / `commits` / `tree` proxy'si |
| `GET` | `/api/advisor/students/:studentId/preview` | JWT (`danisman`) | Gizlilik filtreli öğrenci ön izlemesi (`messages` ve `ai_chats` asla dönülmez) |
| `GET` | `/api/tasks` *(ve `/api/projects/:projectId/tasks`)* | JWT | Görev listesi |
| `POST` | `/api/projects/:id/tasks` *(ve `/api/tasks`)* | JWT | Görev atama (`todo` / `in_progress`) + `mentor_events` + asenkron Render AI bildirimi |
| `PUT` | `/api/tasks/:id/submit` *(ve `PATCH /api/tasks/:taskId/submit`)* | JWT | Geliştirici kod teslimi (`review`, `commit_url`, `preview_url`) |
| `PATCH` | `/api/tasks/:id` & `PUT /api/tasks/:id/review` | JWT | Genel güncelleme ve 2 aşamalı onay (`manager_approve`, `supervision_note`, `advisor_approve`, `revise`) |

### Aşama 4 & 5 — 4 Modlu AI Köprüsü, Sosyal, Lig & Düello
| Metot | Endpoint | Yetki | Açıklama |
|---|---|---|---|
| `POST` | `/api/ai/chat` | Rate-limit + Opsiyonel JWT | Supabase gerçek bağlamını (`level`, `student_weaknesses`, aktif projeler/görevler, `mentor_events`) ekleyip Render AI'a iletir; yanıtı `ai_chats` tablosuna kaydeder |
| `POST` | `/api/ai/mentor-learn` | Rate-limit + Opsiyonel JWT | `mentor_events` kaydı + Render AI servisine iletim |
| `POST` | `/api/ai/explain-code` | Rate-limit + Opsiyonel JWT | Satır satır kod analizi (Render AI köprüsü + yedek) |
| `POST` | `/api/ai/mentor` *(ve `/api/ai/mentor/workflow`, `/api/ai/study-plan`, `/api/ai/code-review`)* | JWT / Supabase Auth / Email + Rate-limit | n8n COD+ AI Mentör iş akışı (`study_plan`, `code_review`) + Gemini fallback |
| `GET` | `/api/mentors/:mentorId/events` | JWT / AI Key | Render AI (`COD+ Mentör`) için danışman davranış olayları |
| `GET` | `/api/leaderboard` | Opsiyonel JWT | `users` + `leagues` XP/lig/çerçeve sıralaması |
| `GET` / `POST` | `/api/friends` & `/api/friends/search` | JWT | Arkadaş listesi, kullanıcı arama & istek gönderme |
| `PATCH` / `DELETE` | `/api/friends/:id/accept`, `/reject`, `/:id` | JWT | Arkadaşlık isteğini kabul etme, reddetme veya silme |
| `GET` / `POST` | `/api/messages/:peerId` | JWT | 1v1 mesajlaşma |
| `POST` | `/api/duels/complete` | JWT | 1v1 düello tamamlama (`+15 💎` / `+5 💎`, `2x XP` destekli) |

---

## 3. Render / Railway Canlı Yayın Adımları
1. GitHub reposunu Render/Railway'e bağlayın ve **Root Directory** olarak `backend` klasörünü seçin.
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. **Environment Variables:** `PORT`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `DB_SSL=true`, `JWT_SECRET`, `CORS_ORIGIN`, `RENDER_AI_URL` değerlerini ekleyin.
