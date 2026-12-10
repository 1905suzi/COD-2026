# COD+ 2026 — 120 Sentetik Oyuncu Oyun Mantığı Test Raporu

**Tarih:** 2026-12-10  
**Test Kapsamı:** Oyunlaştırılmış Eğitim Platformu Oyun Mekaniği, Ekonomi Dengesi, Kural Güvenliği ve Ön-Test/Son-Test Akışı  
**Simüle Edilen Oyuncu Sayısı:** **120 Sentetik Üniversite Öğrencisi** (6 Hexad/davranışsal arketip × 20 oyuncu, 7 programlama dili)  
**Toplam Doğrulanan Oyun Kuralı (Invariant):** **5120 / 5120 (%100)**  
**Simülasyon Süresi:** 4 ms  

---

## 1. Yönetici Özeti (KPI Tablosu)

| Metrik | Sonuç | Hedef / Beklenen | Durum |
| :--- | :---: | :---: | :---: |
| Toplam Sentetik Oyuncu | **120** | ≥ 100 | ✅ Başarılı |
| Tüm Oyun Kurallarını Geçen Oyuncu | **120 / 120 (%100)** | %100 | ✅ Başarılı |
| Toplam Doğrulanan Oyun Mantığı Kuralı | **5120 / 5120** | %100 | ✅ Başarılı |
| Simüle Edilen Ders Tamamlama Oturumu | **1300** | 7 Dil (310 ders havuzu) | ✅ Başarılı |
| Kural İhlali / Hile Engelleme Oranı | **160 / 160 (%100)** | %100 | ✅ Başarılı |
| 3 Hata → -1 Can & 0 Can Kilidi Doğrulaması | **172 can kaybı, 40 kilit, 40 kurtarma** | Tutarlı | ✅ Başarılı |
| Silinen Arkadaşa Mesaj Engeli (403 Kuralı) | **40 / 40 (%100)** | %100 | ✅ Başarılı |
| 5'li Likert Ön-Test → Son-Test Ölçümü (100 oyuncu) | **2.86 → 3.54 (+%23.8)** | 1.00–5.00 aralığı | ✅ Başarılı |

---

## 2. Oyuncu Arketiplerine (Hexad) Göre Simülasyon Sonuçları

| Oyuncu Profili | Hexad Tipi | Oyuncu | Başarı | Ort. Ders | Ort. XP | Ort. Elmas | Engellenen Hile |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Acemi / Yüksek Hata Yapan Öğrenci | Oyuncu / Öğrenen | 20 | 20/20 | 10 | 500 | 220 | 0 |
| Hız Tutkunu / Başarı Odaklı (Achiever) | Başaran (Achiever) | 20 | 20/20 | 15 | 1500 | 210 | 0 |
| Kural İhlalci / Hile & Sınır Testçisi (Disruptor) | Bozucu (Disruptor) | 20 | 20/20 | 8 | 800 | 120 | 80 |
| Düzensiz Çalışan / Seri Dondurma Kullanıcısı | Özgür Ruh (Free Spirit) | 20 | 20/20 | 10 | 1000 | 120 | 0 |
| Sosyal & Proje Ekibi Oyuncusu (Socializer) | Sosyalleşen (Socializer) | 20 | 20/20 | 10 | 500 | 220 | 80 |
| Ön-Test → Eğitim → Son-Test Araştırma Grubu | Hayırsever / Araştırma Katılımcısı | 20 | 20/20 | 12 | 1200 | 140 | 0 |

---

## 3. Programlama Dillerine Göre Kapsam (310 Derslik Müfredat)

| Dil | Müfredat Ders Sayısı | Test Edilen Oyuncu | Başarılı Oyuncu | Toplam Tamamlanan Ders |
| :--- | :---: | :---: | :---: | :---: |
| `HTML` | 30 | 18 | 18/18 | 195 |
| `CSS` | 40 | 17 | 17/17 | 183 |
| `JS` | 30 | 17 | 17/17 | 185 |
| `PYTHON` | 40 | 17 | 17/17 | 185 |
| `SQL` | 50 | 17 | 17/17 | 187 |
| `CSHARP` | 50 | 17 | 17/17 | 180 |
| `CPP` | 50 | 17 | 17/17 | 185 |

---

## 4. Test Edilen Oyun Mekaniği & Güvenlik Kuralları

1. **Ders Kilidi & İlerleme Sırası:** Seviye 1'deki oyuncuların kilitli derslere (örn. Ders 15) doğrudan atlama girişimleri %100 engellendi.
2. **Kod & Mini Test Doğrulaması:** Yalnızca yorum satırı (`<!-- -->`, `#`, `--`, `//`) veya boş kod gönderen oyunculara ders tamamlama izni verilmedi; yanlış mini test şıkkında hata sayacı artırıldı.
3. **Can (Heart) & Kurtarma Ekonomisi:** Her 3 hatada `-1 ❤️` düşümü, `0 ❤️` seviyesinde ders kilitleme ve 3 soruluk pratikle `+1 ❤️` kurtarma mekaniği (maksimum 5 can sınırı korunarak) doğrulandı.
4. **XP, 2x Boost, Elmas & Lig Dengesi:** Normal derste `+50 XP / +10 💎`, Mini Projede `+30 💎`, 2x XP Boost aktifken `+100 XP` kazanımı ve negatif elmas harcamasının engellenmesi doğrulandı.
5. **Seri (Streak) & Seri Dondurma:** Seri Dondurma (40 💎) varken 1 gün devamsızlıkta serinin korunduğu, dondurma yokken serinin sıfırlandığı doğrulandı.
6. **Sosyal & Proje Ekibi Mantığı:** `GRP-...` ekip koduyla katılım, arkadaş ekleme, arkadaş silme sonrasında mesaj gönderiminin engellenmesi doğrulandı.
7. **Motivasyon & Öz-Yeterlilik Ölçeği (5'li Likert):** 1–5 aralığı dışındaki değerlerin reddedildiği, Ön-Test ve Son-Test puanlarının doğru hesaplandığı doğrulandı.

---

## 5. Tekrar Çalıştırma Komutu

```bash
node tests/run_synthetic_120_players.js
```
