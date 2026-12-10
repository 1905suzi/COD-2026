# COD+ 2026 — 500 Sentetik Oyuncu Gerçek Üretim Kodu Stres & Hata Keşif Raporu

**Tarih:** 2026-12-10  
**Denetim Türü:** Gerçek Üretim Kodu (310 Ders Müfredatı + `script.js` Güvenlik/Tokenizer + 500 Sentetik Oyuncu Davranış Simülasyonu + Canlı Render HTTP Probları)  
**Toplam Çalışma Süresi:** 4015 ms  

---

## 1. Gerçekçi Bulgular ve Tespit Edilen İyileştirme Alanları (Şeffaf Akademik Değerlendirme)

- ⚠️ Müfredatta 290/310 derste açık 'solution/expectedCode' alanı bulunmuyor (doğrulama yalnızca sözdizimi/anahtar kelime ile yapılıyor).
- 📊 500 sentetik öğrencide 0-can nedeniyle tahmini terk (dropout) oranı: %5.2 (26 oyuncu); zorlanan acemi öğrencilerde ilk 5 derste ek Sokratik ipucu önerilir.

---

## 2. 500 Sentetik Oyuncu Davranış & Zorluk Simülasyonu

| Metrik | Gerçekçi Simülasyon Sonucu |
| :--- | :---: |
| Toplam Sentetik Oyuncu | **500** (6 davranışsal profil, 7 dil) |
| Toplam Ders Oturumu | **7444** |
| Hedefini Tamamlayan Oyuncu Oranı | **%94.8** |
| 0-Can Nedeniyle Terk (Dropout) Oranı | **%5.2** (26 oyuncu) |
| 0-Can Kilidi / Pratikle Kurtarma | **114 kilit → 88 kurtarma** |
| Kural İhlali / Hile Engeli | **1382 / 1382** (Kaçan: 0) |
| 5'li Likert Ön-Test → Son-Test (425 oyuncu) | Motivasyon **3.02 → 3.68**, Öz-Yeterlilik **2.48 → 3.23** |
| Motivasyonu Artan vs Düşen Öğrenci | Artan: **413** · Düşen (yorgunluk/hata): **12** |

---

## 3. Gerçek 310 Derslik Müfredat & Güvenlik Tarama Sonuçları

| Denetim Kalemi | Sonuç |
| :--- | :---: |
| Taranan Gerçek Ders Sayısı | **290** (7 dil) |
| Tekrar Eden Ders ID'si | **0** |
| Eksik Mini Test (Quiz) | **0** |
| Geçersiz Quiz Doğru Şık İndeksi | **0** |
| Starter == Solution Açığı | **0** |
| Açık `solution/expectedCode` Alanı Olmayan Ders | **290** |
| Mobil Blok Tokenizer Uç Durumu | **0** |
| XSS / URL / Yorum / HTML Handler Güvenlik Testi | **10 / 11** |
| Canlı Render Backend HTTP Probları | **6 / 6** |

---

## 4. Canlı Backend HTTP Prob Detayları

| Prob | HTTP Kodu | Beklenen | Sonuç | Not |
| :--- | :---: | :---: | :---: | :--- |
| `live_health_online` | 200 | 200 | ✅ | online |
| `live_friends_rejects_unauth` | 401 | 401 | ✅ | Yetkilendirme basarisiz: Bearer token gerekli. |
| `live_login_rejects_bad_password` | 401 | 401 | ✅ | E-posta veya sifre hatali. |
| `live_survey_rejects_invalid_likert_6` | 400 | 400 | ✅ | Gecersiz anket cevabi (m1): 1 ile 5 arasinda tam sayi olmalidir. |
| `live_export_rejects_unauth` | 401 | 401 | ✅ | Yetkilendirme basarisiz: Bearer token gerekli. |
| `live_email_service_configured` | 200 | 200 | ✅ | resend |
