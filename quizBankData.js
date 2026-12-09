const quizBank = {
  "html": [
    {
      "id": 16,
      "topic": "iskelet",
      "question": "Bir HTML sayfasında tarayıcıya \"Bu HTML5 belgesidir\" diye bildiren etiket hangisidir?",
      "options": [
        "<!DOCTYPE html>",
        "<html lang=\"tr\">",
        "<meta charset=\"UTF-8\">",
        "<head>"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 17,
      "topic": "iskelet",
      "question": "Kullanıcıya görünen tüm içerik (yazı, resim, buton) hangi etiketin içine yazılır?",
      "options": [
        "<head>",
        "<body>",
        "<meta>",
        "<html>"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 18,
      "topic": "iskelet",
      "question": "Aşağıdakilerden hangisi geçerli bir HTML5 iskelet sıralamasıdır?",
      "options": [
        "body > html > head",
        "html > body > head",
        "DOCTYPE > html > head > body",
        "head > body > html"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 19,
      "topic": "meta_seo",
      "question": "Türkçe karakterlerin (ş, ğ, ç) bozulmaması için hangi meta etiketi kullanılır?",
      "options": [
        "<meta lang=\"tr\">",
        "<meta encoding=\"tr\">",
        "<meta type=\"turkish\">",
        "<meta charset=\"UTF-8\">"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 20,
      "topic": "meta_seo",
      "question": "Sitenin mobil cihazlarda düzgün görünmesi için hangi meta etiketi zorunludur?",
      "options": [
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">",
        "<meta name=\"screen\">",
        "<meta name=\"mobile\">",
        "<meta type=\"responsive\">"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 21,
      "topic": "meta_seo",
      "question": "Arama motorlarının (Google) sayfayı tanıması için özet açıklama hangi etikette yazılır?",
      "options": [
        "<title>",
        "<meta name=\"description\">",
        "<meta name=\"keywords\">",
        "<header>"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 22,
      "topic": "basliklar",
      "question": "SEO açısından bir sayfada kaç adet H1 etiketi olmalıdır?",
      "options": [
        "İstediğimiz kadar",
        "En az 3",
        "Sadece 1",
        "Hiç olmamalı"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 23,
      "topic": "basliklar",
      "question": "Aşağıdaki başlık etiketlerinden hangisi en küçük boyuttadır?",
      "options": [
        "<h1>",
        "<h3>",
        "<h4>",
        "<h6>"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 24,
      "topic": "basliklar",
      "question": "h1-h6 etiketleri arasında doğru hiyerarşi nasıl olmalıdır?",
      "options": [
        "h1 en büyük h6 en küçük olup büyükten küçüğe sıra izlenmelidir",
        "Rastgele kullanılabilir sıra önemli değildir",
        "h6 en büyük h1 en küçüktür",
        "Hepsi aynı boyuttadır sadece numaraları farklıdır"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 25,
      "topic": "paragraf_satir",
      "question": "Yeni bir paragraf açmadan sadece alt satıra geçmek için hangi etiket kullanılır?",
      "options": [
        "<p>",
        "<br>",
        "<hr>",
        "<nl>"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 26,
      "topic": "paragraf_satir",
      "question": "<hr> etiketi ne işe yarar?",
      "options": [
        "Yeni paragraf açar",
        "Kalın metin yazar",
        "Yatay çizgi ekler bölümleri birbirinden ayırır",
        "Sayfa başlığı ekler"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 27,
      "topic": "paragraf_satir",
      "question": "Kod bloğu veya şiir gibi boşlukları ve satır sonlarını aynen koruyan etiket hangisidir?",
      "options": [
        "<code>",
        "<blockquote>",
        "<p>",
        "<pre>"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 28,
      "topic": "metin_vurgulari",
      "question": "Metni kalın yazmak için anlamsal (semantik) olarak doğru etiket hangisidir?",
      "options": [
        "<strong>",
        "<bold>",
        "<b>",
        "<thick>"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 29,
      "topic": "metin_vurgulari",
      "question": "<mark> etiketi metnin görünümünü nasıl değiştirir?",
      "options": [
        "Üstünü çizer",
        "Sarı arka plan ile vurgular",
        "Kalın yapar",
        "Gizler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 30,
      "topic": "metin_vurgulari",
      "question": "Üstü çizili metin oluşturmak (indirim öncesi fiyat gibi) için hangi etiket kullanılır?",
      "options": [
        "<strike>",
        "<cross>",
        "<del>",
        "<s>"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 31,
      "topic": "linkler",
      "question": "Aynı sayfa içindeki bir bölüme atlamak için href değeri nasıl yazılır?",
      "options": [
        "href=\"bolum1\"",
        "href=\"@bolum1\"",
        "href=\".bolum1\"",
        "href=\"#bolum1\""
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 32,
      "topic": "linkler",
      "question": "Göreceli (relative) link ile mutlak (absolute) link arasındaki temel fark nedir?",
      "options": [
        "Göreceli link mevcut site içinde çalışır mutlak link tam URL içerir",
        "Hiçbir fark yoktur",
        "Mutlak link daha hızlı çalışır",
        "Göreceli linkler sadece CSS dosyaları için kullanılır"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 33,
      "topic": "linkler",
      "question": "<a> etiketinin href niteliği boş bırakılırsa ne olur?",
      "options": [
        "Hata verir",
        "Sayfanın en üstüne gider",
        "Sayfa yenilenir",
        "Hiçbir şey olmaz link çalışmaz"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 34,
      "topic": "sekme_yonetimi",
      "question": "Linki yeni sekmede açarken güvenlik açığını kapatmak için ne eklenir?",
      "options": [
        "rel=\"safe\"",
        "target=\"_safe\"",
        "rel=\"noopener noreferrer\"",
        "secure=\"true\""
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 35,
      "topic": "sekme_yonetimi",
      "question": "Bir dosyanın tarayıcıda açılmak yerine indirilmesini sağlayan nitelik hangisidir?",
      "options": [
        "save",
        "get",
        "export",
        "download"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 36,
      "topic": "sekme_yonetimi",
      "question": "target=\"_self\" ne anlama gelir?",
      "options": [
        "Linki aynı sekmede açar (varsayılan davranış)",
        "Linki yeni pencerede açar",
        "Linki yeni sekmede açar",
        "Linki gizler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 37,
      "topic": "listeler",
      "question": "Sıralı (numaralı) liste oluşturmak için hangi etiket kullanılır?",
      "options": [
        "<ul>",
        "<ol>",
        "<li>",
        "<dl>"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 38,
      "topic": "listeler",
      "question": "Tanım listeleri için kullanılan etiket grubu hangisidir?",
      "options": [
        "<list> ve <item>",
        "<ul> ve <li>",
        "<dl> ve <dt> ve <dd>",
        "<ol> ve <li>"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 39,
      "topic": "listeler",
      "question": "İç içe geçmiş (nested) liste nasıl oluşturulur?",
      "options": [
        "İki ul etiketini yan yana koyarak",
        "Mümkün değildir",
        "nested=\"true\" niteliği kullanarak",
        "Bir li etiketinin içine yeni bir ul etiketi açarak"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 40,
      "topic": "gorseller",
      "question": "Görme engelli kullanıcılar ve Google için resim açıklaması hangi nitelikte yazılır?",
      "options": [
        "alt",
        "src",
        "title",
        "desc"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 41,
      "topic": "gorseller",
      "question": "loading=\"lazy\" niteliği ne işe yarar?",
      "options": [
        "Sayfayı yavaşlatır",
        "Resmi ekrana gelene kadar yüklemez sayfa performansını artırır",
        "Resmi gizler",
        "Resmi animasyonlu yükler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 42,
      "topic": "gorseller",
      "question": "img etiketi neden kapanış etiketi (<img/>) gerektirmez?",
      "options": [
        "Hata olduğu için",
        "Çünkü CSS ile kapatılır",
        "Çünkü boş etiket (void element) kategorisindedir içerik taşımaz",
        "Standartta öyle yazılmamıştır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 43,
      "topic": "responsive_gorsel",
      "question": "<picture> etiketinin <img> etiketinden temel farkı nedir?",
      "options": [
        "Sadece PNG destekler",
        "CSS animasyonu destekler",
        "Daha hızlı yüklenir",
        "Ekran boyutuna veya çözünürlüğe göre farklı görsel dosyaları sunabilir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 44,
      "topic": "responsive_gorsel",
      "question": "<source> etiketi içindeki media niteliği ne işe yarar?",
      "options": [
        "Hangi ekran boyutunda o görselin gösterileceğini belirtir",
        "Ses dosyası bağlar",
        "Video formatını tanımlar",
        "Görsel boyutunu küçültür"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 45,
      "topic": "responsive_gorsel",
      "question": "Tarayıcı picture içindeki hiçbir source koşulunu sağlamazsa ne gösterir?",
      "options": [
        "Boş alan gösterir",
        "En sondaki img etiketini yedek olarak gösterir",
        "Hata verir",
        "Sayfayı çökertir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 46,
      "topic": "tablolar_temel",
      "question": "Tabloda başlık hücresi oluşturmak için td yerine hangi etiket kullanılır?",
      "options": [
        "<title>",
        "<header>",
        "<th>",
        "<caption>"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 47,
      "topic": "tablolar_temel",
      "question": "Tablo satırı oluşturmak için hangi etiket kullanılır?",
      "options": [
        "<td>",
        "<row>",
        "<line>",
        "<tr>"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 48,
      "topic": "tablolar_temel",
      "question": "Bir tabloda tüm satırları sarmak için en dıştaki etiket hangisidir?",
      "options": [
        "<table>",
        "<tr>",
        "<td>",
        "<tbody>"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 49,
      "topic": "tablolar_semantik",
      "question": "Tablonun altbilgi satırını (Toplam, Genel Toplam gibi) hangi etiket içine yazarız?",
      "options": [
        "<footer>",
        "<tfoot>",
        "<thead>",
        "<bottom>"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 50,
      "topic": "tablolar_semantik",
      "question": "Tabloya başlık açıklaması eklemek için hangi etiket kullanılır?",
      "options": [
        "<title>",
        "<summary>",
        "<caption>",
        "<label>"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 51,
      "topic": "tablolar_semantik",
      "question": "Neden thead ve tbody ayrımı yapılır?",
      "options": [
        "Sadece görsel amaçlıdır zorunlu değildir",
        "Performans için zorunludur",
        "Tarayıcılar aksi halde tabloyu okuyamaz",
        "Ekran okuyucular ve CSS stillendirmesi için anlamsal yapı sağlar"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 52,
      "topic": "tablolar_colspan",
      "question": "colspan=\"3\" niteliği ne anlama gelir?",
      "options": [
        "Hücre 3 sütunu kaplar",
        "Hücre 3 satırı kaplar",
        "Hücre 3 piksel genişliğinde olur",
        "3 yeni hücre ekler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 53,
      "topic": "tablolar_colspan",
      "question": "colspan kullandığımızda aynı satırdaki diğer hücreler ne olur?",
      "options": [
        "Silinir",
        "Birleştirilen sütun sayısı kadar hücre azaltılır",
        "Otomatik genişler",
        "Taşar"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 54,
      "topic": "tablolar_colspan",
      "question": "Tablonun başlığını tüm sütunlara yaymak için doğru kullanım hangisidir?",
      "options": [
        "<th rowspan=\"tum\">",
        "<th width=\"100%\">",
        "<th colspan=\"sutun_sayisi\">",
        "<th span=\"all\">"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 55,
      "topic": "tablolar_rowspan",
      "question": "rowspan=\"2\" niteliği ne anlama gelir?",
      "options": [
        "Hücre 2 sütunu kaplar",
        "Hücre 2 kez tekrar edilir",
        "2 yeni satır ekler",
        "Hücre 2 satırı kaplar"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 56,
      "topic": "tablolar_rowspan",
      "question": "rowspan kullanan hücrenin alt satırından ne kadar hücre çıkarılmalıdır?",
      "options": [
        "rowspan değerinden 1 eksik kadar hücre çıkarılır",
        "Hiçbir şey çıkarılmaz",
        "Tüm hücreler çıkarılır",
        "İki kat hücre eklenir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 57,
      "topic": "tablolar_rowspan",
      "question": "colspan ve rowspan aynı anda kullanılabilir mi?",
      "options": [
        "Hayır ikisi birden kullanılamaz",
        "Evet aynı hücrede hem sütun hem satır birleştirilebilir",
        "Sadece th etiketinde kullanılabilir",
        "Sadece thead içinde kullanılabilir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 58,
      "topic": "formlar_temel",
      "question": "label for=\"email\" ile input id=\"email\" eşleştirmesinin amacı nedir?",
      "options": [
        "Sadece CSS için gereklidir",
        "Form gönderimini sağlar",
        "Kullanıcı etikete tıkladığında ilgili input otomatik odaklanır (erişilebilirlik)",
        "Zorunludur yoksa form çalışmaz"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 59,
      "topic": "formlar_temel",
      "question": "GET ve POST metodları arasındaki temel fark nedir?",
      "options": [
        "GET daha güvenlidir",
        "POST daha hızlıdır",
        "Aralarında hiçbir fark yoktur",
        "GET veriyi URL üzerinden gönderir POST gizli gönderir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 60,
      "topic": "formlar_temel",
      "question": "Form içindeki name niteliği neden önemlidir?",
      "options": [
        "Sunucuya gönderilen verinin anahtarı (key) olarak kullanılır",
        "Görsel etiket olarak gösterilir",
        "CSS sınıfı olarak çalışır",
        "Zorunlu alan belirtir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 61,
      "topic": "formlar_input",
      "question": "Şifre alanının girdiyi gizlemesi için hangi type değeri kullanılır?",
      "options": [
        "type=\"hidden\"",
        "type=\"password\"",
        "type=\"secret\"",
        "type=\"private\""
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 62,
      "topic": "formlar_input",
      "question": "placeholder niteliği ne işe yarar?",
      "options": [
        "Varsayılan değer olarak forma gönderilir",
        "Label yerine kullanılır",
        "Alan boşken kullanıcıya ipucu gösteren açık renkli metin",
        "Alanı salt okunur yapar"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 63,
      "topic": "formlar_input",
      "question": "type=\"email\" kullanmanın type=\"text\" e göre avantajı nedir?",
      "options": [
        "Daha hızlı çalışır",
        "Sadece harf kabul eder",
        "Güvenli bağlantı kurar",
        "Tarayıcı @ işareti olup olmadığını otomatik doğrular"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 64,
      "topic": "formlar_secim",
      "question": "Kullanıcının birden fazla seçenek işaretleyebilmesi için hangi input türü kullanılır?",
      "options": [
        "checkbox",
        "select",
        "radio",
        "option"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 65,
      "topic": "formlar_secim",
      "question": "Radio butonların bir grup oluşturması ve tek seçim yapılabilmesi için ne aynı olmalıdır?",
      "options": [
        "id değerleri",
        "name değerleri",
        "value değerleri",
        "type değerleri"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 66,
      "topic": "formlar_secim",
      "question": "select içinde seçenekleri kategorilere ayırmak için hangi etiket kullanılır?",
      "options": [
        "<category>",
        "<group>",
        "<optgroup>",
        "<section>"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 67,
      "topic": "formlar_buton",
      "question": "textarea ile input type=\"text\" arasındaki temel fark nedir?",
      "options": [
        "textarea sadece sayı kabul eder",
        "Hiçbir fark yoktur",
        "input daha büyük veri tutar",
        "textarea çok satırlı metin girişine izin verir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 68,
      "topic": "formlar_buton",
      "question": "<button type=\"reset\"> ne yapar?",
      "options": [
        "Tüm form alanlarını başlangıç değerlerine döndürür",
        "Sayfayı yeniler",
        "Formu sunucuya gönderir",
        "Formu siler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 69,
      "topic": "formlar_buton",
      "question": "fieldset ve legend etiketleri ne için kullanılır?",
      "options": [
        "Tablo oluşturmak için",
        "Form alanlarını anlamsal gruplar halinde çerçeve içine almak için",
        "Resim eklemek için",
        "Stil vermek için"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 70,
      "topic": "formlar_html5",
      "question": "Kullanıcının takvimden tarih seçmesi için hangi input türü kullanılır?",
      "options": [
        "type=\"calendar\"",
        "type=\"picker\"",
        "type=\"date\"",
        "type=\"datetime\""
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 71,
      "topic": "formlar_html5",
      "question": "type=\"range\" ile ne oluşturulur?",
      "options": [
        "Renk paleti",
        "Sayı yazma alanı",
        "Tarih aralığı",
        "Sürüklenebilir kaydırma çubuğu (slider)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 72,
      "topic": "formlar_html5",
      "question": "Kullanıcının birden fazla dosya seçebilmesi için file input nasıl düzenlenir?",
      "options": [
        "multiple niteliği eklenir",
        "type=\"files\" yazılır",
        "count=\"multiple\" eklenir",
        "max=\"10\" eklenir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 73,
      "topic": "formlar_validation",
      "question": "Alanın boş geçilememesi için hangi nitelik kullanılır?",
      "options": [
        "validate",
        "required",
        "mandatory",
        "notblank"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 74,
      "topic": "formlar_validation",
      "question": "Bir şifre alanında en az 8 karakter zorunluluğu nasıl sağlanır?",
      "options": [
        "min=\"8\"",
        "length=\"8\"",
        "minlength=\"8\"",
        "size=\"8\""
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 75,
      "topic": "formlar_validation",
      "question": "pattern niteliği hangi amaçla kullanılır?",
      "options": [
        "CSS pattern uygulamak için",
        "Placeholder şekli vermek için",
        "Alan şablonu oluşturmak için",
        "Regex ile girdi formatını doğrulamak için"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 76,
      "topic": "semantik_layout",
      "question": "Sayfa navigasyonunu (menüyü) sarmak için hangi semantik etiket kullanılır?",
      "options": [
        "<nav>",
        "<navigation>",
        "<menu>",
        "<links>"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 77,
      "topic": "semantik_layout",
      "question": "aside etiketi ne tür içerik için kullanılır?",
      "options": [
        "Sayfanın ana içeriği",
        "Ana içerikle ilişkili ama bağımsız yan içerik (reklam, biyografi)",
        "Altbilgi alanı",
        "Navigasyon menüsü"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 78,
      "topic": "semantik_layout",
      "question": "Her şey için div kullanmak yerine semantik etiket kullanmanın avantajı nedir?",
      "options": [
        "Sayfa daha hızlı yüklenir",
        "CSS yazmak kolaylaşır",
        "SEO sıralamalarını iyileştirir ekran okuyucular için erişilebilirlik sağlar",
        "JavaScript kod azalır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 79,
      "topic": "medya_audio_video",
      "question": "Tarayıcının videoyu otomatik oynaması için autoplay yanına hangi nitelik zorunludur?",
      "options": [
        "silent",
        "noaudio",
        "quiet",
        "muted"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 80,
      "topic": "medya_audio_video",
      "question": "video etiketinde controls niteliği ne sağlar?",
      "options": [
        "Oynat/Duraklat ses gibi kullanıcı kontrol butonlarını gösterir",
        "Videonun kalitesini artırır",
        "Videonun otomatik oynamasını sağlar",
        "Altyazı ekler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 81,
      "topic": "medya_audio_video",
      "question": "Tarayıcı video formatını desteklemediğinde ne gösterilir?",
      "options": [
        "Hata sayfası açılır",
        "source etiketleri arasındaki yedek metin veya alternatif source gösterilir",
        "Sayfa çöker",
        "Boş alan kalır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 82,
      "topic": "iframe_guvenlik",
      "question": "iframe içindeki sandbox niteliği ne işe yarar?",
      "options": [
        "iframe yi hızlandırır",
        "iframe yi gizler",
        "Gömülen içeriğin yapabileceği işlemleri kısıtlayarak güvenliği artırır",
        "Tam ekran yapar"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 83,
      "topic": "iframe_guvenlik",
      "question": "YouTube videosu sayfaya nasıl gömülür?",
      "options": [
        "video etiketiyle",
        "img etiketiyle",
        "script etiketiyle",
        "iframe ve YouTube embed linki ile"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 84,
      "topic": "iframe_guvenlik",
      "question": "iframe ile gömülen harici sayfanın boyutu nasıl ayarlanır?",
      "options": [
        "width ve height nitelikleri veya CSS ile",
        "Ayarlanamaz",
        "Sadece CSS ile",
        "Sadece JavaScript ile"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 85,
      "topic": "details_dialog",
      "question": "Sıfır JavaScript ile açılıp kapanan akordiyon için hangi etiket çifti kullanılır?",
      "options": [
        "accordion ve item",
        "details ve summary",
        "collapse ve expand",
        "toggle ve content"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 86,
      "topic": "details_dialog",
      "question": "<dialog open> yazıldığında ne olur?",
      "options": [
        "Dialog gizlenir",
        "Dialog animasyonla açılır",
        "Dialog sayfada görünür olarak açılır",
        "Hata verir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 87,
      "topic": "details_dialog",
      "question": "details etiketinin varsayılan durumu nedir?",
      "options": [
        "Açık",
        "Tarayıcıya göre değişir",
        "Yarı açık",
        "Kapalı (open niteliği eklenmediği sürece içerik gizlidir)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 88,
      "topic": "opengraph_seo",
      "question": "WhatsApp veya Twitter da link paylaşıldığında görünen önizleme görseli hangi meta etiketiyle belirlenir?",
      "options": [
        "<meta property=\"og:image\">",
        "<meta name=\"image\">",
        "<meta name=\"thumbnail\">",
        "<link rel=\"preview\">"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 89,
      "topic": "opengraph_seo",
      "question": "og:title meta etiketi ne işe yarar?",
      "options": [
        "Tarayıcı sekmesindeki başlığı belirler",
        "Sosyal medyada paylaşıldığında önizleme kartındaki başlığı belirler",
        "Google arama başlığını belirler",
        "Sayfa içindeki H1 i değiştirir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 90,
      "topic": "opengraph_seo",
      "question": "Open Graph meta etiketleri hangi HTML bölümüne yazılır?",
      "options": [
        "<body> içine",
        "<footer> içine",
        "<head> içine",
        "<header> içine"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    }
  ],
  "css": [
    {
      "id": 91,
      "topic": "css_giris",
      "question": "CSS yazmanın 3 yolundan hangisi en yüksek önceliğe (specificity) sahiptir?",
      "options": [
        "Harici .css dosyası",
        "style etiketi (internal)",
        "Hepsi eşit önceliktedir",
        "Inline style niteliği"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 92,
      "topic": "css_giris",
      "question": "Harici CSS dosyasını HTML belgesine bağlamak için hangi etiket kullanılır?",
      "options": [
        "<link rel=\"stylesheet\" href=\"style.css\">",
        "<css href=\"style.css\">",
        "<style src=\"style.css\">",
        "<script src=\"style.css\">"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 93,
      "topic": "css_giris",
      "question": "Aynı elemana hem harici class hem de inline style tanımlandığında hangisi geçerli olur?",
      "options": [
        "Class stili kazanır",
        "Inline style kazanır",
        "En son yüklenen kazanır",
        "Tarayıcı varsayılanı kazanır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 94,
      "topic": "seciciler_temel",
      "question": ".kutu ve #kutu seçicilerinden hangisinin özgüllüğü (specificity) daha yüksektir?",
      "options": [
        ".kutu (class)",
        "İkisi de eşittir",
        "#kutu (id)",
        "Element türüne göre değişir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 95,
      "topic": "seciciler_temel",
      "question": "Sayfadaki tüm p etiketlerini seçmek için doğru CSS seçici hangisidir?",
      "options": [
        "#p",
        ".p",
        "*p",
        "p"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 96,
      "topic": "seciciler_temel",
      "question": "* (evrensel seçici) ne işe yarar?",
      "options": [
        "Sayfadaki istisnasız tüm HTML elemanlarını seçer",
        "Yalnızca body etiketini seçer",
        "Sadece görünür metinleri seçer",
        "Yalnızca div elemanlarını seçer"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 97,
      "topic": "seciciler_kombinator",
      "question": "div > p seçicisi hangi elemanları hedefler?",
      "options": [
        "div içindeki tüm p elemanlarını (torunlar dahil)",
        "Sadece div in doğrudan çocuğu (direct child) olan p elemanlarını",
        "div den sonra gelen tüm p kardeşlerini",
        "div ve p etiketlerinin hepsini"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 98,
      "topic": "seciciler_kombinator",
      "question": "h2 + p seçicisi neyi ifade eder?",
      "options": [
        "h2 içindeki tüm p etiketlerini",
        "h2 den sonra gelen tüm kardeş p etiketlerini",
        "h2 den hemen sonra gelen ilk kardeş p etiketini",
        "h2 ve p etiketlerinin birleşimini"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 99,
      "topic": "seciciler_kombinator",
      "question": "div ~ p seçicisi ile div + p seçicisi arasındaki temel fark nedir?",
      "options": [
        "~ sadece çocukları seçer",
        "~ hemen sonrakini, + ise tüm kardeşleri seçer",
        "Aralarında hiçbir fark yoktur",
        "+ hemen sonraki tek kardeşi seçer, ~ ise sonraki tüm kardeş p elemanlarını seçer"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 100,
      "topic": "renkler",
      "question": "rgba(0, 0, 0, 0.5) renk tanımında son değer (0.5) neyi ifade eder?",
      "options": [
        "Opaklık / Alfa şeffaflık oranı",
        "Parlaklık derecesi",
        "Doygunluk oranı",
        "Mavi renk tonu"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 101,
      "topic": "renkler",
      "question": "HSL renk formatında \"S\" harfi neyi temsil eder?",
      "options": [
        "Shade (Gölge)",
        "Saturation (Doygunluk)",
        "Shadow (Yansıma)",
        "Spectrum (Işık)"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 102,
      "topic": "renkler",
      "question": "#FF0000 HEX renk kodu hangi rengi verir?",
      "options": [
        "Tam Mavi",
        "Tam Yeşil",
        "Tam Kırmızı",
        "Tam Siyah"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 103,
      "topic": "arkaplan",
      "question": "background-size: cover özelliğinin davranışı nedir?",
      "options": [
        "Resmi hiç kırpmadan orijinal boyutunda tutar",
        "Resmi sadece yatayda uzatır",
        "Resmi sayfaya 4 kez tekrar eder",
        "Resmi kutuyu tamamen kaplayacak şekilde orantılı büyütür ve gerekirse taşan kısmı kırpar"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 104,
      "topic": "arkaplan",
      "question": "Sayfa kaydırıldığında arka plan görselinin sabit kalması için hangi özellik kullanılır?",
      "options": [
        "background-attachment: fixed",
        "background-position: fixed",
        "background-repeat: no-repeat",
        "background-scroll: none"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 105,
      "topic": "arkaplan",
      "question": "background-repeat: no-repeat ne işe yarar?",
      "options": [
        "Resmin şeffaflığını kaldırır",
        "Arka plan resminin döşenerek tekrarlanmasını engeller",
        "Resmi ekranın tam ortasına alır",
        "Arka planı siyah yapar"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 106,
      "topic": "gradyan",
      "question": "Soldan sağa doğru iki renkli yumuşak geçiş yapmak için hangisi kullanılır?",
      "options": [
        "linear-gradient(bottom, red, blue)",
        "radial-gradient(right, red, blue)",
        "linear-gradient(to right, red, blue)",
        "color-gradient(to right, red, blue)"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 107,
      "topic": "gradyan",
      "question": "Merkezden dışa doğru dairesel renk geçişi sağlayan fonksiyon hangisidir?",
      "options": [
        "linear-gradient()",
        "conic-gradient()",
        "circle-gradient()",
        "radial-gradient()"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 108,
      "topic": "gradyan",
      "question": "Bir metnin içini gradient boyamak için background-clip değeri ne olmalıdır?",
      "options": [
        "background-clip: text",
        "background-clip: border-box",
        "background-clip: padding-box",
        "background-clip: content-box"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 109,
      "topic": "tipografi",
      "question": "1rem ölçü birimi neyi referans alır?",
      "options": [
        "En yakın üst elemanın font boyutunu",
        "Kök elemanın (html) font boyutunu",
        "Tarayıcının pencere genişliğini",
        "Ekranın piksel yoğunluğunu"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 110,
      "topic": "tipografi",
      "question": "Satırlar arası mesafeyi belirlemek için hangi CSS özelliği kullanılır?",
      "options": [
        "letter-spacing",
        "word-spacing",
        "line-height",
        "text-indent"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 111,
      "topic": "tipografi",
      "question": "Google Fonts üzerinden font bağlarken HTML de nereye link eklenir?",
      "options": [
        "<body> en sonuna",
        "CSS dosyasının en altına",
        "<footer> içine",
        "<head> etiketlerinin arasına"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 112,
      "topic": "metin_efektleri",
      "question": "Tüm metni otomatik olarak BÜYÜK HARFE çevirmek için hangisi kullanılır?",
      "options": [
        "text-transform: uppercase",
        "font-case: upper",
        "text-decoration: uppercase",
        "text-align: uppercase"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 113,
      "topic": "metin_efektleri",
      "question": "Linklerin (<a>) altındaki varsayılan alt çizgiyi kaldırmak için ne yazılır?",
      "options": [
        "text-underline: false;",
        "text-decoration: none;",
        "border: none;",
        "font-style: normal;"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 114,
      "topic": "metin_efektleri",
      "question": "Metne gölge efekti vermek için hangi özellik kullanılır?",
      "options": [
        "box-shadow",
        "filter: shadow",
        "text-shadow",
        "drop-shadow"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 115,
      "topic": "box_model",
      "question": "box-sizing: border-box kullanıldığında padding ve border nereye dahil edilir?",
      "options": [
        "Kutunun dışına eklenir ve kutuyu büyütür",
        "Yalnızca içeriği küçültür genişliği etkilemez",
        "Margin değerinden düşülür",
        "Kutunun belirlenen width ve height değerinin içine dahil edilir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 116,
      "topic": "box_model",
      "question": "Box Model hiyerarşisi içten dışa doğru hangi sırada ilerler?",
      "options": [
        "Content > Padding > Border > Margin",
        "Margin > Border > Padding > Content",
        "Content > Border > Padding > Margin",
        "Padding > Content > Border > Margin"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 117,
      "topic": "box_model",
      "question": "İki komşu elemanın dikey marginlerinin birleşerek tek bir margin oluşturması olayına ne ad verilir?",
      "options": [
        "Margin Overflow",
        "Margin Collapse (Çökmesi)",
        "Margin Merge",
        "Margin Flexing"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 118,
      "topic": "border_shadow",
      "question": "Bir kutunun köşelerini tam yuvarlak yapmak için border-radius ne verilir?",
      "options": [
        "border-radius: 100px",
        "border-radius: round",
        "border-radius: 50%",
        "border-radius: circle"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 119,
      "topic": "border_shadow",
      "question": "outline ile border arasındaki en temel fark nedir?",
      "options": [
        "outline renk alamaz",
        "outline köşeleri yuvarlatılamaz",
        "border sadece kesikli çizgi olur",
        "outline kutunun kapladığı alana ve boyuta etki etmez (yer kaplamaz)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 120,
      "topic": "border_shadow",
      "question": "Kutunun dışına gölge vermek için hangi özellik kullanılır?",
      "options": [
        "box-shadow",
        "text-shadow",
        "element-shadow",
        "drop-border"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 121,
      "topic": "display",
      "question": "display: inline elemanlar hakkında hangisi doğrudur?",
      "options": [
        "Her zaman yeni bir satır başlatırlar",
        "Genişlik (width) ve yükseklik (height) değerlerini kabul etmezler",
        "Varsayılan olarak yüzde 100 genişlik alırlar",
        "Dikey marginleri normal şekilde uygulanır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 122,
      "topic": "display",
      "question": "display: none ile visibility: hidden arasındaki temel fark nedir?",
      "options": [
        "visibility: hidden elemanı ekrandan ve DOM dan siler",
        "İkisi tamamen aynıdır",
        "display: none elemanı DOM ve yerleşimden tamamen siler gibi yer kaplatmaz, visibility: hidden ise elemanı gizler ama yerini boş tutar",
        "display: none animasyonla gizler"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 123,
      "topic": "display",
      "question": "Hem yan yana durabilen hem de width/height alabilen display değeri hangisidir?",
      "options": [
        "block",
        "inline",
        "flex-inline",
        "inline-block"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 124,
      "topic": "position",
      "question": "position: absolute olan bir eleman konumunu (top, left) neye göre referans alır?",
      "options": [
        "static olmayan en yakın üst (ancestor) elemanına göre",
        "Her zaman doğrudan body etiketine göre",
        "Kendi orijinal durduğu yere göre",
        "Tarayıcının son kaydırma konumuna göre"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 125,
      "topic": "position",
      "question": "Sayfa kaydırılsa dahi ekran penceresine göre hep aynı yerde kalan konumlandırma hangisidir?",
      "options": [
        "position: relative",
        "position: fixed",
        "position: absolute",
        "position: static"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 126,
      "topic": "position",
      "question": "z-index özelliğinin çalışabilmesi için elemanın hangi kurala uyması şarttır?",
      "options": [
        "display: block olması",
        "mutlaka float uygulanmış olması",
        "position değerinin static dışında bir değer (relative, absolute vb.) olması",
        "sadece id seçicisi ile seçilmiş olması"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 127,
      "topic": "float_clear",
      "question": "Bir görselin yanından metnin akması için hangi özellik kullanılır?",
      "options": [
        "flow: text",
        "align: side",
        "display: inline",
        "float: left / right"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 128,
      "topic": "float_clear",
      "question": "Float uygulanan elemanların ebeveyn kapsayıcısının yüksekliğinin sıfırlanmasını önleyen tekniğin adı nedir?",
      "options": [
        "Clearfix Tekniği",
        "Overflow Fix",
        "Flex Fallback",
        "Reset Margin"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 129,
      "topic": "float_clear",
      "question": "clear: both kuralı ne işe yarar?",
      "options": [
        "Tüm stilleri sıfırlar",
        "Hem sağındaki hem solundaki float elemanların altından devam etmesini sağlar",
        "Sayfayı ikiye böler",
        "Arka planı temizler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 130,
      "topic": "overflow",
      "question": "Kutudan taşan içeriği kesip tamamen görünmez kılmak için ne yazılır?",
      "options": [
        "overflow: auto",
        "overflow: scroll",
        "overflow: hidden",
        "overflow: visible"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 131,
      "topic": "overflow",
      "question": "overflow: auto ile overflow: scroll arasındaki fark nedir?",
      "options": [
        "Hiçbir fark yoktur",
        "auto mobilde çalışmaz",
        "scroll sadece dikey kaydırma yapar",
        "auto sadece içerik taştığında kaydırma çubuğu çıkarır, scroll ise her zaman gösterir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 132,
      "topic": "overflow",
      "question": "Sadece yatayda taşan içeriği kaydırılabilir yapmak için hangi özellik kullanılır?",
      "options": [
        "overflow-x: auto",
        "overflow-y: scroll",
        "horizontal-scroll: on",
        "overflow-inline: true"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 133,
      "topic": "boyutlandirma",
      "question": "100vw ölçüsü ne anlama gelir?",
      "options": [
        "Sayfa içeriğinin yüzde 100 genişliği",
        "Tarayıcı penceresinin (viewport) tam yüzde 100 genişliği",
        "100 vektörel piksel",
        "Ebeveyn kutunun yüzde 100 ü"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 134,
      "topic": "boyutlandirma",
      "question": "Bir resmin en-boy oranını (örneğin 16/9) korumak için hangi modern CSS özelliği kullanılır?",
      "options": [
        "ratio: 16-9",
        "size-ratio: 16-9",
        "aspect-ratio: 16 / 9",
        "box-ratio: 16 / 9"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 135,
      "topic": "boyutlandirma",
      "question": "max-width: 1200px kuralının anlamı nedir?",
      "options": [
        "Eleman her zaman tam 1200px genişlikte olur",
        "Mobil cihazlarda çalışmaz",
        "Eleman en az 1200px olmak zorundadır",
        "Eleman 1200px e kadar büyüyebilir ama ekran daralırsa küçülebilir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 136,
      "topic": "css_degiskenleri",
      "question": "CSS değişkenleri genellikle global erişim için hangi seçici içinde tanımlanır?",
      "options": [
        ":root",
        "body",
        "*",
        "#main"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 137,
      "topic": "css_degiskenleri",
      "question": "Tanımlanmış bir --ana-renk değişkeni CSS te nasıl kullanılır?",
      "options": [
        "color: --ana-renk;",
        "color: var(--ana-renk);",
        "color: $ana-renk;",
        "color: val(--ana-renk);"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 138,
      "topic": "css_degiskenleri",
      "question": "var(--ana-renk, #333) kullanımında ikinci parametre (#333) ne anlama gelir?",
      "options": [
        "Gölge rengidir",
        "Dark mode rengidir",
        "Değişken tanımlı değilse kullanılacak yedek (fallback) değerdir",
        "Hover durumundaki renktir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 139,
      "topic": "flexbox_temel",
      "question": "Bir kutuyu Flexbox kapsayıcısı yapmak için hangi kural verilir?",
      "options": [
        "flex: true",
        "box-type: flexbox",
        "layout: flex",
        "display: flex"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 140,
      "topic": "flexbox_temel",
      "question": "flex-direction: column ne yapar?",
      "options": [
        "Elemanları yukarıdan aşağıya (dikey) dizer",
        "Elemanları soldan sağa dizer",
        "Elemanları 2 sütun yapar",
        "Elemanları ters çevirir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 141,
      "topic": "flexbox_temel",
      "question": "Elemanların tek satıra sığmadığında alt satıra geçmesi için ne kullanılır?",
      "options": [
        "flex-flow: multi",
        "flex-wrap: wrap",
        "wrap: true",
        "display: multi-flex"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 142,
      "topic": "flexbox_justify",
      "question": "Flex elemanlarını ana eksende (varsayılan yatayda) tam ortalamak için ne yazılır?",
      "options": [
        "align-items: center",
        "text-align: center",
        "justify-content: center",
        "float: center"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 143,
      "topic": "flexbox_justify",
      "question": "justify-content: space-between ne işe yarar?",
      "options": [
        "Sadece iki eleman varsa çalışır",
        "Tüm elemanların etrafına eşit boşluk bırakır",
        "Elemanları merkeze sıkıştırır",
        "İlk elemanı başa, sonuncuyu sona yaslar ve aradaki boşluğu eşit dağıtır"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 144,
      "topic": "flexbox_justify",
      "question": "justify-content: space-evenly özelliğinin space-around tan farkı nedir?",
      "options": [
        "Tüm elemanlar arası ve kenarlardaki tüm boşluklar harfiyen birbirine eşittir",
        "Kenarlarda boşluk bırakmaz",
        "Dikey eksende çalışır",
        "Sadece mobilde fark eder"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 145,
      "topic": "flexbox_align",
      "question": "Flex elemanlarını dikey eksende ortalamak için kapsayıcıya ne yazılır?",
      "options": [
        "justify-content: center",
        "align-items: center",
        "vertical-align: middle",
        "align-content: middle"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 146,
      "topic": "flexbox_align",
      "question": "Tüm grup yerine sadece tek bir flex elemanının dikey hizasını değiştirmek için hangisi kullanılır?",
      "options": [
        "align-single",
        "item-align",
        "align-self",
        "self-position"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 147,
      "topic": "flexbox_align",
      "question": "align-items özelliğinin varsayılan (default) değeri nedir?",
      "options": [
        "center",
        "flex-start",
        "baseline",
        "stretch"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 148,
      "topic": "flexbox_items",
      "question": "flex: 1 kısayolu ne anlama gelir?",
      "options": [
        "Eleman boş kalan tüm alanı orantılı olarak kaplar",
        "Eleman sadece 1px genişliğinde olur",
        "Eleman küçülmeyi reddeder",
        "Eleman gizlenir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 149,
      "topic": "flexbox_items",
      "question": "flex-shrink: 0 kuralı verilen bir eleman nasıl davranır?",
      "options": [
        "Görünmez olur",
        "Kapsayıcı daralsa bile asla orijinal boyutundan daha fazla küçülmez",
        "Yüzde 50 küçülür",
        "Genişliği sıfırlanır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 150,
      "topic": "flexbox_items",
      "question": "flex-basis özelliği neyi belirler?",
      "options": [
        "Elemanın büyüme hızını",
        "Elemanın z-index değerini",
        "Elemanın boş alan dağıtılmadan önceki başlangıç temel boyutunu",
        "Flex yönünü"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 151,
      "topic": "flexbox_layout",
      "question": "align-content özelliği hangi durumda etkili olur?",
      "options": [
        "Sadece flex-direction: column iken",
        "Sadece tek bir eleman varsa",
        "Her zaman etkilidir",
        "Yalnızca flex-wrap: wrap aktif ve birden fazla satır oluştuğunda"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 152,
      "topic": "flexbox_layout",
      "question": "Çok satırlı bir flex düzeninde satırları ekranın ortasında toplamak için ne kullanılır?",
      "options": [
        "align-content: center",
        "align-items: center",
        "justify-content: center",
        "flex-line: center"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 153,
      "topic": "flexbox_layout",
      "question": "Flexbox kullanarak bir footer ı sayfanın en altına yapıştırmak (sticky footer) için kapsayıcıya ne verilir?",
      "options": [
        "position: absolute; bottom: 0;",
        "min-height: 100vh; flex-direction: column; ve içerik alanına flex: 1;",
        "clear: both;",
        "margin-bottom: auto;"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 154,
      "topic": "flexbox_layout",
      "question": "Navbarda logo solda, menü linkleri sağda olacak şekilde yerleştirmek için en pratik kural nedir?",
      "options": [
        "float: left ve float: right",
        "position: fixed",
        "display: flex ve justify-content: space-between",
        "display: inline-block"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 155,
      "topic": "grid_temel",
      "question": "Bir elemanı CSS Grid kapsayıcısı yapmak için hangi özellik tanımlanır?",
      "options": [
        "display: table",
        "layout: grid",
        "grid: active",
        "display: grid"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 156,
      "topic": "grid_temel",
      "question": "Grid hücreleri ve sütunları arasındaki boşluğu ayarlayan en pratik özellik hangisidir?",
      "options": [
        "gap",
        "cell-spacing",
        "grid-margin",
        "padding-all"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 157,
      "topic": "grid_temel",
      "question": "grid-template-columns: 200px 1fr 200px; tanımında 1fr ne anlama gelir?",
      "options": [
        "Sabit 100px alan",
        "Kalan tüm boşluğu kaplayan esnek birim",
        "İlk sütunun aynısı",
        "Tarayıcı genişliğinin yüzde 1 i"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 158,
      "topic": "grid_temel",
      "question": "3 eşit sütunlu bir grid oluşturmak için en kısa repeat() yazımı hangisidir?",
      "options": [
        "grid-template-columns: 3 * 1fr;",
        "grid-template-columns: repeat(1fr, 3);",
        "grid-template-columns: repeat(3, 1fr);",
        "grid-template-columns: repeat(equal, 3);"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 159,
      "topic": "grid_temel",
      "question": "minmax(200px, 1fr) fonksiyonu ne işe yarar?",
      "options": [
        "Elemanı ortalar",
        "Sütunu 200px ile sınırlar asla büyütmez",
        "Sadece mobilde çalışır",
        "Sütunun en az 200px olmasını ama yer varsa 1fr oranında büyümesini sağlar"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 160,
      "topic": "grid_ileri",
      "question": "Bir grid elemanının yatayda 2 sütun kaplaması (birleşmesi) için ne yazılır?",
      "options": [
        "grid-column: span 2;",
        "grid-span: 2;",
        "colspan: 2;",
        "grid-merge: 2;"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 161,
      "topic": "grid_ileri",
      "question": "grid-row: 1 / 3; kuralı elemanı dikeyde nasıl konumlandırır?",
      "options": [
        "Sadece 1. ve 3. satırlara kopyalar",
        "1. satır çizgisinden başlar ve 3. satır çizgisine kadar uzanır (2 satır kaplar)",
        "3 satır aşağı kaydırır",
        "1. satırdan sonra gizler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 162,
      "topic": "grid_ileri",
      "question": "grid-template-areas ile oluşturulan şablonda boş bırakılmak istenen hücre için ne yazılır?",
      "options": [
        "none",
        "empty",
        ". (nokta)",
        "null"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 163,
      "topic": "grid_ileri",
      "question": "Bir elemanı template-areas içinde tanımlanan \"header\" bölgesine atamak için ne yazılır?",
      "options": [
        "grid-name: header;",
        "grid-zone: header;",
        "area-target: header;",
        "grid-area: header;"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 164,
      "topic": "grid_ileri",
      "question": "Ekran genişledikçe boş sütunlar yaratmak yerine mevcut elemanları genişleterek alanı dolduran hangisidir?",
      "options": [
        "auto-fit",
        "auto-fill",
        "auto-expand",
        "auto-stretch"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 165,
      "topic": "grid_ileri",
      "question": "Hiç media query yazmadan otomatik responsive kart ızgarası yapan ünlü kalıp hangisidir?",
      "options": [
        "repeat(3, 1fr)",
        "repeat(auto-fit, minmax(250px, 1fr))",
        "flex: 1 1 auto",
        "grid-template: responsive"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 166,
      "topic": "grid_ileri",
      "question": "Flexbox ile CSS Grid arasındaki en temel mimari fark nedir?",
      "options": [
        "Flexbox sadece butonlar içindir, Grid sadece tablolar içindir",
        "Grid daha eski bir teknolojidir",
        "Flexbox tek boyutlu (1D - satır VEYA sütun), Grid ise iki boyutlu (2D - satır VE sütun) yerleşim sağlar",
        "Flexbox responsiveliği desteklemez"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 167,
      "topic": "transitions_transforms",
      "question": "transition: all 0.3s ease; ifadesinde \"ease\" neyi belirtir?",
      "options": [
        "Gecikme süresini (delay)",
        "Renk tonunu",
        "Animasyon adını",
        "Zamanlama eğrisini / hızlanma-yavaşlama dinamiğini (timing-function)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 168,
      "topic": "transitions_transforms",
      "question": "Bir hover geçişinin başlamadan önce 0.5 saniye beklemesi için hangi özellik tanımlanır?",
      "options": [
        "transition-delay",
        "transition-duration",
        "transition-wait",
        "transition-pause"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 169,
      "topic": "transitions_transforms",
      "question": "Bir elemanı bulunduğu konumdan 20px sağa ve 10px aşağı kaydırmak için ne yazılır?",
      "options": [
        "position: move(20px, 10px);",
        "transform: translate(20px, 10px);",
        "offset: 20px 10px;",
        "transform: scale(20px, 10px);"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 170,
      "topic": "transitions_transforms",
      "question": "transform: scale(1.2); ne işe yarar?",
      "options": [
        "Elemanı 1.2 derece döndürür",
        "Elemanı sağa 12px kaydırır",
        "Elemanın boyutunu orijinalinin yüzde 120 sine (1.2 katına) büyütür",
        "Şeffaflığı artırır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 171,
      "topic": "transitions_transforms",
      "question": "Bir elemanı saat yönünde 45 derece döndürmek için ne kullanılır?",
      "options": [
        "angle: 45deg;",
        "transform: turn(45);",
        "rotate: 45;",
        "transform: rotate(45deg);"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 172,
      "topic": "transitions_transforms",
      "question": "3D dönüşümlerin (rotateY gibi) gerçekçi bir derinlik kazanması için ebeveyne ne verilir?",
      "options": [
        "perspective: 1000px",
        "depth: 1000px",
        "3d-mode: true",
        "view-distance: 1000px"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 173,
      "topic": "transitions_transforms",
      "question": "Kart çevirme efektinde dönen kartın arkası göründüğünde ters metnin gizlenmesi için ne yazılır?",
      "options": [
        "hide-back: true;",
        "backface-visibility: hidden;",
        "face-flip: none;",
        "opacity-back: 0;"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 174,
      "topic": "transitions_transforms",
      "question": "Butonun üzerine gelindiğinde farenin imlecinin \"tıklanabilir el\" şeklini alması için ne yazılır?",
      "options": [
        "pointer: click;",
        "mouse: hand;",
        "cursor: pointer;",
        "touch: active;"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 175,
      "topic": "transitions_transforms",
      "question": "Resmin üzerine siyah şeffaf bir katman bindirip hover da açığa çıkarmak için hangi teknik kullanılır?",
      "options": [
        "margin-top negatif değer",
        "display: none / block",
        "filter: invert",
        "Absolute konumlu overlay katmanı ve opacity geçişi"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 176,
      "topic": "animations_keyframes",
      "question": "CSS te özel bir animasyon adımı zinciri tanımlamak için hangi at-rule kullanılır?",
      "options": [
        "@keyframes",
        "@animation",
        "@motion",
        "@transition"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 177,
      "topic": "animations_keyframes",
      "question": "Bir animasyonun hiç durmadan sonsuza kadar dönmesi için iteration-count ne olmalıdır?",
      "options": [
        "loop",
        "infinite",
        "forever",
        "unlimited"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 178,
      "topic": "animations_keyframes",
      "question": "animation-fill-mode: forwards ne sağlar?",
      "options": [
        "Animasyon bittiğinde elemanın başlangıç durumuna dönmesini",
        "Animasyonun ileri geri oynamasını",
        "Animasyon bittiğinde elemanın son keyframe deki stilinde sabit kalmasını",
        "Animasyonu hızlandırır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 179,
      "topic": "animations_keyframes",
      "question": "Bir butona neon parlama efekti vermek için hangi özellik çoklu değerlerle kullanılır?",
      "options": [
        "border-color",
        "outline-offset",
        "filter: blur",
        "box-shadow (örn: 0 0 10px #00f, 0 0 20px #00f)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 180,
      "topic": "animations_keyframes",
      "question": "Arka planı buzlu cam gibi bulanıklaştıran modern CSS özelliği hangisidir?",
      "options": [
        "backdrop-filter: blur()",
        "filter: blur()",
        "background-blur()",
        "glass: blur()"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 181,
      "topic": "modern_ui_efektler",
      "question": "Glassmorphism efektinin inandırıcı olması için kartın arkaplanı nasıl olmalıdır?",
      "options": [
        "Tamamen opak beyaz",
        "Yarı şeffaf rgba veya hsla arka plan (örn: rgba(255,255,255,0.1))",
        "Siyah zemin",
        "Gradient siz düz renk"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 182,
      "topic": "modern_ui_efektler",
      "question": "Bir görseli tamamen siyah-beyaza çevirmek için hangi CSS filtresi kullanılır?",
      "options": [
        "filter: blackwhite(100%);",
        "filter: contrast(0%);",
        "filter: grayscale(100%);",
        "filter: invert(100%);"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 183,
      "topic": "modern_ui_efektler",
      "question": "Görselin arkasındaki saydam alana göre kusursuz gölge düşürmek için box-shadow yerine ne kullanılır?",
      "options": [
        "shadow-element",
        "text-shadow",
        "outline: shadow",
        "filter: drop-shadow(...)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 184,
      "topic": "modern_ui_efektler",
      "question": "clip-path özelliği ne işe yarar?",
      "options": [
        "Elemanı daire, çokgen veya özel şekillerde kesip kırpar",
        "Sayfa bağlantılarını kısaltır",
        "Resimleri otomatik sıkıştırır",
        "Metinleri gizler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 185,
      "topic": "modern_ui_efektler",
      "question": "::before veya ::after pseudo-elementinin ekranda render edilebilmesi için ZORUNLU özellik hangisidir?",
      "options": [
        "display: block",
        "content: \"\" (boş olsa dahi content)",
        "position: absolute",
        "width: 100%"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 186,
      "topic": "modern_ui_efektler",
      "question": "Pseudo-elementler (::before/::after) HTML DOM ağacında gerçek etiket oluşturur mu?",
      "options": [
        "Evet, inspect panelinde yeni <before> etiketi görülür",
        "Sadece JavaScript ile oluşturulursa görünür",
        "Hayır, CSS tarafından üretilen yapay (pseudo) sunum katmanıdır",
        "Yalnızca form elemanlarında görünür"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 187,
      "topic": "responsive_media",
      "question": "Mobile-first (önce mobil) tasarım yaklaşımında media query lerde genellikle hangisi kullanılır?",
      "options": [
        "@media (max-width: ...)",
        "@media (device: hand)",
        "@media (screen: mobile)",
        "@media (min-width: ...)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 188,
      "topic": "responsive_media",
      "question": "@media screen and (max-width: 768px) kuralı ne zaman çalışır?",
      "options": [
        "Ekran genişliği 768px ve daha küçük olduğunda",
        "Ekran 768px den büyük olduğunda",
        "Sadece tabletlerde",
        "Her zaman"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 189,
      "topic": "responsive_media",
      "question": "Web dünyasında yaygın olarak tablet cihazlar için kullanılan başlangıç breakpoint i hangisidir?",
      "options": [
        "320px",
        "768px",
        "480px",
        "1440px"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 190,
      "topic": "responsive_media",
      "question": "font-size: clamp(1rem, 2.5vw, 2rem); kuralında 2.5vw neyi ifade eder?",
      "options": [
        "Minimum sabit boyutu",
        "Maksimum tavan boyutu",
        "İdeal / dinamik ekran genişliğine göre ölçeklenen boyutu",
        "Satır yüksekliğini"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 191,
      "topic": "responsive_media",
      "question": "Görsellerin mobilde kapsayıcısından dışarı taşmasını önleyen altın kural nedir?",
      "options": [
        "width: 1000px;",
        "display: inline;",
        "overflow: hidden;",
        "max-width: 100%; height: auto;"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 192,
      "topic": "responsive_media",
      "question": "Container Queries (@container) ile Media Queries (@media) arasındaki fark nedir?",
      "options": [
        "Media query tarayıcı penceresine (viewport) bakar, Container query ise elemanın doğrudan ebeveyn kutusunun boyutuna bakar",
        "Container query sadece resimler içindir",
        "Container query daha yavaştır",
        "Media query artık kullanılmamaktadır"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 193,
      "topic": "responsive_media",
      "question": "Kullanıcının işletim sistemindeki karanlık tema tercihini yakalayan medya sorgusu hangisidir?",
      "options": [
        "@media (theme: dark)",
        "@media (prefers-color-scheme: dark)",
        "@media (color-mode: dark)",
        "@media (system-dark)"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 194,
      "topic": "modern_css_features",
      "question": "Sayfa kaydırıldığında bölümlerin tam ekran olarak ekrana kilitlenmesi için kapsayıcıya ne yazılır?",
      "options": [
        "page-snap: on;",
        "scroll-lock: true;",
        "scroll-snap-type: y mandatory;",
        "scroll-behavior: snap;"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 195,
      "topic": "modern_css_features",
      "question": "Sayfa içi çapa (#bolum) linklerine tıklandığında yumuşak kayma için html e ne eklenir?",
      "options": [
        "scroll-effect: slow;",
        "transition: scroll 1s;",
        "scroll-animation: ease;",
        "scroll-behavior: smooth;"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 196,
      "topic": "modern_css_features",
      "question": "BEM metodolojisinde \"btn--danger\" ifadesindeki çift çizgi (--) neyi temsil eder?",
      "options": [
        "Modifier (Değiştirici / Varyasyon)",
        "Element (Öğe)",
        "Block (Blok)",
        "Module (Modül)"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 197,
      "topic": "modern_css_features",
      "question": "BEM de bir kartın başlığı doğru olarak nasıl adlandırılır?",
      "options": [
        ".card-title-header",
        ".card__title",
        ".card.title",
        ".card > title"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 198,
      "topic": "modern_css_features",
      "question": "CSS te !important kullanımı hakkında en doğru profesyonel yaklaşım hangisidir?",
      "options": [
        "Her stil kuralına eklenmelidir",
        "Sadece animasyonlarda kullanılır",
        "Spesifikliği kırıp ezdiği ve bakımı zorlaştırdığı için zorunlu kalmadıkça kaçınılmalıdır",
        "Tarayıcı hızını artırır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 199,
      "topic": "modern_css_features",
      "question": "Hangi seçici grubunun specificity (özgüllük) puanı en yüksektir?",
      "options": [
        "Element (etiket) seçicisi (örn: p)",
        "Class seçicisi (örn: .btn)",
        "Evrensel seçici (*)",
        "ID seçicisi (örn: #header)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 200,
      "topic": "modern_css_features",
      "question": "CSS te genişliği hesaplamak için genişlikten 40px çıkarmak istendiğinde ne kullanılır?",
      "options": [
        "width: calc(100% - 40px);",
        "width: 100% - 40px;",
        "width: compute(100%, -40px);",
        "width: eval(100% - 40px);"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 201,
      "topic": "modern_css_features",
      "question": "min(50vw, 500px) fonksiyonu ne yapar?",
      "options": [
        "Değerlerin ortalamasını alır",
        "50vw ile 500px değerlerinden her zaman daha küçük olanını seçip uygular",
        "Her zaman 500px yapar",
        "Hata verir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 202,
      "topic": "css_selectors_ileri",
      "question": "Bir alt grid elemanının, üst kapsayıcısının ızgara çizgilerini birebir miras almasını sağlayan kural nedir?",
      "options": [
        "grid-template: parent;",
        "grid-inherit: true;",
        "grid-template-columns: subgrid;",
        "display: sub-grid;"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 203,
      "topic": "css_selectors_ileri",
      "question": "Tarayıcıya bir elemanın yakında animasyona gireceğini ve GPU optimizasyonu yapmasını bildiren özellik hangisidir?",
      "options": [
        "gpu-accelerate: true;",
        "render-fast: true;",
        "optimize-motion: on;",
        "will-change: transform;"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 204,
      "topic": "css_selectors_ileri",
      "question": "Ekran dışındaki (viewport altında kalan) elemanların ilk açılışta render maliyetini sıfırlayan modern özellik nedir?",
      "options": [
        "content-visibility: auto;",
        "display: lazy;",
        "render-skip: true;",
        "lazy-layout: on;"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 205,
      "topic": "css_selectors_ileri",
      "question": "a:has(img) seçicisi ne anlama gelir?",
      "options": [
        "Tüm img etiketlerini seçer",
        "İçinde img etiketi barındıran a (link) etiketlerini seçer (ebeveyn seçici)",
        "img den sonra gelen a etiketini seçer",
        "img olmayan a etiketlerini seçer"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 206,
      "topic": "css_selectors_ileri",
      "question": ":is(h1, h2, h3) seçicisinin en büyük avantajı nedir?",
      "options": [
        "Tarayıcıyı hızlandırır",
        "Yazı boyutunu otomatik ayarlar",
        "Seçicileri tekrar tekrar yazmayı önleyip kodu kısaltır ve okunabilirliği artırır",
        "SEO puanını artırır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 207,
      "topic": "css_selectors_ileri",
      "question": "ul li:nth-child(2n) kuralı hangi liste elemanlarını seçer?",
      "options": [
        "Sadece ilk iki elemanı",
        "Sadece son elemanı",
        "Tüm tek numaralı elemanları",
        "Tüm çift numaralı elemanları (2, 4, 6, ...)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    }
  ],
  "javascript": [
    {
      "id": 266,
      "topic": "js_degiskenler_tipler",
      "question": "let a = 1; const b = 2; a = 3; b = 4; kodunun dördüncü satırı çalıştırıldığında ne olur?",
      "options": [
        "a ve b değerleri 3 ve 4 olarak güncellenir",
        "Satır sessizce görmezden gelinir",
        "TypeError fırlatır (const değişkene yeniden atama yapılamaz)",
        "SyntaxError ile parantez hatası oluşur"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 267,
      "topic": "js_degiskenler_tipler",
      "question": "console.log(typeof null, typeof []); kodu konsola sırasıyla ne yazdırır?",
      "options": [
        "object object",
        "null array",
        "undefined object",
        "object undefined"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 268,
      "topic": "js_degiskenler_tipler",
      "question": "console.log('5' + 2, '5' - 2); işlemlerinin konsol çıktısı sırasıyla nedir?",
      "options": [
        "7 3",
        "52 NaN",
        "NaN 3",
        "52 3"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 269,
      "topic": "js_degiskenler_tipler",
      "question": "console.log(5 == '5', 5 === '5'); ifadesi konsola hangi çifti yazdırır?",
      "options": [
        "false false",
        "true false",
        "true true",
        "false true"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 270,
      "topic": "js_degiskenler_tipler",
      "question": "const x = 0; console.log(x ?? 10, x || 10); satırı ekrana sırasıyla ne basar?",
      "options": [
        "10 10",
        "0 0",
        "0 10",
        "10 0"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 271,
      "topic": "js_degiskenler_tipler",
      "question": "const s = 4; console.log(`Puan: ${s * 2}`); kodu ekrana ne basar?",
      "options": [
        "Puan: 8",
        "Puan: s * 2",
        "Puan: ${s * 2}",
        "`Puan: 8`"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 272,
      "topic": "js_degiskenler_tipler",
      "question": "console.log('JavaScript'.slice(0, 4)); ifadesinin konsol çıktısı nedir?",
      "options": [
        "JavaS",
        "Java",
        "Script",
        "ava"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 273,
      "topic": "js_degiskenler_tipler",
      "question": "console.log(Math.floor(4.9), Math.ceil(4.1)); kodu ne yazdırır?",
      "options": [
        "5 5",
        "4 4",
        "5 4",
        "4 5"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 274,
      "topic": "js_kosullar_donguler",
      "question": "let s = ''; switch (1) { case 1: s += 'A'; case 2: s += 'B'; break; } console.log(s); ne basar?",
      "options": [
        "A",
        "B",
        "AB (break yoksa alttaki case'e akar)",
        "Derleme hatası verir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 275,
      "topic": "js_kosullar_donguler",
      "question": "const puan = 65; const d = puan >= 70 ? 'Üst' : 'Alt'; console.log(d); çıktısı nedir?",
      "options": [
        "Alt",
        "Üst",
        "false",
        "undefined"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 276,
      "topic": "js_kosullar_donguler",
      "question": "let k = 10; do { k++; } while (k < 5); console.log(k); satırı ne yazdırır?",
      "options": [
        "10",
        "11 (do-while gövdeyi en az bir kez çalıştırır)",
        "5",
        "Sonsuz döngüye girer"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 277,
      "topic": "js_kosullar_donguler",
      "question": "for (let i = 1; i <= 5; i++) { if (i === 3) continue; if (i === 5) break; } yapısında continue ne yapar?",
      "options": [
        "Döngüyü 3 adımında tamamen kırıp sonlandırır",
        "i sayacını sıfırlayıp döngüyü baştan başlatır",
        "Dışarıdaki fonksiyondan hemen return ile çıkar",
        "Yalnızca 3 adımını pas geçip 4 ile devam eder"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 278,
      "topic": "js_kosullar_donguler",
      "question": "Bir dizinin elemanları üzerinde break kullanılabilen en temiz değer bazlı döngü hangisidir?",
      "options": [
        "for (const eleman of dizi)",
        "dizi.forEach(eleman => ...)",
        "for (const k in nesne)",
        "dizi.map(eleman => ...)"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 279,
      "topic": "js_fonksiyonlar_scope",
      "question": "Ok fonksiyonları (arrow function) ile klasik function bildirimi arasındaki önemli fark nedir?",
      "options": [
        "Ok fonksiyonları geriye hiçbir zaman değer döndüremez",
        "Ok fonksiyonları parametre olarak yalnızca tek değer alabilir",
        "Ok fonksiyonu kendi 'this' bağlamını oluşturmaz, çevresinden miras alır",
        "Klasik function blokları await ile kullanılamaz"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 280,
      "topic": "js_fonksiyonlar_scope",
      "question": "function carp(a, b = 10) { return a * b; } console.log(carp(3)); ne yazdırır?",
      "options": [
        "NaN",
        "30",
        "10",
        "undefined"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 281,
      "topic": "js_fonksiyonlar_scope",
      "question": "function say(...args) { return args.length; } console.log(say('a', 'b', 'c')); ne yazdırır?",
      "options": [
        "1",
        "undefined",
        "['a','b','c']",
        "3"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 282,
      "topic": "js_fonksiyonlar_scope",
      "question": "function dis() { let x = 1; return () => ++x; } const ic = dis(); burada Closure (Kapanış) neden oluşur?",
      "options": [
        "İç fonksiyon dış kapsamdaki x değişkenine olan erişimini koruduğu için",
        "x değişkeni global window nesnesine otomatik atandığı için",
        "Ok fonksiyonu derleme zamanında sabit kopya aldığı için",
        "return satırı x değişkenini bellekten tamamen sildiği için"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 283,
      "topic": "js_fonksiyonlar_scope",
      "question": "console.log(x); let x = 5; satırlarında var yerine let kullanıldığı için ne gerçekleşir?",
      "options": [
        "Ekrana undefined yazdırıp çalışmaya devam eder",
        "x değeri otomatik 5 olarak yukarı taşınır",
        "Temporal Dead Zone nedeniyle ReferenceError fırlatır",
        "Ekrana null yazdırır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 284,
      "topic": "js_fonksiyonlar_scope",
      "question": "Saf fonksiyon (Pure Function) tanımı aşağıdakilerden hangisine uyar?",
      "options": [
        "Her çağrıda dışarıdaki bir global sayacı bir artırır",
        "Aynı girdide hep aynı çıktıyı üretir ve dış durumu değiştirmez",
        "Sonucu DOM üzerindeki bir etikete doğrudan basar",
        "İçinde Math.random() kullanarak rastgele sayı döndürür"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 285,
      "topic": "js_diziler_nesneler",
      "question": "const d = [1, 2]; const l = d.push(3); console.log(d, l); çıktısı nedir?",
      "options": [
        "[1,2,3] [1,2,3]",
        "[3,1,2] 3",
        "[1,2] 3",
        "[1,2,3] 3"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 286,
      "topic": "js_diziler_nesneler",
      "question": "map() ile forEach() arasındaki temel dönüş değeri farkı nedir?",
      "options": [
        "map() dönüşmüş yeni bir dizi döndürür, forEach() undefined döndürür",
        "forEach() orijinal diziyi siler, map() silmez",
        "map() yalnızca sayı dizilerinde çalışır",
        "forEach() asenkron olarak promise döndürür"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 287,
      "topic": "js_diziler_nesneler",
      "question": "console.log([1, 2, 3, 4].filter(x => x % 2 === 0)); çıktısı nedir?",
      "options": [
        "[1,3]",
        "[false,true,false,true]",
        "[2,4]",
        "2"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 288,
      "topic": "js_diziler_nesneler",
      "question": "[2, 3, 4].reduce((acc, x) => acc * x, 1) ifadesinin hesapladığı değer kaçtır?",
      "options": [
        "9",
        "0",
        "12",
        "24"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 289,
      "topic": "js_diziler_nesneler",
      "question": "const { ad, yas = 18 } = { ad: 'Ali' }; console.log(ad, yas); ne yazdırır?",
      "options": [
        "Ali undefined",
        "Ali 18",
        "undefined 18",
        "SyntaxError verir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 290,
      "topic": "js_diziler_nesneler",
      "question": "const a = [1, 2]; const b = [...a, 3]; a.push(9); console.log(b); ne yazdırır?",
      "options": [
        "[1,2,3]",
        "[1,2,9,3]",
        "[1,2,3,9]",
        "[9,3]"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 291,
      "topic": "js_diziler_nesneler",
      "question": "Bir nesnenin mevcut alanlarının değiştirilmesini ve yeni alan eklenmesini kilitlemek için ne çağrılır?",
      "options": [
        "JSON.lock(nesne)",
        "const.seal(nesne)",
        "Object.freeze(nesne)",
        "nesne.readonly()"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 292,
      "topic": "js_dom_events",
      "question": "Sayfadaki '.kart' sınıfına sahip tüm öğeleri döndüren ve yalnızca ilkini döndüren seçiciler hangileridir?",
      "options": [
        "getElementById('.kart') ve getElements('.kart')",
        "querySelectorAll('.kart') ve querySelector('.kart')",
        "selectAll('kart') ve select('kart')",
        "findDom('.kart') ve getDom('.kart')"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 293,
      "topic": "js_dom_events",
      "question": "kutu.classList.add('acik'); kutu.classList.toggle('acik'); sonrası kutu.classList.contains('acik') ne döner?",
      "options": [
        "true",
        "undefined",
        "'acik'",
        "false"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 294,
      "topic": "js_dom_events",
      "question": "Form gönderiminde tarayıcının sayfayı yenilemesini engellemek için olay dinleyicisinin içine ne yazılır?",
      "options": [
        "e.stopForm();",
        "return true;",
        "e.preventDefault();",
        "window.halt();"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 295,
      "topic": "js_dom_events",
      "question": "Bir butona tıklandığında olayın sırayla üst ebeveyn öğelere doğru tırmanmasına ne ad verilir?",
      "options": [
        "Event Bubbling (Olay Kabarcıklanması)",
        "Event Freezing",
        "Hoisting",
        "Currying"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 296,
      "topic": "js_dom_events",
      "question": "Dinamik eklenecek 100 liste öğesini tek bir ortak kapsayıcı dinleyicisi ve closest() ile yönetmeye ne denir?",
      "options": [
        "Event Propagation (Olay Zincirleme)",
        "Event Serialization (Olay Dizilimi)",
        "Prototype Chaining (Prototip Bağı)",
        "Event Delegation (Olay Yetkilendirme)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 297,
      "topic": "js_dom_events",
      "question": "localStorage içine { dil: 'tr' } nesnesini geri parse edilebilir biçimde kaydetmek için hangisi doğrudur?",
      "options": [
        "localStorage.setItem('ayar', { dil: 'tr' })",
        "localStorage.setItem('ayar', JSON.stringify({ dil: 'tr' }))",
        "localStorage.saveJSON('ayar', { dil: 'tr' })",
        "localStorage.set('ayar', Object.text({ dil: 'tr' }))"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 298,
      "topic": "js_dom_events",
      "question": "localStorage ile sessionStorage arasındaki temel kalıcılık farkı nedir?",
      "options": [
        "sessionStorage sadece sayı tutar, localStorage nesne tutar",
        "localStorage her 60 saniyede otomatik temizlenir",
        "sessionStorage sekme kapanınca silinir, localStorage kalıcı kalır",
        "sessionStorage tüm tarayıcılar arasında bulutla eşlenir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 299,
      "topic": "js_asenkron",
      "question": "console.log('1'); setTimeout(() => console.log('2'), 0); console.log('3'); gerçek tarayıcı Event Loop'unda nasıl basılır?",
      "options": [
        "1, 3, 2",
        "1, 2, 3",
        "2, 1, 3",
        "3, 2, 1"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 300,
      "topic": "js_asenkron",
      "question": "Bir Promise nesnesinin sahip olabileceği 3 durum hangileridir?",
      "options": [
        "waiting, running, stopped",
        "start, process, end",
        "open, reading, closed",
        "pending, fulfilled (resolved), rejected"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 301,
      "topic": "js_asenkron",
      "question": "Sıradan (async olmayan) bir fonksiyonun içine 'await fetch(...)' yazılırsa ne olur?",
      "options": [
        "Fonksiyon otomatik olarak async kabul edilip çalışır",
        "SyntaxError verir (await yalnızca async fonksiyon/modül içinde kullanılır)",
        "Promise çözülmeden undefined döner",
        "Sadece uyarı verir ama sonucu bekler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 302,
      "topic": "js_asenkron",
      "question": "const r = await fetch('/api/a'); ardından sunucudan dönen JSON gövdesini okumak için ne yazılır?",
      "options": [
        "const data = await r.json();",
        "const data = r.parse();",
        "const data = JSON.await(r);",
        "const data = r.body.text;"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 303,
      "topic": "js_asenkron",
      "question": "İki bağımsız API isteğini beklerken toplam süreyi yarıya indirmek için hangisi kullanılır?",
      "options": [
        "await istek1 + istek2",
        "Promise.chain([istek1, istek2])",
        "await Promise.all([istek1, istek2])",
        "async.series([istek1, istek2])"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 304,
      "topic": "js_asenkron",
      "question": "async/await kullanılan bir fonksiyonda ağ hatası veya JSON hatasını yakalamak için standart blok nedir?",
      "options": [
        "if (error) { ... } else { ... }",
        "rescue (err) { ... }",
        "switch (err) { ... }",
        "try { ... } catch (err) { ... }"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 305,
      "topic": "js_oop_moduller",
      "question": "class B extends A yapısında B sınıfı ne kazanır?",
      "options": [
        "A sınıfının private #alanlarına şifresiz doğrudan erişir",
        "A sınıfının constructor ve metotlarını kalıtım yoluyla devralır",
        "A sınıfını otomatik olarak static sınıfa çevirir",
        "Bellekten A sınıfının tanımını siler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 306,
      "topic": "js_oop_moduller",
      "question": "Türemiş sınıf constructor'ı içinde ilk satırda çağrılan super(...) ne yapar?",
      "options": [
        "Üst (ata) sınıfın constructor metodunu çalıştırır",
        "Alt sınıfı global scope'a export eder",
        "Sınıf içindeki tüm değişkenleri const yapar",
        "Sınıfın destructor metodunu tetikler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 307,
      "topic": "js_oop_moduller",
      "question": "Modern ES2022 sınıflarında bir alanı sınıf dışından tamamen gizli (private) yapmak için adının önüne ne konur?",
      "options": [
        "_ (alt çizgi, derleyici engeli koyar)",
        "private anahtar kelimesi",
        "# (diyez, ör. #bakiye)",
        "$ (dolar işareti)"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 308,
      "topic": "js_oop_moduller",
      "question": "class Yardimci { static kare(x) { return x * x; } } metodu nasıl çağrılır?",
      "options": [
        "new Yardimci().kare(5)",
        "Yardimci.kare(5)",
        "Yardimci::kare(5)",
        "static.Yardimci(5)"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 309,
      "topic": "js_oop_moduller",
      "question": "Canlı arama kutusunda kullanıcı yazmayı bırakınca 300ms bekleyip tek API isteği atma tekniğine ne denir?",
      "options": [
        "Bubbling",
        "Hoisting",
        "Hydration",
        "Debounce"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 310,
      "topic": "js_oop_moduller",
      "question": "Bir modül dosyasından hem isimli export hem varsayılan export aktarıldığında import nasıl yapılabilir?",
      "options": [
        "import Ana, { yardimci } from './modul.js'",
        "require Ana, yardimci from './modul.js'",
        "include './modul.js' (Ana, yardimci)",
        "using Ana.yardimci from './modul.js'"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 431,
      "topic": "js_degiskenler_tipler",
      "question": "const k = { profil: null }; console.log(k?.profil?.ad ?? 'Yok'); kodu ne yazdırır?",
      "options": [
        "null",
        "TypeError fırlatır",
        "Yok",
        "undefined"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 432,
      "topic": "js_diziler_nesneler",
      "question": "const m = new Map(); m.set('tr', 90); m.set('en', 100); console.log(m.has('tr'), m.size); ne yazdırır?",
      "options": [
        "false 2",
        "90 2",
        "true 1",
        "true 2"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 433,
      "topic": "js_diziler_nesneler",
      "question": "const a = [3, 8, 12]; console.log(a.some(n => n > 10), a.every(n => n > 5)); ne basar?",
      "options": [
        "true true",
        "true false",
        "false false",
        "false true"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 434,
      "topic": "js_dom_events",
      "question": "document.querySelector('ul').addEventListener('click', (e) => { ... }); neden 50 ayrı butona dinleyici eklemekten iyidir?",
      "options": [
        "Çünkü tek tek eklenen buton dinleyicileri sadece submit olayında çalışır",
        "Çünkü querySelector sayfada her zaman tüm etiketleri dizi olarak seçer",
        "Tek dinleyici bellek tasarrufu sağlar ve sonradan eklenen öğelerde de çalışır",
        "Çünkü addEventListener aynı sayfada en fazla 5 kez çağrılabilir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 435,
      "topic": "js_oop_moduller",
      "question": "Kalıcı Todo uygulamasında ekleme sonrası hem localStorage hem DOM güncellenirken bozuk veriye karşı hangi ikili kurulur?",
      "options": [
        "JSON.stringify/parse ile serileştirme ve try/catch hata koruması",
        "Sadece setTimeout ile sayfa yenileme ve document.write",
        "Object.freeze ile DOM elementini dondurma ve delete işlemi",
        "while(true) döngüsü içinde console.log yazdırma"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    }
  ],
  "python": [
    {
      "id": 208,
      "topic": "py_temeller_tipler",
      "question": "Python da kod blokları (örneğin fonksiyon veya döngü gövdeleri) ne ile belirlenir?",
      "options": [
        "Girintileme (Indentation) boşluklarıyla",
        "Noktalı virgüllerle ;",
        "Süslü parantezlerle { }",
        "BEGIN ve END anahtar kelimeleriyle"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 209,
      "topic": "py_temeller_tipler",
      "question": "Aşağıdakilerden hangisi Python da geçerli bir değişken adı DEĞİLDİR?",
      "options": [
        "_kullanici",
        "2kullanici",
        "kullanici_1",
        "kullaniciAd"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 210,
      "topic": "py_temeller_tipler",
      "question": "type(5 / 2) ifadesinin sonucu hangi veri tipini döndürür?",
      "options": [
        "int",
        "double",
        "float",
        "number"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 211,
      "topic": "py_temeller_tipler",
      "question": "Python da tam sayı bölmesi (bölümün sadece tam kısmını alan) operatörü hangisidir?",
      "options": [
        "/",
        "div()",
        "%",
        "//"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 212,
      "topic": "py_temeller_tipler",
      "question": "2 ** 3 işleminin sonucu kaçtır?",
      "options": [
        "8",
        "6",
        "5",
        "9"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 213,
      "topic": "py_temeller_tipler",
      "question": "bool(\"\") ve bool(\"0\") ifadelerinin doğruluk değerleri sırasıyla nedir?",
      "options": [
        "True, True",
        "False, True",
        "False, False",
        "True, False"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 214,
      "topic": "py_temeller_tipler",
      "question": "input() fonksiyonu kullanıcıdan alınan veriyi varsayılan olarak hangi tipte döndürür?",
      "options": [
        "int",
        "float",
        "str (string)",
        "Otomatik algılar"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 215,
      "topic": "py_temeller_tipler",
      "question": "f-string kullanarak ad = \"Can\" değişkenini \"Merhaba Can\" olarak yazdırmak için doğru sözdizimi hangisidir?",
      "options": [
        "print(\"Merhaba {ad}\")",
        "print(\"Merhaba \" + f{ad})",
        "print(f\"Merhaba ad\")",
        "print(f\"Merhaba {ad}\")"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 216,
      "topic": "py_temeller_tipler",
      "question": "s = \"Python\" metninde s[::-1] ifadesi ne üretir?",
      "options": [
        "\"nohtyP\"",
        "\"Python\"",
        "\"P\"",
        "Hata verir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 217,
      "topic": "py_temeller_tipler",
      "question": "\"  kod  \".strip() metodunun çıktısı nedir?",
      "options": [
        "\"  kod\"",
        "\"kod\"",
        "\"kod  \"",
        "\"  k  o  d  \""
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 218,
      "topic": "py_veri_yapilari",
      "question": "Listeler (lists) ile Demetler (tuples) arasındaki en temel fark nedir?",
      "options": [
        "Listeler tamsayı tutar, demetler metin tutar",
        "Demetler köşeli parantez [] ile tanımlanır",
        "Listeler değiştirilebilir (mutable), demetler değiştirilemez (immutable)",
        "Listeler daha hızlıdır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 219,
      "topic": "py_veri_yapilari",
      "question": "Bir listenin sonuna yeni bir eleman eklemek için hangi metod kullanılır?",
      "options": [
        "push()",
        "add()",
        "insert_end()",
        "append()"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 220,
      "topic": "py_veri_yapilari",
      "question": "liste = [1, 2, 3] verildiğinde liste.pop() çağrılırsa ne olur?",
      "options": [
        "Listenin son elemanı (3) silinir ve döndürülür",
        "Listenin ilk elemanı silinir",
        "Tüm liste temizlenir",
        "Hata verir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 221,
      "topic": "py_veri_yapilari",
      "question": "a = [1, 2, 3] ve b = a yapıldıktan sonra b.append(4) denirse a nın durumu ne olur?",
      "options": [
        "[1, 2, 3]",
        "[1, 2, 3, 4] (Çünkü b ve a bellekte aynı listeyi referans alır)",
        "[4]",
        "Hata verir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 222,
      "topic": "py_veri_yapilari",
      "question": "Tek elemanlı bir tuple tanımlamak için doğru yazım hangisidir?",
      "options": [
        "t = (5)",
        "t = tuple(5)",
        "t = (5,)",
        "t = [5]"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 223,
      "topic": "py_veri_yapilari",
      "question": "Sözlükten (dict) var olmayan bir anahtar d[\"olmayan\"] şeklinde çağrılırsa ne gerçekleşir?",
      "options": [
        "None döner",
        "Boş string döner",
        "Otomatik olarak 0 değeri atanır",
        "KeyError hatası fırlatılır"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 224,
      "topic": "py_veri_yapilari",
      "question": "Sözlükte bir anahtara güvenli erişip yoksa varsayılan değer dönmesini sağlayan metod hangisidir?",
      "options": [
        "d.get()",
        "d.find()",
        "d.search()",
        "d.fetch()"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 225,
      "topic": "py_veri_yapilari",
      "question": "kume = {1, 2, 2, 3, 3, 3} kümesinin eleman sayısı (len(kume)) kaçtır?",
      "options": [
        "6",
        "3",
        "1",
        "Hata verir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 226,
      "topic": "py_veri_yapilari",
      "question": "İki kümenin ortak elemanlarını (kesişim) bulmak için hangi operatör kullanılır?",
      "options": [
        "|",
        "^",
        "&",
        "-"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 227,
      "topic": "py_veri_yapilari",
      "question": "collections modülündeki defaultdict un standart dict e göre en büyük avantajı nedir?",
      "options": [
        "Daha az bellek harcar",
        "Sadece sayılarla çalışır",
        "Sıralamayı garanti eder",
        "Olmayan bir anahtara erişildiğinde KeyError vermek yerine varsayılan bir değer üretir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 228,
      "topic": "py_kosullar_donguler",
      "question": "Python da \"else if\" koşulu hangi anahtar kelime ile yazılır?",
      "options": [
        "elif",
        "else if",
        "elseif",
        "elsif"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 229,
      "topic": "py_kosullar_donguler",
      "question": "range(2, 10, 2) fonksiyonu hangi sayıları üretir?",
      "options": [
        "2, 3, 4, 5, 6, 7, 8, 9, 10",
        "2, 4, 6, 8",
        "2, 4, 6, 8, 10",
        "4, 6, 8"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 230,
      "topic": "py_kosullar_donguler",
      "question": "Bir döngüde o anki adımı atlayıp bir sonraki iterasyona geçmek için ne kullanılır?",
      "options": [
        "break",
        "pass",
        "continue",
        "skip"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 231,
      "topic": "py_kosullar_donguler",
      "question": "for döngüsünün arkasına yazılan else bloğu (for-else) ne zaman çalışır?",
      "options": [
        "Döngü break ile kırıldığında",
        "Her iterasyonda",
        "Döngü hiç çalışmadığında",
        "Döngü break ile kesilmeden normal şekilde tamamlandığında"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 232,
      "topic": "py_kosullar_donguler",
      "question": "Döngü içinde hem indeksi hem de elemanı aynı anda almak için hangi fonksiyon kullanılır?",
      "options": [
        "enumerate()",
        "zip()",
        "range()",
        "index()"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 233,
      "topic": "py_kosullar_donguler",
      "question": "zip([\"a\", \"b\"], [1, 2]) ifadesi döngüde ne üretir?",
      "options": [
        "[\"a\", \"b\", 1, 2]",
        "(\"a\", 1) ve (\"b\", 2)",
        "{\"a\": 1, \"b\": 2}",
        "(\"a\", \"b\")"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 234,
      "topic": "py_fonksiyonlar",
      "question": "Python da fonksiyon tanımlamak için hangi anahtar kelime kullanılır?",
      "options": [
        "function",
        "fn",
        "def",
        "func"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 235,
      "topic": "py_fonksiyonlar",
      "question": "Bir fonksiyon açıkça bir değer return etmezse varsayılan dönüş değeri ne olur?",
      "options": [
        "0",
        "False",
        "undefined",
        "None"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 236,
      "topic": "py_fonksiyonlar",
      "question": "def topla(*args) parametresindeki *args fonksiyon içine hangi tipte gelir?",
      "options": [
        "Demet (tuple)",
        "Liste (list)",
        "Sözlük (dict)",
        "Küme (set)"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 237,
      "topic": "py_fonksiyonlar",
      "question": "def kaydet(**kwargs) fonksiyonuna isim=\"Ali\", yas=25 verildiğinde kwargs tipi nedir?",
      "options": [
        "tuple",
        "dict (sözlük)",
        "list",
        "str"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 238,
      "topic": "py_fonksiyonlar",
      "question": "def ekle(x, l=[]) şeklinde mutable default argüman kullanmanın tehlikesi nedir?",
      "options": [
        "SyntaxError verir",
        "Her çağrıda sıfırlanır",
        "Varsayılan liste fonksiyon çağrıları arasında bellekte paylaşılarak kümülatif büyür",
        "Hız problemi yaratır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 239,
      "topic": "py_fonksiyonlar",
      "question": "Fonksiyon içinde global bir değişkenin değerini değiştirmek için hangi anahtar kelime bildirilir?",
      "options": [
        "nonlocal",
        "static",
        "outer",
        "global"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 240,
      "topic": "py_fonksiyonlar",
      "question": "lambda x, y: x * y fonksiyonunun işlevi nedir?",
      "options": [
        "x ve y yi çarpan tek satırlık anonim fonksiyon",
        "x ve y yi toplayan fonksiyon",
        "İki sayının modunu alan fonksiyon",
        "Fonksiyonel döngü"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 241,
      "topic": "py_fonksiyonlar",
      "question": "sorted([(\"Ali\", 80), (\"Veli\", 95)], key=lambda x: x[1]) neye göre sıralar?",
      "options": [
        "İsimlere göre",
        "Notlara göre (ikinci eleman)",
        "Alfabetik tersine",
        "Rastgele"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 242,
      "topic": "py_comprehensions",
      "question": "[x**2 for x in range(5)] list comprehension ının çıktısı nedir?",
      "options": [
        "[1, 4, 9, 16, 25]",
        "[0, 2, 4, 6, 8]",
        "[0, 1, 4, 9, 16]",
        "[1, 2, 3, 4, 5]"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 243,
      "topic": "py_comprehensions",
      "question": "[x for x in [1, 2, 3, 4] if x % 2 == 0] ifadesi ne üretir?",
      "options": [
        "[1, 3]",
        "[0, 0]",
        "[False, True, False, True]",
        "[2, 4]"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 244,
      "topic": "py_comprehensions",
      "question": "{k: v for k, v in [(\"a\", 1), (\"b\", 2)]} ifadesinin çıktısı nedir?",
      "options": [
        "{\"a\": 1, \"b\": 2}",
        "[(\"a\", 1), (\"b\", 2)]",
        "(\"a\", 1, \"b\", 2)",
        "{\"a\", \"b\"}"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 245,
      "topic": "py_comprehensions",
      "question": "(x for x in range(1000000)) yuvarlak parantezli comprehension ne üretir?",
      "options": [
        "1 milyon elemanlı dev bir liste",
        "Bir generator (üreteç) nesnesi (bellekte yer kaplamaz)",
        "Bir tuple",
        "SyntaxError verir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 246,
      "topic": "py_comprehensions",
      "question": "all([True, True, False]) ifadesinin sonucu nedir?",
      "options": [
        "True",
        "None",
        "False",
        "Hata"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 247,
      "topic": "py_comprehensions",
      "question": "any([False, False, True]) ifadesinin sonucu nedir?",
      "options": [
        "Hata",
        "False",
        "None",
        "True"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 248,
      "topic": "py_hata_dosya",
      "question": "Hata yakalamak için hangi blok yapısı kullanılır?",
      "options": [
        "try - except",
        "try - catch",
        "do - catch",
        "test - error"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 249,
      "topic": "py_hata_dosya",
      "question": "try bloğunda hata çıksa da çıkmasa da kesinlikle çalışan blok hangisidir?",
      "options": [
        "else",
        "finally",
        "always",
        "catch"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 250,
      "topic": "py_hata_dosya",
      "question": "Kasıtlı olarak bir hata fırlatmak için hangi anahtar kelime kullanılır?",
      "options": [
        "throw",
        "error",
        "raise",
        "fire"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 251,
      "topic": "py_hata_dosya",
      "question": "with open(\"veri.txt\", \"r\") as f: kalıbının en büyük avantajı nedir?",
      "options": [
        "Dosyayı daha hızlı okur",
        "Salt okunur yapar",
        "Dosyayı şifreler",
        "İşlem bitince veya hata çıksa bile dosyayı otomatik kapatır (close)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 252,
      "topic": "py_hata_dosya",
      "question": "open() fonksiyonunda dosyayı üzerine yazmadan sonuna ekleme yapmak için hangi mod kullanılır?",
      "options": [
        "\"a\" (append)",
        "\"r\"",
        "\"w\"",
        "\"x\""
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 253,
      "topic": "py_hata_dosya",
      "question": "Python sözlüğünü JSON metnine dönüştüren json modülü fonksiyonu hangisidir?",
      "options": [
        "json.parse()",
        "json.dumps()",
        "json.loads()",
        "json.stringify()"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 254,
      "topic": "py_oop",
      "question": "Sınıf başlatıldığında (örnek oluşturulduğunda) otomatik çalışan yapıcı metod hangisidir?",
      "options": [
        "def constructor()",
        "def __new__()",
        "def __init__()",
        "def start()"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 255,
      "topic": "py_oop",
      "question": "Sınıf metodlarında ilk parametre olarak gelen self neyi temsil eder?",
      "options": [
        "Sınıfın kendisini",
        "Python çekirdeğini",
        "Global modülü",
        "Oluşturulan geçerli nesne örneğini (instance)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 256,
      "topic": "py_oop",
      "question": "Bir sınıf niteliğini (attribute) private (özel) yapmak için isminin başına ne konur?",
      "options": [
        "Çift alt çizgi (__)",
        "Tek alt çizgi (_)",
        "private anahtar kelimesi",
        "Kare simgesi (#)"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 257,
      "topic": "py_oop",
      "question": "Bir metodu sanki bir değişken/nitelik gibi parantezsiz (nesne.alan) çağırmak için hangi dekoratör kullanılır?",
      "options": [
        "@classmethod",
        "@property",
        "@staticmethod",
        "@variable"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 258,
      "topic": "py_oop",
      "question": "Alt sınıfta üst sınıfın kurucu metodunu çağırmak için ne yazılır?",
      "options": [
        "parent().__init__()",
        "base().__init__()",
        "super().__init__()",
        "this.__init__()"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 259,
      "topic": "py_oop",
      "question": "print(nesne) dendiğinde kullanıcı dostu metin basılmasını sağlayan dunder metod hangisidir?",
      "options": [
        "__repr__",
        "__show__",
        "__print__",
        "__str__"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 260,
      "topic": "py_oop",
      "question": "len(nesne) çağrısına yanıt verebilmek için sınıfa hangi metod eklenmelidir?",
      "options": [
        "__len__",
        "__count__",
        "__size__",
        "__length__"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 261,
      "topic": "py_ileri",
      "question": "Bir dosyanın doğrudan mı çalıştırıldığını yoksa import mu edildiğini anlamak için hangi kontrol yapılır?",
      "options": [
        "if __run__ == \"__direct__\":",
        "if __name__ == \"__main__\":",
        "if __file__ == \"__entry__\":",
        "if is_main():"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 262,
      "topic": "py_ileri",
      "question": "Bir klasörün Python paketi olarak tanınması için içine geleneksel olarak hangi dosya konur?",
      "options": [
        "package.json",
        "main.py",
        "__init__.py",
        "__package__.py"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 263,
      "topic": "py_ileri",
      "question": "Fonksiyonları sarmalayarak davranışlarını değiştiren @ ile başlayan yapılara ne ad verilir?",
      "options": [
        "Enkapsülatör",
        "Generator",
        "Modülatör",
        "Dekoratör (Decorator)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 264,
      "topic": "py_ileri",
      "question": "Bir fonksiyon içinde return yerine yield kullanılırsa o fonksiyon neye dönüşür?",
      "options": [
        "Generator (Üreteç)",
        "Lambda fonksiyonu",
        "Dekoratör",
        "Asenkron görev"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 265,
      "topic": "py_ileri",
      "question": "Python da CPython uygulamasında birden fazla thread in aynı anda saf Python bayt kodu çalıştırmasını kısıtlayan mekanizma nedir?",
      "options": [
        "V8",
        "GIL (Global Interpreter Lock)",
        "JIT",
        "GC (Garbage Collector)"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    }
  ],
  "csharp": [
    {
      "id": 311,
      "topic": "cs_temeller",
      "question": "Modern .NET Top-Level Statements özelliğinin temel getirisi nedir?",
      "options": [
        "Noktalı virgül ve süslü parantez kurallarını tamamen kaldırması",
        "Tüm yerel değişkenleri otomatik olarak static alana çevirmesi",
        "Program.cs içinde Main ve sınıf sarmalayıcısı olmadan doğrudan kod yazılabilmesi",
        "Kodun derlenmeden doğrudan yorumlanarak çalıştırılması"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 312,
      "topic": "cs_temeller",
      "question": "int a = 12; double b = 3.5; bool ok = false; Console.WriteLine(ok); satırı ne yazdırır?",
      "options": [
        "True",
        "False",
        "0",
        "Derleme hatası"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 313,
      "topic": "cs_temeller",
      "question": "var ad = \"Ada\"; ifadesindeki var hakkında hangi yargı doğrudur?",
      "options": [
        "Tipi çalışma anında atanacak yeni değere göre değişebilir",
        "object ile aynıdır ve değer tiplerini kutular (boxing)",
        "Yalnızca metotların dönüş tipi kısmında kullanılabilir",
        "Tipi derleme zamanında string olarak sabitlenir ve değişmez"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 314,
      "topic": "cs_temeller",
      "question": "const int limit = 10; limit += 5; kodunu derlemek istediğimizde neden hata alınır?",
      "options": [
        "const ile tanımlanan sabitler ilk atamadan sonra değiştirilemez",
        "const yalnızca double ve decimal tipleriyle kullanılabildiği için",
        "+= operatörü sadece döngü blokları içinde geçerli olduğu için",
        "C# tam sayı sabitlerinde büyük harf adı zorunlu kıldığı için"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 315,
      "topic": "cs_temeller",
      "question": "string dil = \"csharp\"; Console.WriteLine($\"Dil: {dil.ToUpper()}\"); çıktısı nedir?",
      "options": [
        "Dil: {dil.ToUpper()}",
        "$Dil: CSHARP",
        "Dil: CSHARP",
        "Dil: dil.ToUpper()"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 316,
      "topic": "cs_operatorler_kosullar",
      "question": "int sonuc = 11 / 4; Console.WriteLine(sonuc); kodu ekrana ne basar?",
      "options": [
        "2.75",
        "2",
        "3",
        "2.0"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 317,
      "topic": "cs_operatorler_kosullar",
      "question": "double f = 6.9; int x = (int)f; Console.WriteLine(x); kodu hangi çıktıyı üretir?",
      "options": [
        "7",
        "6.9",
        "Derleme hatası",
        "6"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 318,
      "topic": "cs_operatorler_kosullar",
      "question": "int x = 5; if (x == 5) { Console.WriteLine(\"A\"); } else if (x > 2) { Console.WriteLine(\"B\"); } ne yazdırır?",
      "options": [
        "A",
        "A ardından B",
        "B",
        "Hiçbir şey yazdırmaz"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 319,
      "topic": "cs_operatorler_kosullar",
      "question": "int a = 5; if (a < 3 && (++a > 0)) { } Console.WriteLine(a); satırı kısa devre kuralına göre ne basar?",
      "options": [
        "6",
        "5",
        "0",
        "True"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 320,
      "topic": "cs_operatorler_kosullar",
      "question": "int p = 60; string g = p switch { >= 80 => \"AA\", >= 50 => \"BB\", _ => \"FF\" }; Console.WriteLine(g); ne yazdırır?",
      "options": [
        "FF",
        "AA",
        "BB",
        "60"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 321,
      "topic": "cs_donguler",
      "question": "int k = 0; for (int i = 0; i < 4; i++) { k += i; } Console.WriteLine(k); kodu ne yazdırır?",
      "options": [
        "6",
        "10",
        "4",
        "3"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 322,
      "topic": "cs_donguler",
      "question": "while ile do-while döngüleri arasındaki temel davranış farkı nedir?",
      "options": [
        "while döngüsü yalnızca diziler üzerinde kullanılabilir",
        "do-while döngüsünde break ve continue komutları kullanılamaz",
        "while her adımda sayacı otomatik olarak bir artırır",
        "do-while koşulu sonda sınadığı için gövdeyi en az bir kez çalıştırır"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 323,
      "topic": "cs_donguler",
      "question": "for (int i = 1; i <= 4; i++) { if (i % 2 == 0) continue; Console.Write(i); } kodu ne yazdırır?",
      "options": [
        "24",
        "13",
        "1234",
        "1"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 324,
      "topic": "cs_koleksiyonlar",
      "question": "string[] a = { \"X\", \"Y\", \"Z\" }; Console.WriteLine(a.Length); kodu hangi değeri basar?",
      "options": [
        "2",
        "4",
        "3",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 325,
      "topic": "cs_koleksiyonlar",
      "question": "var d = new List<int> { 10, 20 }; d.Add(30); d.Clear(); Console.WriteLine(d.Count); ne yazdırır?",
      "options": [
        "3",
        "null",
        "ArgumentOutOfRangeException",
        "0"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 326,
      "topic": "cs_koleksiyonlar",
      "question": "var map = new Dictionary<string, int>(); map[\"tr\"] = 90; Console.WriteLine(map.ContainsKey(\"us\")); ne yazdırır?",
      "options": [
        "False",
        "0",
        "KeyNotFoundException fırlatır",
        "True"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 327,
      "topic": "cs_koleksiyonlar",
      "question": "Dictionary<string, int> yapısında anahtar üzerinden değer aramanın ortalama zaman karmaşıklığı nedir?",
      "options": [
        "O(n)",
        "O(n log n)",
        "O(1)",
        "O(n^2)"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 328,
      "topic": "cs_metodlar",
      "question": "Aşağıdaki metot imzalarından hangisi Method Overloading için geçerli bir ikili değildir?",
      "options": [
        "Aynı adla parametre sayısını farklı tanımlamak",
        "Aynı ad ve aynı parametre listesiyle sadece dönüş tipini değiştirmek",
        "Aynı adla parametre türlerini farklı tanımlamak",
        "Aynı adla farklı sıradaki parametre türlerini kullanmak"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 329,
      "topic": "cs_metodlar",
      "question": "static void Artir(ref int x) { x += 3; } int v = 7; Artir(ref v); Console.WriteLine(v); ne yazdırır?",
      "options": [
        "7",
        "3",
        "Derleme hatası",
        "10"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 330,
      "topic": "cs_temeller",
      "question": "string? t = null; string ad = t ?? \"Varsayılan\"; int[] r = { 1, 2 }; Console.WriteLine(ad); ne basar?",
      "options": [
        "Varsayılan",
        "null",
        "Boş satır",
        "NullReferenceException"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 331,
      "topic": "cs_oop_temel",
      "question": "Bir sınıftan bellekte yeni bir nesne örneği (instance) oluşturulurken çalışan ilk özel yapı hangisidir?",
      "options": [
        "Destructor",
        "Property get bloğu",
        "Interface sözleşmesi",
        "Constructor (Yapıcı metot)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 332,
      "topic": "cs_oop_temel",
      "question": "class P { public string Ad; public P(string Ad) { Ad = Ad; } } yapısında neden this.Ad = Ad; yazılmalıdır?",
      "options": [
        "this yazılmazsa C# değişkeni otomatik olarak const sabitine çevirdiği için",
        "Parametre adı sınıf alanını gölgelediği için nesne alanını ayırt etmek için",
        "Kurucu metot içinde public alanlara doğrudan değer atanamadığı için",
        "this kullanılmadığında Ad değeri diğer tüm nesnelere de kopyalandığı için"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 333,
      "topic": "cs_oop_temel",
      "question": "var h = new Hesap { Sahip = \"Ece\", Bakiye = 100 }; yazım biçimine C#'ta ne ad verilir?",
      "options": [
        "Object Initializer (Nesne Başlatıcı)",
        "Anonymous Record",
        "Operator Overloading",
        "Static Constructor"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 334,
      "topic": "cs_oop_ileri",
      "question": "C# kalıtım modelinde bir sınıf aynı anda kaç temel sınıftan (base class) miras alabilir?",
      "options": [
        "İstediği kadar sınıftan virgülle ayırarak miras alabilir",
        "Yalnızca abstract olmayan sınıflardan miras alabilir",
        "En fazla 1 sınıftan (ancak birden fazla interface uygulayabilir)",
        "Bir sınıftan miras alırsa artık hiçbir interface uygulayamaz"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 335,
      "topic": "cs_oop_ileri",
      "question": "Ata sınıfta 'virtual', alt sınıfta 'override' kullanılmasının temel amacı nedir?",
      "options": [
        "Alt sınıfın yeni alan eklemesini tamamen engellemek",
        "Çalışma zamanında nesnenin gerçek türüne göre davranışı özelleştirmek",
        "Sınıfı bellekte değer tipine dönüştürerek hızlandırmak",
        "Tüm metotları nesne üretmeden static olarak çağırabilmek"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 336,
      "topic": "cs_interface_abstract",
      "question": "sealed class OzelServis : TemelServis { } tanımı diğer sınıflara karşı nasıl bir kısıt getirir?",
      "options": [
        "OzelServis sınıfından new ile nesne örneği üretilemez",
        "OzelServis yalnızca static metotlar içerebilir",
        "TemelServis içindeki hiçbir özelliği okuyamaz",
        "OzelServis sınıfından başka hiçbir sınıf miras alamaz"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 337,
      "topic": "cs_interface_abstract",
      "question": "abstract class ile interface arasındaki temel tasarım farklarından biri hangisidir?",
      "options": [
        "interface tek başına new anahtar kelimesiyle doğrudan örneklenebilir",
        "abstract sınıftan miras alan sınıf birden fazla interface uygulayamaz",
        "abstract sınıf ortak gövdeli metot ve kurucu içerebilir; interface sözleşme sunar",
        "interface içine sadece sabit tamsayı alanları yazılabilir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 338,
      "topic": "cs_generics_records",
      "question": "record Veri(int Id); var x = new Veri(1); var y = new Veri(1); Console.WriteLine(x == y); ne yazdırır?",
      "options": [
        "True",
        "False",
        "1",
        "Derleme hatası"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 339,
      "topic": "cs_oop_ileri",
      "question": "static class Yardimci sınıfının içindeki bir metoda nasıl erişilir?",
      "options": [
        "new Yardimci().MetotAdi() şeklinde örnek üreterek",
        "Yardimci.MetotAdi() şeklinde doğrudan sınıf adı üzerinden",
        "Sadece kalıtım alan bir alt sınıfın constructor'ı içinden",
        "Interface üzerinden referans dönüştürmesi yaparak"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 340,
      "topic": "cs_generics_records",
      "question": "List<T> veya Dictionary<K, V> gibi Generic koleksiyonların sağladığı en önemli güvence nedir?",
      "options": [
        "Her eklenen öğeyi otomatik olarak JSON metnine çevirmesi",
        "Elemanları sabit uzunluklu Stack bellekte tutması",
        "Sadece record tanımları ile çalışabilmesi",
        "Tip güvenliği — uyumsuz tür eklemeyi derleme anında yakalaması"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 341,
      "topic": "cs_hata_yonetimi",
      "question": "try bloğunda hata fırlatılmadığında catch ve finally bloklarının çalışma durumu nedir?",
      "options": [
        "Hem catch hem finally sırayla çalışır",
        "catch atlanır, finally mutlaka çalışır",
        "İkisi de atlanır ve sonraki satıra geçilir",
        "catch çalışır, finally sadece hata olursa çalışır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 342,
      "topic": "cs_hata_yonetimi",
      "question": "Bir metot iş kuralı ihlalinde 'throw new Exception(\"Bakiye yetersiz\");' çalıştırdığında ne olur?",
      "options": [
        "Metot yürütmeyi keser ve hatayı en yakın catch bloğuna iletir",
        "Mesajı konsola yazdırıp metodun kalan satırlarını çalıştırır",
        "catch bloğuna gitmeden varsayılan olarak 0 döndürür",
        "Yalnızca finally bloğunu çalıştırıp hatayı siler"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 343,
      "topic": "cs_linq",
      "question": "Func<int, string> formatla = n => $\"#{n}\"; Console.WriteLine(formatla(7)); ne yazdırır?",
      "options": [
        "7",
        "n => #7",
        "#7",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 344,
      "topic": "cs_linq",
      "question": "var a = new List<int> { 2, 6, 4 }; Console.WriteLine(a.Where(n => n >= 4).Sum()); ne yazdırır?",
      "options": [
        "2",
        "12",
        "6",
        "10"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 345,
      "topic": "cs_linq",
      "question": "var d = new List<int> { 1, 5, 3 }; var r = d.OrderBy(x => x).ToList(); Console.WriteLine(r[0]); ne yazdırır?",
      "options": [
        "1",
        "5",
        "3",
        "Derleme hatası"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 346,
      "topic": "cs_linq",
      "question": "var list = new List<int> { 5, 10 }; Console.WriteLine(list.Any(x => x > 20)); kodu ne yazdırır?",
      "options": [
        "0",
        "null",
        "False",
        "True"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 347,
      "topic": "cs_linq",
      "question": "First() ile FirstOrDefault() arasındaki kritik güvenlik farkı nedir?",
      "options": [
        "FirstOrDefault() yalnızca string listelerinde kullanılabilir",
        "Koşula uyan öğe yoksa First() hata fırlatır, FirstOrDefault() varsayılan döner",
        "First() tüm eşleşmeleri liste olarak döndürür",
        "FirstOrDefault() eşleşme bulursa elemanı listeden siler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 348,
      "topic": "cs_asenkron",
      "question": "using var akis = new DosyaAkisi(); bildiriminin başlıca kullanım amacı nedir?",
      "options": [
        "Nesneyi tüm uygulama boyunca static bellekte tutmak",
        "Dosya adını derleme zamanında sabite dönüştürmek",
        "Metot içindeki try-catch bloğu ihtiyacını ortadan kaldırmak",
        "Kapsam bitiminde Dispose() metodunun otomatik çağrılmasını garantilemek"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 349,
      "topic": "cs_asenkron",
      "question": "Değer döndüren asenkron bir C# metodu (örneğin bir int id üreten) hangi dönüş tipini kullanmalıdır?",
      "options": [
        "Task<int>",
        "void",
        "async int",
        "Task"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 350,
      "topic": "cs_asenkron",
      "question": "static async Task<int> AlAsync() { return await Task.FromResult(42); } metodunun sonucu nasıl alınır?",
      "options": [
        "int v = AlAsync();",
        "Task v = return AlAsync();",
        "int v = await AlAsync();",
        "var v = using AlAsync();"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 436,
      "topic": "cs_proje_mimarisi",
      "question": "// INPUT: 18\nstring g = Console.ReadLine() ?? \"0\"; int.TryParse(g, out int yas); Console.WriteLine(yas * 2); ne yazdırır?",
      "options": [
        "1818",
        "36",
        "0",
        "FormatException"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 437,
      "topic": "cs_proje_mimarisi",
      "question": "Etkileşimli CLI menülerinde kullanıcı çıkış seçeneğini girene kadar menüyü tekrar göstermek için hangi kontrol ikilisi kurulur?",
      "options": [
        "Tek seferlik Console.WriteLine ile sabit dizi tanımlaması",
        "const sabit değişkeni üzerinde döngüsüz aritmetik bölme",
        "Sadece static class içinde çağrılan Dispose() metodu",
        "while döngüsü ve karar bloğu (switch/if) ile çıkış bayrağı"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 438,
      "topic": "cs_proje_mimarisi",
      "question": "enum Seviye { Dusuk = 10, Orta, Yuksek } tanımında (int)Seviye.Yuksek değeri kaçtır?",
      "options": [
        "12",
        "2",
        "11",
        "0"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 439,
      "topic": "cs_generics_records",
      "question": "class Kutu<T> { public T Deger { get; set; } } yapısında neden her T tipi için ayrı sınıf yazmak gerekmez?",
      "options": [
        "C# derleyicisi tüm sınıfları arka planda string türüne dönüştürür",
        "Generic sınıflar sadece int ve bool tiplerini kabul eder",
        "T yer tutucu tip parametresi nesne üretilirken belirlenen türe uyarlanır",
        "Kutu sınıfından bellekte hiçbir zaman birden fazla nesne üretilemez"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 440,
      "topic": "cs_proje_mimarisi",
      "question": "record Kalem(string Ad, int Adet); Console.WriteLine(JsonSerializer.Serialize(new Kalem(\"Silgi\", 3))); ne yazdırır?",
      "options": [
        "{\"Ad\":\"Silgi\",\"Adet\":3}",
        "Silgi: 3",
        "Kalem [Ad=Silgi, Adet=3]",
        "{\"Silgi\":3}"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 441,
      "topic": "cs_proje_mimarisi",
      "question": "string j = \"{\\\"Ad\\\":\\\"Kalem\\\",\\\"Adet\\\":5}\"; var k = JsonSerializer.Deserialize<Kalem>(j); Console.WriteLine(k.Adet + 2); ne basar?",
      "options": [
        "52",
        "5",
        "7",
        "JsonException"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 442,
      "topic": "cs_proje_mimarisi",
      "question": "File.WriteAllText(\"a.txt\", \"Merhaba\"); ardından Console.WriteLine(File.Exists(\"a.txt\")); ne yazdırır?",
      "options": [
        "Merhaba",
        "False",
        "a.txt",
        "True"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 443,
      "topic": "cs_proje_mimarisi",
      "question": "C# 10+ projelerinde dosya başındaki 'namespace Uygulama.Modeller;' söz diziminin işlevi nedir?",
      "options": [
        "Dosyayı otomatik olarak System.IO ile diske yazdırmak",
        "Dosyadaki türleri ilgili ad alanı altında gruplamak ve ek parantez girintisini kaldırmak",
        "Sınıf içindeki tüm metotları çalışma zamanında asenkron yapmak",
        "NuGet paketlerini internetten indirip projeye kurmak"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 444,
      "topic": "cs_proje_mimarisi",
      "question": "Katmanlı mimaride Model, Repository ve Service katmanlarının görev dağılımı hangisinde doğru verilmiştir?",
      "options": [
        "Model veriyi taşır, Repository depolamayı yönetir, Service iş kurallarını yürütür",
        "Model dosyaya yazar, Service sadece UI çizer, Repository veritabanını siler",
        "Service sadece sabit tutar, Model iş kuralı koşturur, Repository JSON üretmez",
        "Tüm katmanlar aynı tek sınıfta static metot olarak yazılır"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 445,
      "topic": "cs_proje_mimarisi",
      "question": "Dosyaya yazılmış JSON sipariş listesini geri yükleyip onaylı tutarı toplarken hangi metod zinciri kullanılır?",
      "options": [
        "JsonSerializer.Serialize(File.Exists(yol)).OrderBy(...).Count()",
        "File.WriteAllText(yol).Select(...).FirstOrDefault()",
        "JsonSerializer.Deserialize<List<Siparis>>(File.ReadAllText(yol)).Where(...).Sum(...)",
        "Console.ReadLine().Deserialize<Siparis>().Clear()"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    }
  ],
  "sql": [
    {
      "id": 351,
      "topic": "Temel Sorgu",
      "question": "ogrenciler tablosundan yalnızca ad ve puan sütunlarını çekmek için hangi sorgu yazılır?",
      "options": [
        "FETCH ad, puan IN ogrenciler;",
        "SELECT ad, puan FROM ogrenciler;",
        "GET ogrenciler(ad, puan);",
        "READ ad, puan OF ogrenciler;"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 352,
      "topic": "Takma Ad (AS)",
      "question": "SELECT ad AS ogrenci, puan AS skor FROM ogrenciler; sorgusu kalıcı tabloyu değiştirir mi?",
      "options": [
        "Evet, tablodaki sütun adlarını kalıcı olarak değiştirir",
        "Evet, ancak yalnızca yönetici yetkisi varsa kalıcı olur",
        "Hayır, fakat yeni sanal bir VIEW oluşturur",
        "Hayır, yalnızca sorgu çıktısındaki sütun başlıklarını geçici olarak yeniden adlandırır"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 353,
      "topic": "WHERE Filtresi",
      "question": "SELECT ad FROM ogrenciler WHERE sehir = 'Ankara' AND puan >= 90; ifadesinde (Ayşe: Ankara/92, Elif: Ankara/85) kimi döndürür?",
      "options": [
        "Yalnızca Ayşe satırını",
        "Hem Ayşe hem Elif satırlarını",
        "Yalnızca Elif satırını",
        "Hiçbir satırı"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 354,
      "topic": "AND / OR Önceliği",
      "question": "WHERE (sehir = 'İstanbul' OR sehir = 'Ankara') AND burslu = false ifadesinde parantez neden gereklidir?",
      "options": [
        "PostgreSQL parantezsiz OR kullanımında hata verdiği için",
        "Metin değerlerini tek tırnak içinde bağlamak için",
        "AND işlecini OR'dan önce çalıştıran varsayılan önceliği kontrol etmek için",
        "Sorguya ORDER BY eklemeyi zorunlu kılmamak için"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 355,
      "topic": "ORDER BY & LIMIT",
      "question": "SELECT ad, fiyat FROM urunler ORDER BY fiyat DESC LIMIT 1; sorgusu ne döndürür?",
      "options": [
        "Fiyatı en düşük olan 1 ürünü (Mouse, 600)",
        "Fiyatı en yüksek olan 1 ürünü (Laptop, 25000)",
        "Fiyatı 1 TL olan tüm ürünleri",
        "Tablodaki ilk eklenen ürünü rastgele"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 356,
      "topic": "Sayfalama (OFFSET)",
      "question": "Her sayfada 10 kayıt gösteren bir API'de 3. sayfayı getirmek için LIMIT ve OFFSET değerleri ne olmalıdır?",
      "options": [
        "LIMIT 10 OFFSET 30",
        "LIMIT 20 OFFSET 10",
        "LIMIT 3 OFFSET 10",
        "LIMIT 10 OFFSET 20"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 357,
      "topic": "DISTINCT",
      "question": "4 şehir değerinin (İstanbul, Ankara, İstanbul, İzmir) bulunduğu listede SELECT COUNT(DISTINCT sehir) sonucu kaçtır?",
      "options": [
        "3",
        "4",
        "2",
        "1"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 358,
      "topic": "BETWEEN Sınırları",
      "question": "WHERE fiyat BETWEEN 600 AND 1400 koşulu Mouse (600) ve Klavye (1400) ürünlerini kapsar mı?",
      "options": [
        "Hayır, yalnızca 601..1399 arasındaki değerleri seçer",
        "Yalnızca alt sınır 600'ü alır, 1400'ü dışlar",
        "Evet, BETWEEN alt ve üst sınırların ikisini de dahil eder",
        "Yalnızca sayısal olmayan tarihlerde çalışır"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 359,
      "topic": "IN vs OR",
      "question": "WHERE kategori IN ('Elektronik', 'Ofis') ifadesinin eşdeğeri hangisidir?",
      "options": [
        "WHERE kategori = 'Elektronik' AND kategori = 'Ofis'",
        "WHERE kategori = 'Elektronik' OR kategori = 'Ofis'",
        "WHERE kategori LIKE 'Elektronik%'",
        "WHERE kategori BETWEEN 'Elektronik' AND 'Ofis'"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 360,
      "topic": "LIKE & Jokerler",
      "question": "ad LIKE 'A%' kalıbı hangi isimleri eşleştirir?",
      "options": [
        "Yalnızca iki harfli 'A' ile biten isimleri",
        "İçinde 'A' harfi geçmeyen tüm isimleri",
        "Tam olarak 'A%' metnine eşit isimleri",
        "Büyük 'A' harfiyle başlayan tüm uzunluktaki isimleri"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 361,
      "topic": "ILIKE Farkı",
      "question": "PostgreSQL'de LIKE yerine ILIKE kullanmanın sağladığı avantaj nedir?",
      "options": [
        "Büyük-küçük harf duyarlılığı olmadan kalıp araması yapar",
        "Yüzde (%) yerine yıldız (*) jokerini çalıştırır",
        "Yalnızca tam sayılar üzerinde kalıp araması yapar",
        "Sütun verilerini kalıcı olarak küçük harfe çevirir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 362,
      "topic": "NULL Mantığı",
      "question": "musteriler tablosunda email değeri NULL olan Dila'yı seçmek için doğru WHERE koşulu hangisidir?",
      "options": [
        "WHERE email = NULL",
        "WHERE email = ''",
        "WHERE email IS NULL",
        "WHERE email == 'NULL'"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 363,
      "topic": "COALESCE",
      "question": "COALESCE(email, 'Yok') ifadesi Dila (email: NULL) ve Ahmet (email: 'ahmet@cod.dev') için sırasıyla ne döndürür?",
      "options": [
        "'Yok' ve 'Yok'",
        "'Yok' ve 'ahmet@cod.dev'",
        "NULL ve 'ahmet@cod.dev'",
        "'ahmet@cod.dev' ve 'Yok'"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 364,
      "topic": "Aritmetik & NULL",
      "question": "SELECT 100 + COALESCE(NULL, 0) * 5; ifadesinin sonucu nedir?",
      "options": [
        "NULL",
        "500",
        "0",
        "100"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 365,
      "topic": "Metin Fonksiyonu",
      "question": "SELECT LENGTH(TRIM('  SQL  ')); sorgusunun döndüreceği değer kaçtır?",
      "options": [
        "3",
        "7",
        "5",
        "0"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 366,
      "topic": "Yuvarlama & CAST",
      "question": "SELECT CAST(ROUND(14.6) AS INT); ifadesinin çıktısı nedir?",
      "options": [
        "14",
        "14.6",
        "15",
        "14.0"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 367,
      "topic": "CASE WHEN",
      "question": "SELECT CASE WHEN stok < 10 THEN 'Kritik' ELSE 'Yeterli' END FROM urunler WHERE ad = 'Masa'; (stok=8) ne üretir?",
      "options": [
        "'Yeterli'",
        "'Kritik'",
        "8",
        "NULL"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 368,
      "topic": "COUNT(*) vs COUNT(col)",
      "question": "5 satırlı tabloda 2 satırda bonus NULL ise SELECT COUNT(*), COUNT(bonus) sonucu nedir?",
      "options": [
        "5 ve 5",
        "3 ve 3",
        "2 ve 5",
        "5 ve 3"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 369,
      "topic": "Toplama & AVG",
      "question": "Sayıları 10, 20 ve NULL olan üç satırda AVG(deger) sonucu kaçtır?",
      "options": [
        "10",
        "30",
        "15",
        "NULL"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 370,
      "topic": "GROUP BY Kuralı",
      "question": "SELECT kategori, AVG(fiyat) FROM urunler; sorgusu neden hata fırlatır?",
      "options": [
        "kategori sütunu GROUP BY içinde yer almadığı için",
        "AVG fonksiyonu metin sütunlarıyla yan yana yazılamadığı için",
        "ORDER BY belirtilmeden AVG hesaplanamadığı için",
        "kategori sütununa takma ad (AS) verilmediği için"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 371,
      "topic": "WHERE vs HAVING",
      "question": "WHERE ve HAVING arasındaki temel görev ayrımı hangisidir?",
      "options": [
        "WHERE yalnız metinleri, HAVING yalnız sayıları filtreler",
        "HAVING her zaman WHERE'den önce çalıştırılır",
        "Aralarında yalnızca yazım farkı vardır, ikisi de aynıdır",
        "WHERE gruplamadan önce tekil satırları, HAVING ise GROUP BY sonrası özet grupları süzer"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 372,
      "topic": "Çoklu GROUP BY",
      "question": "SELECT departman_id, COUNT(*) FROM calisanlar GROUP BY departman_id HAVING COUNT(*) >= 2; nasıl bir çıktı verir?",
      "options": [
        "2'den fazla departmana bağlı tek çalışanları",
        "Yalnızca 2 veya daha fazla çalışanı bulunan departmanların ID ve sayılarını",
        "Tüm departmanları 0 olanlar dahil eksiksiz listeler",
        "Yalnızca ilk 2 departmanın toplam maaşını"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 373,
      "topic": "CREATE TABLE & SERIAL",
      "question": "Birincil kimliğin her INSERT'te otomatik artması için PostgreSQL'de hangi tip kullanılır?",
      "options": [
        "AUTO_TEXT PRIMARY KEY",
        "NUMBER UNIQUE",
        "SERIAL PRIMARY KEY",
        "CHECK INT"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 374,
      "topic": "CHECK Kısıtı",
      "question": "CREATE TABLE hesap (bakiye INT CHECK (bakiye >= 0)); tablosuna (-50) eklenirse ne olur?",
      "options": [
        "Check constraint violation hatası ile kayıt eklenmesi engellenir",
        "Bakiye otomatik olarak 0'a yuvarlanıp eklenir",
        "Yalnızca uyarı verilir ama satır yine de yazılır",
        "Kayıt eklenir ancak SELECT sırasında görünmez"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 375,
      "topic": "FOREIGN KEY",
      "question": "FOREIGN KEY (musteri_id) REFERENCES musteriler(id) kısıtının amacı nedir?",
      "options": [
        "Müşteri silindiğinde tüm veritabanını şifrelemek",
        "Sütundaki tüm metinlerin büyük harfle yazılmasını sağlamak",
        "Tablodaki satırların alfabetik sıralı kalmasını sağlamak",
        "Siparişlerin yalnızca veritabanında gerçekten var olan bir müşteriye ait olmasını zorunlu kılmak"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 376,
      "topic": "INSERT & DEFAULT",
      "question": "rol TEXT DEFAULT 'Uye' tanımlı tabloda INSERT INTO uyeler (id, ad) VALUES (1, 'Ece'); yazılırsa rol ne olur?",
      "options": [
        "NULL",
        "'Uye'",
        "''",
        "Hata verir çünkü rol değeri yazılmamıştır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 377,
      "topic": "UPDATE Riski",
      "question": "UPDATE musteriler SET segment = 'VIP'; ifadesi WHERE olmadan çalıştırılırsa ne olur?",
      "options": [
        "Tablodaki tüm müşterilerin segmenti kalıcı olarak 'VIP' olur",
        "Yalnızca ilk sıradaki müşteri güncellenir",
        "Güvenlik gereği 0 satır güncellenip uyarı döner",
        "Sözdizimi hatası fırlatılır"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 378,
      "topic": "DELETE vs TRUNCATE",
      "question": "Bir log tablosundaki milyonlarca satırın tamamını en hızlı şekilde sıfırlamak için hangi komut seçilir?",
      "options": [
        "DROP COLUMN * FROM loglar;",
        "UPDATE loglar SET * = NULL;",
        "TRUNCATE TABLE loglar;",
        "SELECT DELETE FROM loglar;"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 379,
      "topic": "ALTER TABLE",
      "question": "Var olan urunler tablosuna yeni bir kdv_orani INT sütunu eklemek için hangi komut kullanılır?",
      "options": [
        "UPDATE TABLE urunler NEW COLUMN kdv_orani INT;",
        "INSERT COLUMN kdv_orani INTO urunler;",
        "CREATE COLUMN kdv_orani ON urunler;",
        "ALTER TABLE urunler ADD COLUMN kdv_orani INT;"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 380,
      "topic": "DROP TABLE",
      "question": "DROP TABLE IF EXISTS yedekler; ifadesindeki IF EXISTS neden önemlidir?",
      "options": [
        "Tablo doluysa verileri otomatik başka tabloya kopyalar",
        "yedekler tablosu yoksa betiğin hata verip durmasını önler",
        "Silinen tabloyu gizli modda saklamaya devam eder",
        "Yalnızca boş satırları temizleyip tabloyu ayakta bırakır"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 381,
      "topic": "RETURNING",
      "question": "INSERT INTO gorevler (baslik) VALUES ('Test') RETURNING id; sorgusunun sonucu nedir?",
      "options": [
        "Tablodaki tüm görevlerin toplam sayısını döndürür",
        "Yeni eklenen satırı testten sonra otomatik siler",
        "Yeni eklenen kaydın otomatik üretilen id değerini tablo olarak döndürür",
        "Önceki silinmiş kaydın kimliğini gösterir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 382,
      "topic": "INNER JOIN",
      "question": "calisanlar INNER JOIN departmanlar ON c.departman_id = d.id sorgusu departman_id = NULL olan Okan'ı neden içermez?",
      "options": [
        "INNER JOIN yalnızca her iki tarafta geçerli eşleşmesi bulunan satırları döndürür",
        "NULL değer taşıyan satırlar daima veritabanından gizlenir",
        "Okan'ın adı alfabetik olarak sona kaldığı için kesilir",
        "ON koşulu sadece ilk 5 satırı okur"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 383,
      "topic": "LEFT JOIN",
      "question": "Tüm müşterileri ve varsa sipariş tarihlerini getirmek için (siparişi olmayanlar dahil) hangi JOIN kullanılır?",
      "options": [
        "musteriler m INNER JOIN siparisler s ON m.id = s.musteri_id",
        "musteriler m LEFT JOIN siparisler s ON m.id = s.musteri_id",
        "musteriler m CROSS JOIN siparisler s",
        "musteriler m RIGHT JOIN siparisler s ON m.id = s.musteri_id"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 384,
      "topic": "FULL OUTER JOIN",
      "question": "Hem eşleşmeyen sol satırları hem de eşleşmeyen sağ satırları tek çıktıda tutan birleştirme türü hangisidir?",
      "options": [
        "INNER JOIN",
        "SELF JOIN",
        "NATURAL LEFT JOIN",
        "FULL OUTER JOIN"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 385,
      "topic": "SELF JOIN",
      "question": "calisanlar tablosundaki her çalışanın adını kendi yöneticisinin adıyla yan yana listelemek için ne yapılır?",
      "options": [
        "Ayrı bir yonetici tablosu kopyası fiziksel olarak oluşturulur",
        "CROSS JOIN kullanılarak tüm olası ikililer çarpılır",
        "calisanlar tablosu iki farklı takma adla (c ve y) c.yonetici_id = y.id üzerinden kendiyle JOIN edilir",
        "GROUP BY yonetici_id yazılarak isimler yan yana dizilir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 386,
      "topic": "Skaler Alt Sorgu",
      "question": "SELECT ad, fiyat FROM urunler WHERE fiyat > (SELECT AVG(fiyat) FROM urunler); neyi bulur?",
      "options": [
        "Ortalama ürün fiyatının üstünde satılan pahalı ürünleri",
        "Fiyatı en düşük olan tek bir ürünü",
        "Kendi kategorisinin altındaki tüm ürünleri",
        "Ortalama fiyatı ürün fiyatından büyük olan kategorileri"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 387,
      "topic": "EXISTS vs IN",
      "question": "Büyük alt tablolarda eşleşme bulunup bulunmadığını hızlı sınamak için WHERE EXISTS (SELECT 1 ...) neden avantajlıdır?",
      "options": [
        "Alt sorgudaki tüm satırları önce belleğe sıralayıp saklar",
        "İlk eşleşen satırı bulduğu anda aramayı erken sonlandırır ve NULL değer tuzağına düşmez",
        "Sadece eşitlik (=) yerine yaklaşık tahmin üretir",
        "Otomatik olarak ana tabloya yeni bir PRIMARY KEY ekler"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 388,
      "topic": "UNION vs UNION ALL",
      "question": "İki SELECT sorgusunda da 'İstanbul' sonucu varsa UNION ile UNION ALL çıktı sayıları nasıl fark gösterir?",
      "options": [
        "UNION ALL tekrarları elerken UNION tümünü korur",
        "UNION yan yana sütun ekler, UNION ALL alt alta ekler",
        "İkisi her zaman birebir aynı satır sayısını döndürür",
        "UNION tekrarlanan 'İstanbul'u teke indirir; UNION ALL ikisini de korur"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 389,
      "topic": "CTE (WITH)",
      "question": "WITH en_iyiler AS (SELECT * FROM ogrenciler WHERE puan >= 90) SELECT ad FROM en_iyiler; yapısına ne ad verilir?",
      "options": [
        "Common Table Expression (CTE / Ortak Tablo İfadesi)",
        "Materialized Cluster Index",
        "Cascading Foreign Trigger",
        "Savepoint Transaction View"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 390,
      "topic": "ROW_NUMBER()",
      "question": "SELECT ad, ROW_NUMBER() OVER (ORDER BY puan DESC) AS sira FROM ogrenciler WHERE puan IS NOT NULL; puanı 98, 95, 92 olanlara sira olarak ne verir?",
      "options": [
        "1, 1, 2 (eşitlik korumalı sıra)",
        "3, 2, 1 (sondan başa sıra)",
        "1, 2, 3 (her satıra benzersiz artan sıra numarası)",
        "Her satır için toplam puanı"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 456,
      "topic": "RANK() vs DENSE_RANK()",
      "question": "Aynı puana sahip iki kişi 1. sırada yer alıyorsa bir sonraki kişiye DENSE_RANK() kaçıncı sırayı verir?",
      "options": [
        "3",
        "2",
        "1",
        "4"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 457,
      "topic": "PARTITION BY",
      "question": "SUM(tutar) OVER (PARTITION BY musteri_id) ifadesinin GROUP BY musteri_id'den farkı nedir?",
      "options": [
        "Her müşteri için tek bir satır bırakıp diğer siparişleri gizler",
        "Müşteri bazında tutarların yalnızca ortalamasını alır",
        "Siparişleri silip yeni özet tablo kaydeder",
        "Her siparişi ayrı satır olarak korurken yanına o müşterinin toplam harcamasını ekler"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "zor"
    },
    {
      "id": 458,
      "topic": "Kümülatif & LAG",
      "question": "Sipariş tutarları sırayla 1000, 2500, 500 iken 2. satırda LAG(tutar, 1, 0) OVER (ORDER BY id) ne döndürür?",
      "options": [
        "1000",
        "2500",
        "500",
        "0"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 459,
      "topic": "CREATE VIEW",
      "question": "CREATE VIEW vip_musteri AS SELECT ad FROM musteriler WHERE segment = 'VIP'; disk alanına yeni bir kopya tablo yazar mı?",
      "options": [
        "Evet, müşterilerin tam yedeğini ayrı dosya olarak kopyalar",
        "Evet, ama yalnızca 24 saat boyunca geçerli kalır",
        "Hayır, VIEW yalnızca sorgunun tanımını saklar ve çağrıldığında canlı veriyi okur",
        "Hayır, ancak ana tabloyu salt okunur hale getirir"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 460,
      "topic": "INDEX & EXPLAIN",
      "question": "Milyonlarca satırlık tabloda WHERE email = '...' sorgusunu Seq Scan yerine Index Scan yapmanın yolu nedir?",
      "options": [
        "email sütunu üzerinde CREATE INDEX ile dizin oluşturmak",
        "email sütununa ORDER BY DESC ekleyip limiti kaldırmak",
        "Tabloya yeni bir CHECK kısıtı eklemek",
        "SELECT * yerine SELECT DISTINCT kullanmak"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 461,
      "topic": "ACID Kavramı",
      "question": "Transaction (BEGIN/COMMIT/ROLLBACK) mekanizmasındaki 'Atomicity (Bölünmezlik)' ilkesi neyi garanti eder?",
      "options": [
        "Birden fazla kullanıcının aynı satırı sınırsız bozmasını",
        "Tablonun disk yerine yalnızca tarayıcı belleğinde yaşamasını",
        "İşlem içindeki adımların ya tamamının kalıcı olarak uygulanmasını ya da hata halinde hepsinin geri alınmasını",
        "Tüm sütunların otomatik olarak tam sayı tipine çevrilmesini"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 462,
      "topic": "ROLLBACK Etkisi",
      "question": "BEGIN; DELETE FROM urunler WHERE id = 2; ROLLBACK; çalıştırıldıktan sonra 2 numaralı ürünün durumu nedir?",
      "options": [
        "Ürün silinmiş olarak kalır çünkü DELETE geri alınamaz",
        "Yalnızca ürünün adı silinir, fiyatı korunur",
        "Tablodaki diğer tüm ürünler de silinir",
        "Geri alma işlemi silmeyi tamamen iptal ettiği için 2 numaralı ürün hala tablodadır"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 463,
      "topic": "SAVEPOINT",
      "question": "BEGIN; INSERT A; SAVEPOINT p1; DELETE B; ROLLBACK TO SAVEPOINT p1; COMMIT; sonunda tablo ne durumda olur?",
      "options": [
        "Hem A eklenmesi hem B silinmesi tamamen iptal edilir",
        "A eklenmiş olarak kalır, B silme işlemi ise geri alındığı için B de korunur",
        "B silinmiş kalır, A ise geri alınır",
        "SAVEPOINT sonrası COMMIT çalıştırılamadığı için hata verir"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 464,
      "topic": "Normalizasyon (1NF)",
      "question": "Aynı satırda telefonlar sütununa '0555111, 0532222' yazmak yerine her telefon için ayrı ilişkili satır tutmak hangi formun gereğidir?",
      "options": [
        "3. Normal Form geçişken bağımlılık silme kuralı",
        "İndeks sıkıştırma kuralı",
        "1. Normal Form (1NF - atomik hücre değeri kuralı)",
        "Kümülatif pencere gruplama kuralı"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 465,
      "topic": "Sorgu Yürütme Sırası",
      "question": "SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY ve LIMIT bölümlerinin mantıksal çalışma sırası hangisidir?",
      "options": [
        "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT",
        "SELECT -> FROM -> WHERE -> ORDER BY -> GROUP BY -> HAVING -> LIMIT",
        "WHERE -> FROM -> SELECT -> GROUP BY -> HAVING -> LIMIT -> ORDER BY",
        "FROM -> GROUP BY -> HAVING -> WHERE -> SELECT -> LIMIT -> ORDER BY"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    }
  ],
  "cpp": [
    {
      "id": 391,
      "topic": "cpp_temeller_io",
      "question": "#include <iostream>\nint main() { std::cout << \"A\"; return 0; } yapısında main() dönüş tipi neden int olmalıdır?",
      "options": [
        "Ekrana her zaman dönüş değerini otomatik olarak yazdırabilmek için",
        "İşletim sistemine programın başarı veya hata çıkış kodunu bildirmek için",
        "İçeride ondalıklı sayılar kullanılmasını tamamen engellemek için",
        "sizeof operatörünün yalnızca 4 bayt döndürmesini sağlamak için"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 392,
      "topic": "cpp_temeller_io",
      "question": "auto x = 3.14; std::cout << sizeof(x); kodu standart 64-bit sistemde ne yazdırır?",
      "options": [
        "4",
        "1",
        "3",
        "8"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 393,
      "topic": "cpp_temeller_io",
      "question": "constexpr int limit = 10 * 5; ifadesinin klasik const int limit yerine avantajı nedir?",
      "options": [
        "Değerin kesinlikle derleme anında (compile-time) hesaplanmasını garantilemesi",
        "Program çalışırken değeri kullanıcı girdisiyle değiştirmeye izin vermesi",
        "Bellekte Heap bölgesinde dinamik olarak alan kiralaması",
        "std::cin ile okunan satırları otomatik olarak sayıya çevirmesi"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 394,
      "topic": "cpp_temeller_io",
      "question": "std::cout << 7 / 2 << \" \" << static_cast<double>(7) / 2; kodu ekrana ne yazdırır?",
      "options": [
        "3.5 3.5",
        "3 3",
        "3 3.5",
        "4 3.5"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 395,
      "topic": "cpp_kontrol_donguler",
      "question": "Büyük nesnelerden oluşan bir vector üzerinde kopyalama yapmadan salt okunur gezmek için hangisi yazılır?",
      "options": [
        "for (auto x : liste)",
        "for (const auto& x : liste)",
        "for (const auto* x : liste)",
        "while (liste++ > 0)"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 396,
      "topic": "cpp_temeller_io",
      "question": "// INPUT: 12 8\nint a = 0; int b = 0; std::cin >> a >> b; std::cout << (a - b); ne yazdırır?",
      "options": [
        "20",
        "12 8",
        "Derleme hatası",
        "4"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 397,
      "topic": "cpp_kontrol_donguler",
      "question": "int s = 0; for (int i = 1; i <= 5; i++) { if (i == 3) continue; if (i == 5) break; s += i; } std::cout << s; ne basar?",
      "options": [
        "7",
        "12",
        "15",
        "3"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 398,
      "topic": "cpp_kontrol_donguler",
      "question": "int x = 8; do { x++; } while (x < 3); std::cout << x; kodu ne yazdırır?",
      "options": [
        "8",
        "3",
        "9",
        "Sonsuz döngüye girer"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 399,
      "topic": "cpp_kontrol_donguler",
      "question": "int n = 2; switch (n) { case 1: std::cout << \"X\"; case 2: std::cout << \"Y\"; default: std::cout << \"Z\"; } ne basar?",
      "options": [
        "Y",
        "YZ",
        "Z",
        "XYZ"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 400,
      "topic": "cpp_temeller_io",
      "question": "std::string s = \"Merhaba\"; std::cout << s.substr(1, 3); ifadesi konsola ne yazdırır?",
      "options": [
        "Mer",
        "erha",
        "rha",
        "erh"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 401,
      "topic": "cpp_fonksiyonlar_referanslar",
      "question": "void degistir(int& r) { r = 40; } int a = 10; degistir(a); std::cout << a; kodu ne basar?",
      "options": [
        "40",
        "10",
        "50",
        "Derleme hatası"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 402,
      "topic": "cpp_fonksiyonlar_referanslar",
      "question": "void dene(int x) { x = 99; } int a = 15; dene(a); std::cout << a; kodu ekrana ne yazdırır?",
      "options": [
        "99",
        "0",
        "15",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 403,
      "topic": "cpp_fonksiyonlar_referanslar",
      "question": "C++'ta aynı ada sahip ancak farklı parametre türleri/sayıları alan fonksiyonlar yazmaya ne ad verilir?",
      "options": [
        "Pointer Dereferencing",
        "Function Overloading",
        "RAII Wrapping",
        "Template Specialization"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 404,
      "topic": "cpp_pointer_bellek",
      "question": "int x = 12; int* p = &x; *p += 8; std::cout << x; kodu konsola ne yazdırır?",
      "options": [
        "12",
        "8",
        "0x20",
        "20"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "kolay"
    },
    {
      "id": 405,
      "topic": "cpp_pointer_bellek",
      "question": "int* p = nullptr; satırından hemen sonra std::cout << *p; çalıştırılırsa ne olur?",
      "options": [
        "Çalışma anında SIGSEGV (Null pointer dereference) hatası verir",
        "Ekrana güvenli biçimde 0 yazdırır",
        "Otomatik olarak Heap'te yeni int ayırır",
        "Ekrana nullptr metnini yazdırır"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 406,
      "topic": "cpp_pointer_bellek",
      "question": "int dizi[4] = { 2, 4, 6, 8 }; std::cout << sizeof(dizi) / sizeof(dizi[0]); ne basar?",
      "options": [
        "16",
        "8",
        "4",
        "2"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 407,
      "topic": "cpp_pointer_bellek",
      "question": "int* p = new int[5]; ile ayrılan dinamik bellek bloğu hangi ifadeyle sızıntı olmadan iade edilir?",
      "options": [
        "delete p;",
        "delete[] p;",
        "p.clear();",
        "remove(p);"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 408,
      "topic": "cpp_pointer_bellek",
      "question": "std::vector<int> v = { 10, 20 }; v.push_back(30); std::cout << v.size() << \" \" << v.at(2); ne basar?",
      "options": [
        "2 20",
        "3 20",
        "std::out_of_range fırlatır",
        "3 30"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 409,
      "topic": "cpp_pointer_bellek",
      "question": "new ile alınan adresi sildikten sonra p = nullptr; ataması yapmamanın yarattığı güvenlik riski nedir?",
      "options": [
        "Stack belleğin otomatik olarak iki katına çıkması",
        "Değişkenin değerinin derleme zamanında sabitlenmesi",
        "Serbest kalmış belleği gösteren Dangling Pointer (askıda işaretçi) oluşması",
        "Fonksiyon prototipinin main() altından silinmesi"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 410,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "C++'ta 'class Kutu { int a = 5; };' yazıldığında Kutu k; k.a; ifadesi neden derlenmez?",
      "options": [
        "class üyeleri varsayılan olarak private başlar; public: eklenmelidir",
        "C++ sınıflarında alanlara başlangıç değeri 5 verilemez",
        "Noktalı virgül k.a; yerine k->a; şeklinde yazılmalıdır",
        "Kutu sınıfından pointer olmadan nesne oluşturulamaz"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 411,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "class Test { public: Test() { std::cout << \"1\"; } ~Test() { std::cout << \"2\"; } }; { Test t; } std::cout << \"3\"; ne basar?",
      "options": [
        "132",
        "213",
        "13",
        "123"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 412,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "Kisi(int y) : yas(y) {} kurucusunda ':' sonrasındaki yas(y) kısmına C++'ta ne ad verilir?",
      "options": [
        "Destructor Cleanup Hook",
        "Member Initializer List (Üye Başlatma Listesi)",
        "Pure Virtual Specification",
        "Move Constructor Forwarding"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 413,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "Copy constructor yazarken parametre neden 'const Sinif&' referansı olmak zorundadır?",
      "options": [
        "Yalnızca pointer alanlarını sıfırlamaya izin verdiği için",
        "Destructor metodunu otomatik olarak devre dışı bıraktığı için",
        "Değerle geçirilirse kendini kopyalarken sonsuz özyineleme başlatacağı için",
        "Kurucu içinde sadece constexpr değerler kullanılabildiği için"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 414,
      "topic": "cpp_oop_kalitim_polymorphism",
      "question": "Bir ata sınıf işaretçisi (Hayvan* h = new Kedi();) üzerinden alt sınıf metodunu çağırmak için ata metotta ne olmalıdır?",
      "options": [
        "virtual",
        "static",
        "constexpr",
        "private"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 415,
      "topic": "cpp_oop_kalitim_polymorphism",
      "question": "class A { public: virtual void f() = 0; }; tanımlandığında A a; oluşturmak istersek ne olur?",
      "options": [
        "a.f() metodu otomatik olarak ekrana 0 yazdırır",
        "Nesne başarıyla kurulur ancak pointer olarak kullanılamaz",
        "A sınıfı çalışma anında std::vector içine dönüştürülür",
        "Soyut sınıftan (abstract) doğrudan nesne üretilemeyeceği için derleme hatası verir"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 416,
      "topic": "cpp_oop_kalitim_polymorphism",
      "question": "Polimorfik bir taban sınıfta '~Taban()' yıkıcısının başına neden 'virtual' eklenir?",
      "options": [
        "Alt sınıftan kalıtım alınmasını tamamen mühürlemek için",
        "delete tabanPtr; yapıldığında türemiş alt sınıf yıkıcısının da çağrılması için",
        "Sınıf içindeki tüm statik değişkenleri sıfırlamak için",
        "Constructor'ların çalışma sırasını tersine çevirmek için"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 417,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "class Math { public: static int c(int x) { return x + 1; } }; std::cout << Math::c(9); ne yazdırır?",
      "options": [
        "10",
        "9",
        "1",
        "Derleme hatası"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "kolay"
    },
    {
      "id": 418,
      "topic": "cpp_smart_pointers_raii",
      "question": "auto p = std::make_unique<int>(35); std::cout << *p; kodu ekrana ne yazdırır?",
      "options": [
        "0",
        "nullptr",
        "35",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 419,
      "topic": "cpp_smart_pointers_raii",
      "question": "auto s1 = std::make_shared<int>(80); auto s2 = s1; sonrası s2.use_count() kaç döner?",
      "options": [
        "1",
        "80",
        "0",
        "2"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 420,
      "topic": "cpp_smart_pointers_raii",
      "question": "RAII (Resource Acquisition Is Initialization) tasarım ilkesi bellek ve kilit güvenliğini nasıl sağlar?",
      "options": [
        "Program her 100ms'de bir arka plan Garbage Collector çalıştırır",
        "Kaynağı constructor'da edinip destructor'da serbest bırakarak kapsam çıkışında garanti temizlik sunar",
        "Tüm pointerları derleme zamanında constexpr tam sayıya dönüştürür",
        "Her fonksiyon çağrısından önce std::cin üzerinden kullanıcı onayı ister"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "zor"
    },
    {
      "id": 421,
      "topic": "cpp_templates_generic",
      "question": "template <typename T> T ekle(T a, T b) { return a + b; } std::cout << ekle(4, 6); ne yazdırır?",
      "options": [
        "46",
        "24",
        "10",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 422,
      "topic": "cpp_templates_generic",
      "question": "template <typename T> class Depo { ... }; yapısından bir tamsayı deposu nasıl örneklenir?",
      "options": [
        "Depo<int> d;",
        "Depo d<int>;",
        "new Depo(int);",
        "template Depo d;"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 423,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "std::set<int> s; s.insert(7); s.insert(7); s.insert(9); sonrası s.count(7) ve s.size() nedir?",
      "options": [
        "2 ve 3",
        "1 ve 2",
        "1 ve 3",
        "0 ve 2"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 424,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "std::map<std::string, int> m; m[\"Ali\"] = 50; std::cout << m.count(\"Veli\"); ne basar?",
      "options": [
        "1",
        "-1",
        "std::out_of_range fırlatır",
        "0"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 425,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "auto fn = [](int x) { return x * 3; }; std::cout << fn(4); kodu ne yazdırır?",
      "options": [
        "7",
        "3",
        "12",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "kolay"
    },
    {
      "id": 426,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "std::vector<int> v = { 12, 3, 9 }; std::sort(v.begin(), v.end()); sonrası std::cout << v[0]; ne basar?",
      "options": [
        "3",
        "12",
        "9",
        "0"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 427,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "std::vector<int> v = { 10, 60, 80 }; std::cout << std::count_if(v.begin(), v.end(), [](int n) { return n > 50; }); ne basar?",
      "options": [
        "3",
        "2",
        "1",
        "140"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 428,
      "topic": "cpp_kontrol_donguler",
      "question": "try { throw std::runtime_error(\"Hata\"); } catch (const std::exception& e) { std::cout << e.what(); } ne basar?",
      "options": [
        "std::runtime_error",
        "Program çöküp kapanır",
        "0",
        "Hata"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 429,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "enum class Durum { Yeni = 2, Bitti }; tanımında static_cast<int>(Durum::Bitti) değeri kaçtır?",
      "options": [
        "3",
        "1",
        "2",
        "0"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 430,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "int x = 1; auto fn = [&x](int k) { x += k; }; fn(4); std::cout << x; kodu ne yazdırır?",
      "options": [
        "1",
        "4",
        "5",
        "Derleme hatası"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "zor"
    },
    {
      "id": 446,
      "topic": "cpp_temeller_io",
      "question": "// INPUT: 1\n// INPUT: 0\nCLI menü döngüsünde kullanıcı 0 girene kadar dönen while bloğunu güvenle durduran adım hangisidir?",
      "options": [
        "Her iterasyonda main() fonksiyonunu yeniden çağırmak",
        "0 eşleşmesinde kontrol bayrağını false yapmak (veya break kullanmak)",
        "std::cin yerine std::cout << 0 yazmak",
        "Döngü koşuluna sabit true yazıp çıkış dalını boş bırakmak"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "kolay"
    },
    {
      "id": 447,
      "topic": "cpp_temeller_io",
      "question": "<fstream> başlığında metin dosyasına veri yazmak ve dosyadan satır okumak için kullanılan akış ikilisi nedir?",
      "options": [
        "std::cout (dosyaya yazma) ve std::cin (dosyadan silme)",
        "std::vector (yazma) ve std::map (okuma)",
        "std::memory (yazma) ve std::getline (silme)",
        "std::ofstream (yazma) ve std::ifstream (okuma)"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 448,
      "topic": "cpp_temeller_io",
      "question": "std::ofstream f(\"a.txt\"); f << \"Test\"; f.close(); sonrası hemen std::ifstream ok(\"a.txt\"); ok.is_open() ne döner?",
      "options": [
        "1 (true)",
        "0 (false)",
        "Dosya silinir",
        "Derleme hatası"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "orta"
    },
    {
      "id": 449,
      "topic": "cpp_temeller_io",
      "question": "std::string s = \"Urun,45\"; int p = s.find(','); std::cout << std::stoi(s.substr(p + 1)) + 5; ne basar?",
      "options": [
        "455",
        "45",
        "50",
        "std::invalid_argument"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 450,
      "topic": "cpp_smart_pointers_raii",
      "question": "std::string a = \"Motor\"; std::vector<std::string> v; v.push_back(std::move(a)); işleminin faydası nedir?",
      "options": [
        "Metni kopyalamadan bellek sahipliğini sıfır maliyetle vektöre devretmesi",
        "Vektörün içine a değişkeninin sabit kopyasını iki kez eklemesi",
        "a değişkenini derleme anında constexpr tam sayıya dönüştürmesi",
        "Vektör boyutunu sabit 10 elemanla kalıcı olarak kilitlemesi"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    },
    {
      "id": 451,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "Çoklu dosyalı bir C++ projesinde sınıfların bildirimi genellikle nereye, gövde tanımları nereye yazılır?",
      "options": [
        "Bildirimler .csv dosyasına, gövdeler .txt dosyasına",
        "Her iki bölüm de yalnızca CMakeLists.txt içine",
        "Bildirimler .h başlık dosyasına, fonksiyon gövdeleri .cpp kaynak dosyasına",
        "Gövdeler .h içine, yalnızca #pragma once ise .cpp içine"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 452,
      "topic": "cpp_kontrol_donguler",
      "question": "try { int n = std::stoi(\"x9\"); std::cout << n; } catch (const std::exception& e) { std::cout << \"Hata\"; } ne basar?",
      "options": [
        "9",
        "0",
        "Program çöküp durur",
        "Hata"
      ],
      "correctIndex": 3,
      "correctLetter": "D",
      "difficulty": "orta"
    },
    {
      "id": 453,
      "topic": "cpp_oop_siniflar_ctor",
      "question": "Katmanlı mimaride StokServis'in Depo* işaretçisini dışarıdan constructor ile almasının ana amacı nedir?",
      "options": [
        "İşaretçiyi static yapıp tüm nesneleri Heap'ten silmek",
        "Katmanları gevşek bağlı tutmak ve depoyu kolayca değiştirilebilir/test edilebilir yapmak",
        "Sınıf içinde public: erişim etiketini gereksiz kılmak",
        "Dosya I/O akışlarını otomatik olarak derleme anına taşımak"
      ],
      "correctIndex": 1,
      "correctLetter": "B",
      "difficulty": "orta"
    },
    {
      "id": 454,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "std::ifstream in(\"kayit.csv\"); dosyadaki tüm satırları EOF'a kadar okumak için doğru döngü başlığı hangisidir?",
      "options": [
        "for (auto s : in)",
        "while (std::cin >> in)",
        "while (std::getline(in, satir))",
        "if (in.close())"
      ],
      "correctIndex": 2,
      "correctLetter": "C",
      "difficulty": "orta"
    },
    {
      "id": 455,
      "topic": "cpp_stl_modern_ozellikler",
      "question": "Kalıcı CSV dosyası kullanan bir C++20 sipariş motorunda yazma hemen ardından aynı dosyayı okurken ne unutulmamalıdır?",
      "options": [
        "Yazma akışı (ofstream) close() ile kapatıldıktan sonra ifstream ile açılmalıdır",
        "Her satırın sonuna return 0; metni yazılmalıdır",
        "std::stoi yerine static_cast<int>(string) kullanılmalıdır",
        "enum class değerleri yalnızca constexpr vektörlerde okunabilir"
      ],
      "correctIndex": 0,
      "correctLetter": "A",
      "difficulty": "zor"
    }
  ]
};

// Belirli bir dilde ve kullanıcının seviyesine uygun 4 şıklı düello soruları getirme
function getDuelQuestionsForLanguage(langKey, count = 5, userLevel = null, totalLessons = 50) {
    const list = quizBank[langKey] || [];
    if (list.length === 0) return [];

    const shuffle = (arr) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };

    const normDiff = (q) => String(q.difficulty || 'orta').toLowerCase().trim();
    const easy = shuffle(list.filter(q => normDiff(q) === 'kolay'));
    const mid = shuffle(list.filter(q => normDiff(q) === 'orta'));
    const hard = shuffle(list.filter(q => normDiff(q) === 'zor'));

    // Seviye verilmemişse geriye dönük tam uyumluluk: dengeli rastgele
    if (userLevel === null || userLevel === undefined || isNaN(Number(userLevel))) {
        return shuffle(list).slice(0, count);
    }

    const lvl = Math.max(1, Number(userLevel));
    const tot = Math.max(10, Number(totalLessons) || 50);
    const ratio = lvl / tot;

    const picked = [];
    const usedIds = new Set();
    const takeFrom = (pool, n) => {
        for (const item of pool) {
            if (picked.length >= count || n <= 0) break;
            if (!usedIds.has(item.id)) {
                usedIds.add(item.id);
                picked.push(item);
                n--;
            }
        }
    };

    if (lvl <= 10 || ratio <= 0.25) {
        // Başlangıç Seviyesi (Ünite 1): yalnızca kolay sorular (yetmezse orta, asla zor değil)
        takeFrom(easy, count);
        takeFrom(mid, count - picked.length);
    } else if (lvl <= 25 || ratio <= 0.60) {
        // Orta Seviye (Ünite 2-3): ağırlıklı orta + kolay
        const midTarget = Math.ceil(count * 0.6);
        takeFrom(mid, midTarget);
        takeFrom(easy, count - picked.length);
        takeFrom(mid, count - picked.length);
    } else {
        // İleri Seviye (Ünite 4-5): ağırlıklı zor + orta
        const hardTarget = Math.min(hard.length, Math.ceil(count * 0.5));
        takeFrom(hard, hardTarget);
        takeFrom(mid, count - picked.length);
        takeFrom(easy, count - picked.length);
    }

    if (picked.length < count) {
        takeFrom(shuffle(list), count - picked.length);
    }
    return shuffle(picked).slice(0, count);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { quizBank, getDuelQuestionsForLanguage };
}
