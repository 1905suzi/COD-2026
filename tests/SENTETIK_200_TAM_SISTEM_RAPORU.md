# COD+ 2026 — 200 Sentetik Öğrenci Tam Sistem Test & Denetim Raporu

**Test Tarihi:** 14.12.2026 15:17:44  
**Kapsam:** 200 Sentetik Öğrenci (6 Hexad Profili × 3 Seviye: Acemi/Orta/İleri) + 20 Danışman · 219 YÖK Üniversitesi · 7 Programlama Dili · 40 Proje · 60 Sosyal/Düello Çifti · 6 E-posta Akışı

---

## 1. Genel Sistem Doğrulama Özeti

| Metrik | Sonuç |
|---|---|
| Simüle Edilen Sentetik Öğrenci + Danışman | **200 öğrenci + 20 danışman** |
| Doğrulanan Sistem Kuralı (Invariant) | **1855 / 1855 (%100.00)** |
| Benzersiz `#kod` Etiketi (Aynı İsimli Kayıtlar Dahil) | **200/200** (180 aynı isimle kayıt, **0 çakışma**) |
| Kayıt Öncesi 6 Haneli E-posta OTP Engeli | **53 / 53** yanlış/tekrar kod engellendi |
| 219 YÖK Üniversitesi Doğrulaması (`mer` → Mersin) | **200/200** geçerli kayıt, **33/33** rastgele kurum engellendi |
| 7 Dil Ders Oturumları (Gerçekçi Hata & Terk) | **1821** oturum → **1424** geçti (**%78.2**), **397** başarısız, **17** terk (**%8.5**) |
| Akıllı Tekrar Modu (Varyantlı Quiz) | **183** tekrar oturumu |
| Can, Hata & Arena +1 ❤️ Kurtarma | **1056** hata → **299** can kaybı, **6** kez 0-can kilidi, **153** Arena oyunu → **144** kez `+1 ❤️` can kurtarma |
| Ekonomi & Mağaza Korumaları | **153** seri hedefi ödülü, **154** seri dondurma, **29** 2x XP, **29** yetersiz elmas engeli |
| Hile & Kural İhlali Engelleme | Kilitli ders atlama **29/29**, yorum-satırı hilesi **29/29**, geçersiz Likert **33** engellendi |

---

## 2. Proje, Danışman, Gizlilik & Tarihli Görev Yaşam Döngüsü (40 Proje)

| Denetlenen Kural | Sonuç |
|---|---|
| Oluşturulan Proje | **40** (**25** danışmanlı, **15** danışmansız) |
| `GRP-...` Ekip & `MNT-...` Danışman Katılımı | **80** ekip üyesi, **25** danışman |
| Davet Kodu Gizlilik Maskelemesi (Sadece Yönetici) | **145 / 145** (%100) |
| Açık Pozisyon İlanı Görünürlük İzolasyonu | **40 / 40** (%100) |
| Danışmanlı Projede Yönetici Görev Atama Engeli | **25 / 25** (%100 engellendi) |
| Danışmanın Öğrenci Adına Teslim Engeli | **25 / 25** (%100 engellendi) |
| Başka Projenin Danışmanı Onay Engeli | **25 / 25** (%100 engellendi) |
| Tarihli Görev Yaşam Döngüsü | **40** görev (**8** gecikme tespiti, **25** 2 aşamalı onay, **15** danışmansız direkt tamamlama) |
| GitHub & Canlı Link Kalıcılığı + İsim Onaylı Silme | **40/40** kalıcı link, **40/40** isim onayı doğrulandı |

---

## 3. Sosyal, Mesajlaşma, 1v1 Senkron Düello & E-posta Akışları

| Alan | Sonuç |
|---|---|
| `#kod` ile Tam Kullanıcı Arama | **60 / 60** (%100) |
| Arkadaşlık & Mesaj Gizliliği | **60** kabul, **60** kendi isteğini kabul engeli, **60** arkadaş dışı DM engeli, **60** DM |
| 1v1 Çevrimiçi Senkron Düello (`start_at_ms`) | **60** maç, **60** özel davet kapma engeli, **60** 3. kişi izleme engeli |
| Şifremi Unuttum (6 Haneli OTP) | **30** tek kullanımlık kod, **30** tekrar kullanım engeli |
| Tetiklenen E-posta Bildirimleri | Kayıt OTP: **200**, Hoş Geldin: **200**, Görev Atama: **40**, Görev Teslim: **40**, Şifre Sıfırlama: **30**, Hatırlatma: **17** |

---

## 4. TÜBİTAK 2209-A 5'li Likert Motivasyon & Öz-Yeterlilik Ölçeği (n = 183 Tamamlayan)

| Alt Boyut | Ön-Test Ort. (n=200) | Son-Test Ort. (n=183) | Değişim |
|---|---|---|---|
| Öğrenme Motivasyonu | **3.28** | **4.21** | +0.93 |
| Kodlama Öz-Yeterliliği | **2.56** | **3.6** | +1.04 |
| Dersi Anlama Düzeyi | **2.82** | **3.82** | +1.00 |
| **Genel Ortalama** | **2.89** | **3.88** | **+%34.3** |

---

## 5. Dil Bazlı Gerçek Müfredat & Başarı Dağılımı

| Dil | Müfredat Dersi | Quiz Havuzu | Oturum | Geçen | Başarısız |
|---|---|---|---|---|---|
| **HTML** | 30 | 75 | 260 | 199 | 61 |
| **SQL** | 50 | 50 | 268 | 209 | 59 |
| **PYTHON** | 40 | 58 | 253 | 187 | 66 |
| **CSHARP** | 50 | 50 | 263 | 211 | 52 |
| **CPP** | 50 | 50 | 258 | 198 | 60 |
| **CSS** | 40 | 117 | 263 | 204 | 59 |
| **JAVASCRIPT** | 50 | 50 | 256 | 216 | 40 |
