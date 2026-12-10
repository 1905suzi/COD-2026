# COD+ 2026 — Yapay Zekâ Servisi (`COD+ Asistan` & `COD+ AI Mentör`)

Canlı HTTPS Servis: `https://cod2026-socratic-ai.onrender.com` (`GET /api/ai/health`)

## Özellikler (v4.2.0)
- **4 Ayrı Yapay Zekâ Modu (`POST /api/ai/chat`):**
  - `lesson_socratic` / `hint`: Kademeli Sokratik yönlendirme (`hint_tier`: 1, 2, 3+), 7 dil / 310 ders kapsamlı keskin teknik kök neden tespiti (`HAVING`, `IS NULL`, `async Task`, `delete` vb.), jailbreak sonrası derse döndürme ve `recommended_lessons`
  - `project_copilot`: Kalfa / Usta / Uzman & Serbest IDE için tam kod ve mimari desteği
  - `mentor_clone`: Öğrenilmiş danışman davranış profiliyle görev/kod inceleme mentörlüğü
  - `general_assistant` / `explain` / `debug`: Genel yazılım ve hata ayıklama asistanı
- **Satır Satır Kod Açıklama (`POST /api/ai/explain-code`):** Gerçek satır numaraları, `category`, `warnings`, yorum/görev notu koruması, ders içi Sokratik vs Serbest IDE iyileştirme ayrımı
- **Öğrenci Analizi (%) (`POST /api/ai/student-analysis`):** Toplamı kesin %100 olan Hamilton yöntemiyle hata dağılımı, tekrar edilecek dersler, güçlü yönler ve aksiyon planı (özel sohbetlere erişmez)
- **COD+ AI Mentör İş Akışları (`POST /api/ai/mentor` & `POST /api/ai/mentor/workflow`):** 7 günlük çalışma planı (`study_plan`) ve yapılandırılmış kod inceleme (`code_review`)
- **Danışman Davranış Öğrenme & Karar Destek:** `POST /api/ai/mentor-learn`, `POST /api/ai/mentor-decision-support`
- **Güvenlik & Dayanıklılık:** Tüm LLM çağrılarında 15 sn zaman aşımı + güvenli JSON fallback, CORS ve opsiyonel `Authorization: Bearer <JWT>` / `x-codplus-secret` doğrulaması

## Yerel Kurulum & Çalıştırma
```bash
cd ai_service
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
# .env içine GEMINI_API_KEY değerini yazın
uvicorn server_ai_template:app --host 0.0.0.0 --port 5000
```
