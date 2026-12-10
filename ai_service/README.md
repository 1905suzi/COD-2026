# COD+ 2026 — Yapay Zekâ Servisi (`COD+ Asistan` & `COD+ AI Mentör`)

Canlı HTTPS Servis: `https://cod2026-socratic-ai.onrender.com` (`GET /api/ai/health`)

## Özellikler (v5.0.0)
- **Canlı Backend Entegrasyonu:** `https://codplus-2026-api.onrender.com`
- **4 Ayrı Yapay Zekâ Modu (`POST /api/ai/chat`):**
  - `lesson_socratic` / `hint`: Kademeli Sokratik yönlendirme (`hint_tier`: 1, 2, 3+), 5'li Likert psikometrik dinamik ton (`motivationScore`, `selfEfficacyScore`, `comprehensionScore` < 3.0), ilk cümlede 7 dil / 310 ders kesin kök neden teşhisi (0 spoiler), jailbreak sonrası derse döndürme ve `recommended_lessons`
  - `project_copilot`: Kalfa / Usta / Uzman & Serbest IDE için tam kod ve mimari desteği
  - `mentor_clone`: Öğrenilmiş danışman davranış profiliyle görev/kod inceleme mentörlüğü
  - `general_assistant` / `explain` / `debug`: Genel yazılım ve hata ayıklama asistanı
- **5'li Likert Motivasyon & Öz-Yeterlilik Analizi (`POST /api/ai/analyze-motivation`):** Ön-test/son-test gelişim yorumu, önerilen tekrar dersleri, Arena modu ve danışman özeti
- **Akıllı Tekrar Modu Varyant Üretici (`POST /api/ai/generate-review-variant`):** Aynı kazanım için 0-spoiler yeni gerçek dünya senaryosu ve 4 şıklı yeni quiz sorusu
- **Alıştırma Arenası & 1v1 Düello Analizi (`POST /api/ai/analyze-practice`):** Yanlış konulara göre Tekrar Modu ders önerileri ve zamanlı/düello geri bildirimi
- **Proje & GitHub Sokratik Kod İnceleme (`POST /api/ai/review-project-code`):** 0-spoiler 3 maddelik güçlü yön + kök neden sorusu + sonraki adım sorusu
- **Sentetik Stres Değerlendirme (`python ai_service/run_synthetic_3500_eval.py --sample 56 --workers 3 --multiturn 7`)**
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
