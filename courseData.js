// ============================================================
// COD+ MÜFREDAT VE SEVİYE SİSTEMİ (TÜM DİLLER - 310 DERS)
// Diller: HTML (30), CSS (40), JavaScript (50), Python (40), C# (50), SQL (50), C++ (50)
// ============================================================

const placementExams = [
  {
    "lang": "HTML",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "Bir HTML sayfasının modern HTML5 standardında olduğunu bildirmek için en üste ne yazılır?",
        "options": [
          "<!DOCTYPE html>",
          "<html5>",
          "<meta html5>"
        ],
        "correct": 0
      },
      {
        "q": "HTML'de tıklanabilir bağlantı (link) oluşturmak için hangi etiket kullanılır?",
        "options": [
          "<link>",
          "<a>",
          "<href>"
        ],
        "correct": 1
      },
      {
        "q": "Tablolarda yeni bir satır oluşturmak için hangi etiket kullanılır?",
        "options": [
          "<td>",
          "<table>",
          "<tr>"
        ],
        "correct": 2
      },
      {
        "q": "Kullanıcıdan şifre almak için hangi input tipi kullanılır?",
        "options": [
          "type='text'",
          "type='password'",
          "type='hidden'"
        ],
        "correct": 1
      },
      {
        "q": "Sayfadaki en büyük ve ana konuyu temsil eden başlık etiketi hangisidir?",
        "options": [
          "<h6>",
          "<h1>",
          "<header>"
        ],
        "correct": 1
      },
      {
        "q": "Türkçe karakterlerin (ş, ğ, ç, ö, ü) tarayıcıda bozulmaması için hangi meta etiketi kullanılır?",
        "options": [
          "<meta charset='UTF-8'>",
          "<meta lang='tr'>",
          "<title utf8>"
        ],
        "correct": 0
      },
      {
        "q": "Görme engelli kullanıcılar ve ekran okuyucular için görsel açıklaması hangi nitelikte yazılır?",
        "options": [
          "src",
          "alt",
          "title"
        ],
        "correct": 1
      },
      {
        "q": "Bir <label> etiketini ilgili <input id='mail'> kutusuna bağlamak için hangi nitelik kullanılır?",
        "options": [
          "name='mail'",
          "for='mail'",
          "target='mail'"
        ],
        "correct": 1
      },
      {
        "q": "Bir tablo hücresinin yatayda 2 sütunu kaplaması için hangi nitelik eklenir?",
        "options": [
          "rowspan='2'",
          "colspan='2'",
          "merge='2'"
        ],
        "correct": 1
      },
      {
        "q": "Bir form alanının boş bırakılarak gönderilmesini tarayıcı seviyesinde engelleyen HTML5 niteliği nedir?",
        "options": [
          "required",
          "mandatory",
          "checked"
        ],
        "correct": 0
      }
    ]
  },
  {
    "lang": "SQL",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "SELECT ad FROM ogrenciler WHERE puan = NULL; sorgusu neden NULL puanlı satırı getirmez?",
        "options": [
          "PostgreSQL'de NULL kıyaslaması yalnızca IS NULL ile yapılır; = NULL daima bilinmeyen döner",
          "NULL değeri 'NULL' şeklinde tek tırnakla yazılmalıdır",
          "WHERE bloğunda yalnız sayısal sabitler karşılaştırılabilir",
          "Boş alanlar otomatik olarak 0'a eşitlendiği için puan = 0 gerekir"
        ],
        "correct": 0
      },
      {
        "q": "SELECT bolum, COUNT(*) FROM ogrenciler GROUP BY bolum HAVING COUNT(*) >= 2; sorgusunda HAVING'in görevi nedir?",
        "options": [
          "Gruplamadan önce tekil satırları puanına göre sıralamak",
          "Tablodaki yinelenen sütun isimlerini silmek",
          "GROUP BY ile oluşan grupları özet sayı koşuluna göre süzmek",
          "İki farklı tabloyu ortak anahtarla yan yana birleştirmek"
        ],
        "correct": 2
      },
      {
        "q": "6 satırdan 1'inin puanı NULL ise SELECT COUNT(*), COUNT(puan) FROM ogrenciler; sonucu ne olur?",
        "options": [
          "6 ve 6",
          "6 ve 5",
          "5 ve 5",
          "5 ve 6"
        ],
        "correct": 1
      },
      {
        "q": "musteriler m LEFT JOIN siparisler s ON m.id = s.musteri_id sorgusu hangi satırları mutlaka çıktıda tutar?",
        "options": [
          "Yalnızca her iki tabloda birden eşleşen siparişli müşterileri",
          "Yalnızca en az 2 siparişi olan VIP müşterileri",
          "Siparişi bulunmayanlar dahil sağ tablo olan siparisler'deki tüm kayıtları",
          "Hiç siparişi olmasa bile sol tablo musteriler'deki tüm kayıtları"
        ],
        "correct": 3
      },
      {
        "q": "SELECT kategori, fiyat, DENSE_RANK() OVER (PARTITION BY kategori ORDER BY fiyat DESC) AS r FROM urunler; içinde PARTITION BY ne yapar?",
        "options": [
          "Her kategori grubu için sıralama derecesini 1'den yeniden başlatır",
          "Kategorisi aynı olan tüm satırları tek bir özet satıra indirger",
          "Tablodaki fiyatları kalıcı olarak büyükten küçüğe günceller",
          "Yalnızca ilk kategorideki tek bir ürünü ekrana getirir"
        ],
        "correct": 0
      },
      {
        "q": "PRIMARY KEY ile FOREIGN KEY arasındaki temel ilişki farkı hangisidir?",
        "options": [
          "PRIMARY KEY metin, FOREIGN KEY ise yalnızca tam sayı tutabilir",
          "PRIMARY KEY kendi tablosunda her satırı tekil tanımlar; FOREIGN KEY başka tablonun geçerli kimliğine referans verir",
          "Bir tabloda en fazla beş tane PRIMARY KEY, bir tane FOREIGN KEY olabilir",
          "FOREIGN KEY NULL değer alabilirken aynı sütunda iki kez PRIMARY KEY tanımlanabilir"
        ],
        "correct": 1
      },
      {
        "q": "SELECT ad FROM calisanlar ORDER BY maas DESC LIMIT 2 OFFSET 1; sorgusu ne döndürür?",
        "options": [
          "En yüksek maaşlı 1. çalışanı atlayarak 2. ve 3. en yüksek maaşlı çalışanları",
          "En düşük maaşlı ilk 2 çalışanı alfabetik sırayla",
          "Maaşı 1'den büyük yalnızca tek bir çalışanı",
          "Tüm çalışanların maaş ortalamasını"
        ],
        "correct": 0
      },
      {
        "q": "BEGIN; UPDATE urunler SET stok = 0; ROLLBACK; çalıştırıldıktan sonra SELECT stok FROM urunler; ne gösterir?",
        "options": [
          "ROLLBACK yalnız INSERT'i iptal ettiği için stok 0 görünür",
          "Tüm satırların stok bilgisi tamamen silinir",
          "İşlem başa alındığı için stok değerleri değişmemiş eski haliyle kalır",
          "Veritabanı ROLLBACK sonrası tabloyu salt okunur moda kilitler"
        ],
        "correct": 2
      },
      {
        "q": "İçinde alt satırları tek satıra sıkıştırmadan, karmaşık alt sorguyu sorgu başında okunaklı isimlendirmek için hangi iki ileri yapı birlikte kullanılır?",
        "options": [
          "TRUNCATE TABLE ve DROP COLUMN",
          "WITH (CTE) ve OVER() pencere fonksiyonları",
          "CHECK ve UNION ALL",
          "DISTINCT ve LIKE"
        ],
        "correct": 1
      },
      {
        "q": "DELETE FROM siparisler WHERE durum = 'İptal' RETURNING id; ifadesindeki RETURNING id ne sağlar?",
        "options": [
          "Silinen satırları aynı saniye içinde otomatik olarak geri yükler",
          "Silme işlemini yalnızca test amaçlı çalıştırır, diske uygulamaz",
          "Tablodaki tüm kalan satırların kimliklerini yeniden numaralar",
          "Silinen kayıtların kimliklerini ikinci bir SELECT olmadan anında sonuç tablosu olarak döndürür"
        ],
        "correct": 3
      }
    ]
  },
  {
    "lang": "Python",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "Python'da ekrana çıktı basan temel fonksiyon nedir?",
        "options": [
          "echo()",
          "print()",
          "printf()"
        ],
        "correct": 1
      },
      {
        "q": "Değeri değiştirilemeyen (immutable) parantezli koleksiyon türü nedir?",
        "options": [
          "list",
          "tuple",
          "set"
        ],
        "correct": 1
      },
      {
        "q": "Listenin sonuna yeni bir eleman ekleyen metot hangisidir?",
        "options": [
          "append()",
          "add()",
          "push()"
        ],
        "correct": 0
      },
      {
        "q": "Python'da 'değilse eğer' karar yapısı hangi anahtar kelimedir?",
        "options": [
          "else if",
          "elif",
          "elseif"
        ],
        "correct": 1
      },
      {
        "q": "Python'da fonksiyon tanımlamak için hangi anahtar kelime kullanılır?",
        "options": [
          "function",
          "def",
          "fn"
        ],
        "correct": 1
      },
      {
        "q": "Bir listenin eleman sayısını veren yerleşik fonksiyon nedir?",
        "options": [
          "count()",
          "len()",
          "size()"
        ],
        "correct": 1
      },
      {
        "q": "Olası hataları yakalamak için hangi blok kullanılır?",
        "options": [
          "catch",
          "except",
          "handle"
        ],
        "correct": 1
      },
      {
        "q": "Python sınıfında nesnenin kendisini temsil eden ilk parametre nedir?",
        "options": [
          "this",
          "self",
          "me"
        ],
        "correct": 1
      },
      {
        "q": "Tek satırlık isimsiz (anonim) fonksiyon tanımlamak için ne kullanılır?",
        "options": [
          "lambda",
          "inline",
          "def"
        ],
        "correct": 0
      },
      {
        "q": "Nesne yaratıldığında otomatik çalışan kurucu metodun adı nedir?",
        "options": [
          "__init__",
          "constructor",
          "start"
        ],
        "correct": 0
      }
    ]
  },
  {
    "lang": "CSharp",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "int a = 7; int b = 2; Console.WriteLine(a / b); ifadesi ekrana ne yazdırır?",
        "options": [
          "3.5",
          "1",
          "3",
          "Derleme hatası verir"
        ],
        "correct": 2
      },
      {
        "q": "C#'ta 'if (puan = 100)' yazıldığında derleyici neden hata verir?",
        "options": [
          "Tek '=' atama operatörüdür; koşulda '==' kullanılmalıdır",
          "if bloğu sadece string değişkenleri karşılaştırabilir",
          "Koşul değeri 100 yerine bool true sabit olmalıdır",
          "Satır sonunda noktalı virgül bulunmadığı için"
        ],
        "correct": 0
      },
      {
        "q": "bool ok = int.TryParse(\"xyz\", out int s); çalıştırıldığında ok ve s değerleri ne olur?",
        "options": [
          "ok = True, s = 0",
          "FormatException fırlatılır",
          "ok = False, s = null",
          "ok = False, s = 0"
        ],
        "correct": 3
      },
      {
        "q": "Dinamik olarak büyüyüp küçülen ve tip güvenliği sağlayan C# koleksiyonu hangisidir?",
        "options": [
          "int[]",
          "List<T>",
          "fixed array",
          "tuple"
        ],
        "correct": 1
      },
      {
        "q": "string? ad = null; Console.WriteLine(ad ?? \"Misafir\"); kodu ne yazdırır?",
        "options": [
          "null",
          "Boş satır",
          "Misafir",
          "NullReferenceException"
        ],
        "correct": 2
      },
      {
        "q": "Alt sınıfta ata sınıfın bir metodunu ezebilmek (override) için ata metotta hangi belirteç olmalıdır?",
        "options": [
          "sealed",
          "virtual (veya abstract)",
          "private",
          "readonly"
        ],
        "correct": 1
      },
      {
        "q": "record Uye(string Ad); ile iki aynı verili örnek üretilip '==' ile kıyaslandığında sonuç ne çıkar?",
        "options": [
          "True (record değer eşitliği uygular)",
          "False (referans adresleri farklıdır)",
          "Derleme hatası (record '==' desteklemez)",
          "Null"
        ],
        "correct": 0
      },
      {
        "q": "Func<int, int> f = x => x + 3; Console.WriteLine(f(4)); kodu ne yazdırır?",
        "options": [
          "12",
          "x + 3",
          "Derleme hatası",
          "7"
        ],
        "correct": 3
      },
      {
        "q": "new List<int> { 5, 15, 25 }.Where(x => x >= 15).Sum() ifadesinin sonucu nedir?",
        "options": [
          "2",
          "40",
          "45",
          "15"
        ],
        "correct": 1
      },
      {
        "q": "Hata çıksa da çıkmasa da en son mutlaka çalışan blok ve tam sayı dönen asenkron metot tipi ikilisi hangisidir?",
        "options": [
          "finally ve Task<int>",
          "catch ve void",
          "throw ve async int",
          "using ve Task"
        ],
        "correct": 0
      }
    ]
  },
  {
    "lang": "CPP",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "std::cout << 5 / 2 << \" \" << static_cast<double>(5) / 2; ifadesi ekrana ne yazdırır?",
        "options": [
          "2.5 2.5",
          "2 2.5",
          "2 2",
          "3 2.5"
        ],
        "correct": 1
      },
      {
        "q": "void artir(int& n) { n += 5; } int x = 10; artir(x); std::cout << x; kodu ne yazdırır?",
        "options": [
          "10",
          "5",
          "15",
          "Derleme hatası"
        ],
        "correct": 2
      },
      {
        "q": "int* p = new int[20]; ile ayrılan dinamik bellek bloğu nasıl serbest bırakılmalıdır?",
        "options": [
          "delete[] p;",
          "delete p;",
          "free(p);",
          "p = nullptr;"
        ],
        "correct": 0
      },
      {
        "q": "int a = 7; int* p = &a; *p = 20; std::cout << a; satırı ekrana ne yazdırır?",
        "options": [
          "7",
          "0x7",
          "SIGSEGV hatası",
          "20"
        ],
        "correct": 3
      },
      {
        "q": "C++ RAII deseninde bir nesnenin edindiği bellek veya kilit kapsam sonunda nerede otomatik bırakılır?",
        "options": [
          "Sadece main() başında",
          "Sınıfın Destructor (~) metodunda",
          "global sizeof() çağrısında",
          "try bloğunun girişinde"
        ],
        "correct": 1
      },
      {
        "q": "Ata sınıfta sanal metot ve türemiş sınıfta ezme için kullanılan C++ anahtar ikilisi nedir?",
        "options": [
          "virtual ve override",
          "abstract ve sealed",
          "extends ve super",
          "interface ve impl"
        ],
        "correct": 0
      },
      {
        "q": "std::vector<int> v = { 1, 2 }; v.push_back(3); std::cout << v.size(); ne basar?",
        "options": [
          "2",
          "1",
          "3",
          "std::out_of_range"
        ],
        "correct": 2
      },
      {
        "q": "Modern C++'ta tekil sahiplik sağlayan ve kapsam sonunda belleği otomatik silen akıllı işaretçi hangisidir?",
        "options": [
          "int* raw_ptr",
          "std::void_ptr",
          "std::static_ref",
          "std::unique_ptr"
        ],
        "correct": 3
      },
      {
        "q": "template <typename T> T kucuk(T a, T b) şablonunun en önemli performans özelliği nedir?",
        "options": [
          "Derleme zamanında her tip için sıfır ek maliyetle kod üretir",
          "Çalışma anında her değeri double yapar",
          "Tüm nesneleri dinamik Heap'e taşır",
          "Fonksiyon gövdesini çalışma anında metinden derler"
        ],
        "correct": 0
      },
      {
        "q": "Dosyadan satır satır okuma yapan while döngüsü ve metinden tamsayıya çeviren fonksiyon ikilisi hangisidir?",
        "options": [
          "std::cin ve static_cast",
          "std::getline ve std::stoi",
          "std::ofstream ve sizeof",
          "std::move ve std::sort"
        ],
        "correct": 1
      }
    ]
  },
  {
    "lang": "CSS",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "Metin rengini değiştirmek için hangi CSS özelliği kullanılır?",
        "options": [
          "text-color",
          "color",
          "font-paint"
        ],
        "correct": 1
      },
      {
        "q": "Elemanın iç boşluğunu (içerik ile kenarlık arası) ne belirler?",
        "options": [
          "margin",
          "padding",
          "gap"
        ],
        "correct": 1
      },
      {
        "q": "Genişlik hesabına padding ve border ölçülerinin dahil edilmesi için hangi kural yazılır?",
        "options": [
          "box-sizing: border-box",
          "display: box",
          "overflow: box"
        ],
        "correct": 0
      },
      {
        "q": "Flexbox öğelerini dikey sütun halinde alt alta dizmek için hangi değer kullanılır?",
        "options": [
          "flex-direction: column",
          "justify-content: column",
          "align-items: vertical"
        ],
        "correct": 0
      },
      {
        "q": "Flexbox satırında iki öğeyi biri en sola diğeri en sağa yaslayan hizalama hangisidir?",
        "options": [
          "center",
          "space-between",
          "wrap"
        ],
        "correct": 1
      },
      {
        "q": "Köşeleri yumuşatıp yuvarlaklaştıran CSS kuralı hangisidir?",
        "options": [
          "corner-radius",
          "border-radius",
          "box-round"
        ],
        "correct": 1
      },
      {
        "q": "Sadece içeriği kadar yer kaplayıp genişlik ve yükseklik alabilen display değeri hangisidir?",
        "options": [
          "inline",
          "inline-block",
          "block"
        ],
        "correct": 1
      },
      {
        "q": "Doğrusal açılı çoklu renk geçişi oluşturmak için hangi fonksiyon kullanılır?",
        "options": [
          "linear-gradient()",
          "color-mix()",
          "rgba()"
        ],
        "correct": 0
      },
      {
        "q": "Kök yazı tipine oranla ölçeklenen göreceli ölçü birimi hangisidir?",
        "options": [
          "px",
          "rem",
          "cm"
        ],
        "correct": 1
      },
      {
        "q": "Flexbox satırına sığmayan elemanların alt satıra inmesini hangi kural sağlar?",
        "options": [
          "flex-wrap: wrap",
          "overflow: auto",
          "gap: wrap"
        ],
        "correct": 0
      }
    ]
  },
  {
    "lang": "JavaScript",
    "skipToLevel": 21,
    "questions": [
      {
        "q": "console.log('5' + 3, '5' - 3); ifadesi konsola sırasıyla ne yazdırır?",
        "options": [
          "8 2",
          "53 53",
          "53 2",
          "NaN 2"
        ],
        "correct": 2
      },
      {
        "q": "Modern JavaScript'te değerinin sonradan değişmesini istemediğimiz değişkenler nasıl tanımlanır?",
        "options": [
          "const",
          "let",
          "var",
          "static"
        ],
        "correct": 0
      },
      {
        "q": "const d = [10, 20, 30]; console.log(d.filter(x => x > 10).map(x => x * 2)); ne döndürür?",
        "options": [
          "[20, 40, 60]",
          "40",
          "[20, 30]",
          "[40, 60]"
        ],
        "correct": 3
      },
      {
        "q": "const o = { a: 1 }; const k = { ...o, b: 2 }; yazımında kullanılan '...' operatörünün işlevi nedir?",
        "options": [
          "Strict equality kontrolü yapar",
          "Spread — mevcut özellikleri yeni nesneye kopyalar",
          "Nesneyi JSON metnine dönüştürür",
          "Asenkron Promise zinciri başlatır"
        ],
        "correct": 1
      },
      {
        "q": "Bir form gönderildiğinde sayfanın varsayılan olarak yenilenmesini hangi metot durdurur?",
        "options": [
          "e.stopAction()",
          "form.cancel()",
          "e.preventDefault()",
          "window.freeze()"
        ],
        "correct": 2
      },
      {
        "q": "const u = { ad: 'Ada' }; console.log(u?.adres?.il ?? 'Yok'); kodu konsola ne yazdırır?",
        "options": [
          "undefined",
          "Yok",
          "TypeError fırlatır",
          "null"
        ],
        "correct": 1
      },
      {
        "q": "await fetch('/api/test') sonrasında sunucunun gönderdiği JSON verisini JS nesnesine açmak için hangi adım gerekir?",
        "options": [
          "await res.json()",
          "res.parseText()",
          "JSON.stringify(res)",
          "localStorage.getItem(res)"
        ],
        "correct": 0
      },
      {
        "q": "class Alt extends Ust içinde kendi constructor'ını yazarken üst sınıf kurucusunu hangi komut tetikler?",
        "options": [
          "base()",
          "parent()",
          "this.Ust()",
          "super()"
        ],
        "correct": 3
      },
      {
        "q": "const [a, b] = await Promise.all([f1(), f2()]); kullanımının temel amacı nedir?",
        "options": [
          "Hataları try/catch kullanmadan otomatik silmek",
          "Bağımsız asenkron işlemleri paralel çalıştırıp birlikte beklemek",
          "Sayfadaki tüm olay dinleyicilerini kaldırmak",
          "Veriyi localStorage içine kalıcı kaydetmek"
        ],
        "correct": 1
      },
      {
        "q": "function s() { let n = 0; return () => ++n; } const art = s(); console.log(art(), art()); ne basar?",
        "options": [
          "1 2",
          "1 1",
          "0 1",
          "undefined undefined"
        ],
        "correct": 0
      }
    ]
  }
];

const courseDataByLang = {
  "html": [
    {
      "id": 1,
      "lang": "HTML",
      "unit": 1,
      "title": "1. HTML Nedir & İlk Paragraf (<p>)",
      "desc": "Web sayfasının temel yapı taşı olan etiket mantığını öğren.",
      "theory": "HTML (HyperText Markup Language), web sayfalarının metin ve yapı iskeletini oluşturan işaretleme dilidir. Tarayıcıya bir içeriğin ne olduğunu anlatmak için açılış (<code>&lt;etiket&gt;</code>) ve kapanış (<code>&lt;/etiket&gt;</code>) etiketleri kullanılır. Normal metin blokları paragraf anlamına gelen <code>&lt;p&gt;...&lt;/p&gt;</code> etiketleri arasına yazılır.",
      "theoryCode": "<p>Merhaba HTML5 Dünyası!</p>",
      "task": "1. Açılış ve kapanış kuralına uyarak bir <code>&lt;p&gt;</code> paragraf etiketi oluşturun.<br>2. İçine ilk web mesajınızı yazıp <strong>Çalıştır</strong> butonuna basın.",
      "expectedOutput": "Önizleme ekranında temiz bir paragraf metni görüntülenir.",
      "quiz": {
        "question": "HTML'de normal bir metin paragrafı hangi etiket çifti içine yazılır?",
        "options": [
          "<h1>...</h1>",
          "<p>...</p>",
          "<b>...</b>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Açılış ve kapanış kurallarına uyarak ekrana ilk paragraf metninizi yazın. -->\n",
      "mustInclude": [
        "<p"
      ],
      "errorMsg": "Metninizi uygun paragraf açılış ve kapanış etiketleri içine yerleştirdiğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 2,
      "lang": "HTML",
      "unit": 1,
      "title": "2. Tam HTML5 Belge İskeleti",
      "desc": "DOCTYPE, html, head, title ve body ana çatısı.",
      "theory": "Profesyonel her web sayfası standart bir kemik iskelete sahiptir: En üstteki <code>&lt;!DOCTYPE html&gt;</code> tarayıcıya belgenin modern HTML5 olduğunu bildirir. <code>&lt;html lang=\"tr\"&gt;</code> tüm belgeyi ve sayfa dilini tanımlar. İçinde iki ana bölüm yer alır: Tarayıcı sekme başlığı (<code>&lt;title&gt;</code>) ve ayarların tutulduğu <code>&lt;head&gt;</code> ile ekranda görünen tüm içeriğin konulduğu <code>&lt;body&gt;</code>.",
      "theoryCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <title>İlk Web Sayfam</title>\n  </head>\n  <body>\n    <p>Merhaba Dünya!</p>\n  </body>\n</html>",
      "task": "1. En üste <code>&lt;!DOCTYPE html&gt;</code> ve dil niteliğiyle <code>&lt;html lang=\"tr\"&gt;</code> kök etiketini açın.<br>2. İçine sayfa sekme başlığını taşıyan <code>&lt;head&gt;&lt;title&gt;...&lt;/title&gt;&lt;/head&gt;</code> bölümünü ve görünür içeriği tutan <code>&lt;body&gt;...&lt;/body&gt;</code> bölümünü kurun.",
      "expectedOutput": "Üstte tarayıcı sekme başlığı çubuğu ve gövde alanında paragraf metni görüntülenir.",
      "quiz": {
        "question": "Ziyaretçinin ekranda gördüğü tüm yazılar, resimler ve butonlar hangi bölümün içine yazılır?",
        "options": [
          "<head>",
          "<title>",
          "<body>"
        ],
        "correctIndex": 2
      },
      "initialCode": "<!-- GÖREV: Standart HTML5 belge bildirimi, kök yapı, üst veri başlığı ve görünür gövde çatısını oluşturun. -->\n",
      "mustInclude": [
        "<!DOCTYPE html>",
        "<html",
        "<head",
        "<title",
        "<body"
      ],
      "errorMsg": "Tam HTML5 belge bildirimini, kök belgeyi, sekme başlığını içeren üst bölümü ve görünür gövdeyi eksiksiz kurun.",
      "isMiniProject": false
    },
    {
      "id": 3,
      "lang": "HTML",
      "unit": 1,
      "title": "3. Meta Etiketleri: UTF-8 & Viewport",
      "desc": "Türkçe karakter desteği ve mobil uyumluluk ayarları.",
      "theory": "Belgenin <code>&lt;head&gt;</code> bölümü tarayıcıya kritik kuralları iletir. <code>&lt;meta charset=\"UTF-8\"&gt;</code> Türkçe harflerin (ş, ğ, ç, ö, ü, İ) bozulmasını önler. <code>&lt;meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"&gt;</code> ise sayfanın telefon ve tablet ekranlarına doğru ölçeklenmesini sağlar; <code>description</code> meta etiketi ise arama motorlarına özet sunar.",
      "theoryCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Türkçe Sayfa</title>\n  </head>\n  <body>\n    <p>Şimdi Türkçe karakterler ve mobil ölçek hazır!</p>\n  </body>\n</html>",
      "task": "1. Tam HTML5 iskeleti içinde <code>&lt;head&gt;</code> alanına <code>&lt;meta charset=\"UTF-8\"&gt;</code> ekleyin.<br>2. Gövdeye Türkçe karakterler içeren bir paragraf yazıp sekme başlığı ile birlikte çalıştırın.",
      "expectedOutput": "Sekme başlığı aktifleşir ve Türkçe karakterler gövdede sorunsuz görünür.",
      "quiz": {
        "question": "Türkçe karakterlerin (ş, ğ, ç, ö, ü) ekranda bozulmaması için hangi meta etiketi kullanılır?",
        "options": [
          "<meta charset=\"UTF-8\">",
          "<meta lang=\"tr\">",
          "<encoding utf8>"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <!-- GÖREV: Türkçe karakter kodlama ayarını ve sekme başlığını buraya ekleyin. -->\n  </head>\n  <body>\n    <p>Türkçe içerik test metni: ğüşıöç</p>\n  </body>\n</html>",
      "mustInclude": [
        "charset",
        "<title"
      ],
      "errorMsg": "Belge üst verisi içinde Türkçe karakter kodlama ayarını ve sayfa sekme başlığını eklediğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 4,
      "lang": "HTML",
      "unit": 1,
      "title": "4. Başlık Hiyerarşisi (h1 - h6)",
      "desc": "Sayfadaki başlıkları önem sırasına göre düzenleme.",
      "theory": "HTML'de başlıklar büyükten küçüğe <code>&lt;h1&gt;</code> ile <code>&lt;h6&gt;</code> arasında sıralanır. SEO ve erişilebilirlik kurallarına göre sayfada ana konuyu anlatan yalnızca bir tane <code>&lt;h1&gt;</code>, alt bölümler için <code>&lt;h2&gt;</code>, detay alt başlıklar için <code>&lt;h3&gt;</code>... hiyerarşisi izlenmelidir.",
      "theoryCode": "<h1>COD+ Akademi</h1>\n<h2>HTML5 Yolculuğu</h2>\n<p>Temelden tam sayfa kurulumuna adım adım ilerliyoruz.</p>",
      "task": "1. Sayfanın ana başlığı için <code>&lt;h1&gt;...&lt;/h1&gt;</code> oluşturun.<br>2. Altına hiyerarşik olarak bir <code>&lt;h2&gt;...&lt;/h2&gt;</code> alt başlığı ekleyin.",
      "expectedOutput": "En büyük boyutta ana başlık ve hemen altında bir kademe küçük alt başlık görünür.",
      "quiz": {
        "question": "HTML sayfalarında arama motorları (SEO) için en büyük ve ana konuyu temsil eden başlık hangisidir?",
        "options": [
          "<h6>",
          "<h1>",
          "<h3>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Önem sırasına uygun şekilde ana başlık ve altına bir ikinci düzey alt başlık ekleyin. -->\n",
      "mustInclude": [
        "<h1",
        "<h2"
      ],
      "errorMsg": "Kodunuzda hem birincil ana başlık hem de ikinci düzey alt başlık hiyerarşisinin kurulu olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 5,
      "lang": "HTML",
      "unit": 1,
      "title": "5. Satır Atlatma, Ayırıcı & Pre (br, hr, pre)",
      "desc": "Yeni paragraf açmadan satır kırma, çizgi ayırma ve biçim koruma.",
      "theory": "HTML normalde art arda koyduğunuz birden fazla boşluğu veya Enter'ı tek boşluk sayar. Yeni paragraf açmadan alt satıra inmek için kapanışı olmayan <code>&lt;br&gt;</code>, bölümleri yatay çizgiyle ayırmak için <code>&lt;hr&gt;</code>, şiir veya kod gibi tüm boşlukları ve satır sonlarını aynen korumak için ise <code>&lt;pre&gt;...&lt;/pre&gt;</code> kullanılır.",
      "theoryCode": "<p>Birinci satır<br>İkinci satır</p>\n<hr>\n<pre>Ad:   Ada\nRol:  Geliştirici</pre>",
      "task": "1. Bir paragraf içinde <code>&lt;br&gt;</code> ile alt satıra geçin.<br>2. Bölümleri ayırmak için bir yatay çizgi (<code>&lt;hr&gt;</code>) ve biçimi koruyan bir <code>&lt;pre&gt;</code> bloğu ekleyin.",
      "expectedOutput": "İki satırlı metin, altında yatay bir ayırıcı çizgi ve boşlukları korunmuş sabit genişlikli blok görünür.",
      "quiz": {
        "question": "Yeni bir paragraf açmadan sadece alt satıra inmek için hangi boş etiket kullanılır?",
        "options": [
          "<hr>",
          "<pre>",
          "<br>"
        ],
        "correctIndex": 2
      },
      "initialCode": "<!-- GÖREV: Satır kırma, yatay ayırıcı çizgi ve boşlukları koruyan ön biçimli blok ekleyin. -->\n",
      "mustInclude": [
        "<br",
        "<hr",
        "<pre"
      ],
      "errorMsg": "Satır sonu atlatma, yatay ayırıcı ve ön biçimli metin yapılarının eksiksiz eklendiğini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 6,
      "lang": "HTML",
      "unit": 1,
      "title": "6. Anlamsal Metin Vurguları",
      "desc": "strong, em, mark ve del etiketleri ile anlamlı vurgu.",
      "theory": "Metin içindeki önemli kısımları öne çıkarmak için anlamsal etiketler tercih edilir: <code>&lt;strong&gt;</code> önem derecesi yüksek kalın vurgu, <code>&lt;em&gt;</code> eğik vurgu, <code>&lt;mark&gt;</code> sarı fosforlu işaretleme ve <code>&lt;del&gt;</code> ise eski fiyat gibi üstü çizili metin üretir.",
      "theoryCode": "<p>Bu kurs <strong>ücretsiz</strong> ve <em>interaktiftir</em>. Bugüne özel <mark>yeni içerik</mark> eklendi. Eski değer: <del>100</del></p>",
      "task": "1. Bir paragraf içinde önemli bir kelimeyi <code>&lt;strong&gt;</code> ve eğik vurguyu <code>&lt;em&gt;</code> ile işaretleyin.<br>2. Fosforlu vurgu için <code>&lt;mark&gt;</code> (veya eski metin için <code>&lt;del&gt;</code>) kullanın.",
      "expectedOutput": "Paragraf içinde kalın, eğik ve fosforlu işaretlenmiş kelimeler görünür.",
      "quiz": {
        "question": "İndirim öncesi eski fiyat gibi üstü çizili metin göstermek için hangi etiket kullanılır?",
        "options": [
          "<mark>",
          "<del>",
          "<strong>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Bir paragraf oluşturup içindeki kelimelere anlamsal kalınlık, eğik vurgu ve fosforlu işaretleme uygulayın. -->\n",
      "mustInclude": [
        "<p",
        "<strong",
        "<em",
        "<mark"
      ],
      "errorMsg": "Paragraf içinde anlamsal kalınlaştırma, eğik vurgu ve işaretleme etiketlerinin açılıp kapandığından emin olun.",
      "isMiniProject": false
    },
    {
      "id": 7,
      "lang": "HTML",
      "unit": 1,
      "title": "7. Bağlantılar & Sayfa İçi Atlama (<a>)",
      "desc": "Dış sitelere, yeni sekmeye ve sayfa bölümlerine link verme.",
      "theory": "Web'i birbirine bağlayan köprüler <code>&lt;a href=\"...\"&gt;Metin&lt;/a&gt;</code> ile kurulur. Aynı sayfadaki bir bölüme atlamak için <code>href=\"#bolum1\"</code> kullanılır. Bağlantıyı yeni sekmede güvenli açmak için <code>target=\"_blank\"</code> ve güvenlik amacıyla <code>rel=\"noopener noreferrer\"</code> eklenir.",
      "theoryCode": "<a href=\"#iletisim\">İletişim Bölümüne Git</a>\n<br>\n<a href=\"https://codplus.edu\" target=\"_blank\" rel=\"noopener noreferrer\">COD+ Sitesini Aç</a>\n<h2 id=\"iletisim\">İletişim</h2>",
      "task": "1. <code>&lt;a&gt;</code> etiketiyle geçerli bir <code>href=\"...\"</code> adresi tanımlayın.<br>2. Bağlantıyı yeni sekmede açan <code>target=\"_blank\"</code> niteliğini ekleyin.",
      "expectedOutput": "Tıklanabilir bağlantı metinleri ve yeni sekme hedefi tanımlı link görünür.",
      "quiz": {
        "question": "Bağlantıyı yeni sekmede açarken güvenlik açığını önlemek için target='_blank' yanına hangi nitelik eklenir?",
        "options": [
          "rel=\"noopener noreferrer\"",
          "href=\"#\"",
          "download"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!-- GÖREV: Hedef adresi ve yeni sekmede açılma özelliği olan güvenli bir web bağlantısı oluşturun. -->\n",
      "mustInclude": [
        "<a",
        "href=",
        "target="
      ],
      "errorMsg": "Bağlantı yapısında yönlendirme adresinin ve hedef pencere özelliğinin eksiksiz olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 8,
      "lang": "HTML",
      "unit": 1,
      "title": "8. Sırasız, Sıralı & Tanım Listeleri",
      "desc": "ul, ol, li ve dl/dt/dd ile yapılandırılmış listeler.",
      "theory": "Verileri düzenli listelemek için üç liste türü vardır: Madde noktalı listeler için <code>&lt;ul&gt;</code>, adımlı sıralı listeler için <code>&lt;ol&gt;</code> kullanılır ve her öğe <code>&lt;li&gt;</code> içine yazılır. Kavram-açıklama sözlükleri için ise <code>&lt;dl&gt;</code> içinde terim (<code>&lt;dt&gt;</code>) ve açıklama (<code>&lt;dd&gt;</code>) ikilileri kullanılır.",
      "theoryCode": "<ul>\n  <li>HTML5</li>\n  <li>Semantik Yapı</li>\n</ul>\n<ol>\n  <li>İskeleti kur</li>\n  <li>İçeriği ekle</li>\n</ol>",
      "task": "1. En az bir sırasız liste (<code>&lt;ul&gt;</code>) ve bir sıralı liste (<code>&lt;ol&gt;</code>) tanımlayın.<br>2. Listelerin içine <code>&lt;li&gt;</code> öğeleri yerleştirin.",
      "expectedOutput": "Üstte madde işaretli, altta ise numaralı iki düzenli liste görüntülenir.",
      "quiz": {
        "question": "Terim ve açıklama eşleştirmesi yapan tanım listeleri hangi etiket grubuyla kurulur?",
        "options": [
          "<ul> ve <li>",
          "<dl>, <dt> ve <dd>",
          "<ol> ve <td>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Sayfanıza hem madde noktalı hem de numaralı olmak üzere iki ayrı liste ve içlerine öğeler ekleyin. -->\n",
      "mustInclude": [
        "<ul",
        "<ol",
        "<li"
      ],
      "errorMsg": "Sırasız liste, sıralı liste ve liste öğesi yapılarının doğru şekilde açılıp kapandığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 9,
      "lang": "HTML",
      "unit": 1,
      "title": "9. Görseller, Alt Metin & Figure",
      "desc": "Erişilebilir resimler ekleme ve altyazı bağlama.",
      "theory": "Görsel eklemek için boş etiket olan <code>&lt;img src=\"...\" alt=\"...\"&gt;</code> kullanılır. <code>src</code> kaynak yolunu, <code>alt</code> ise resim yüklenmezse veya ekran okuyucular için okunacak açıklamayı belirtir. Görsele resmi bir altyazı bağlamak için <code>&lt;figure&gt;</code> kapsayıcısı ve içinde <code>&lt;figcaption&gt;</code> kullanılır; performans için <code>loading=\"lazy\"</code> eklenebilir.",
      "theoryCode": "<figure>\n  <img src=\"https://via.placeholder.com/160x90\" alt=\"Örnek proje önizleme görseli\" loading=\"lazy\">\n  <figcaption>Şekil 1: İlk HTML5 Görsel Kartı</figcaption>\n</figure>",
      "task": "1. Görselin kaynağını ve erişilebilir <code>alt</code> açıklamasını içeren bir resim ekleyin.<br>2. Görseli <code>&lt;figure&gt;</code> ve <code>&lt;figcaption&gt;</code> altyazı yapısıyla sarın.",
      "expectedOutput": "Görsel ve hemen altında anlamsal altyazı açıklaması görüntülenir.",
      "quiz": {
        "question": "Görme engelli kullanıcıların ekran okuyucuları ve arama motorları için resmin açıklamasını tutan zorunlu nitelik hangisidir?",
        "options": [
          "title",
          "alt",
          "caption"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Kaynak yolu ve alternatif açıklaması bulunan bir görseli anlamsal altyazı kapsayıcısı içine yerleştirin. -->\n",
      "mustInclude": [
        "<img",
        "src=",
        "alt=",
        "<figure",
        "<figcaption"
      ],
      "errorMsg": "Görsel bileşeniyle birlikte kaynak yolu, erişilebilir açıklama niteliği ve altyazılı görsel kapsayıcısının eksiksiz olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 10,
      "lang": "HTML",
      "unit": 1,
      "title": "10. MİNİ PROJE: Tam İskeletli Kişisel Tanıtım Sayfası",
      "desc": "1. Bölümde öğrendiğin tam HTML5 belge iskeletini sıfırdan kur.",
      "theory": "Tebrikler! 1. Bölümü tamamladın. Şimdi boş bir dosyada başlıyormuş gibi en baştan standart HTML5 belge iskeletini kurup Türkçe karakter ayarını, sekme başlığını ve gövde içinde ana başlık, paragraf ile görsel öğelerini birleştir.",
      "theoryCode": "<!-- İpucu: En baştan belge bildirimi, kök yapı, Türkçe karakterli üst veri ve sekme başlığıyla gövdeyi kurun; gövdeye ana başlık, tanıtım paragrafı ve açıklamalı görsel ekleyin. -->",
      "quiz": {
        "question": "Geçerli bir HTML5 sayfasının en tepeden başlayarak doğru hiyerarşik sıralaması hangisidir?",
        "options": [
          "head > body > html",
          "DOCTYPE > html > head > body",
          "html > DOCTYPE > body"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Sıfırdan tam HTML5 belge çatısını kurun; üst veri alanına Türkçe karakter desteği ve sekme başlığı, gövdeye ise ana başlık, kısa biyografi ve açıklamalı profil görseli ekleyin. -->\n",
      "mustInclude": [
        "<!DOCTYPE html>",
        "<html",
        "<head",
        "charset",
        "<title",
        "<body",
        "<h1",
        "<p",
        "<img",
        "alt="
      ],
      "errorMsg": "Tam HTML5 belge bildirimi, kök yapı, Türkçe karakter kodlamalı üst veri, sekme başlığı ve gövde içindeki başlık, paragraf, açıklamalı görsel yapılarını kontrol edin.",
      "isMiniProject": true,
      "task": "1. Sayfanın en üstünde standart HTML5 belge bildirimini, kök belgeyi, Türkçe karakter kodlamasını ve tarayıcı sekme başlığını tanımlayın.<br>2. Görünür gövde alanı içine adınızı taşıyan ana başlık, kısa bir tanıtım paragrafı ve alternatif metinli bir profil görseli yerleştirin.",
      "expectedOutput": "Üstte sekme başlığı görünen, Türkçe uyumlu tam bir HTML5 kişisel tanıtım sayfası."
    },
    {
      "id": 11,
      "lang": "HTML",
      "unit": 2,
      "title": "11. Kapsayıcılar: Div, Span, ID & Class",
      "desc": "Blok ve satır içi gruplama ile öğelere kimlik ve sınıf verme.",
      "theory": "Sayfa öğelerini gruplamak için <code>&lt;div&gt;</code> (tüm satırı kaplayan blok) ve <code>&lt;span&gt;</code> (yalnızca içeriği kadar yer tutan satır içi) kapsayıcıları kullanılır. Bir öğeyi tekil işaretlemek için <code>id=\"...\"</code> (sayfada benzersiz), ortak grup adlandırması için ise <code>class=\"...\"</code> niteliği verilir.",
      "theoryCode": "<div id=\"ozet-kart\" class=\"kart\">\n  <p>Durum: <span class=\"rozet\">Aktif</span></p>\n</div>",
      "task": "1. Sınıf veya kimlik niteliği taşıyan bir blok kapsayıcı (<code>&lt;div&gt;</code>) açın.<br>2. İçine metnin bir kısmını saran satır içi <code>&lt;span&gt;</code> öğesi yerleştirin.",
      "expectedOutput": "Blok kapsayıcı içinde satır içi gruplanmış metin yapısı görünür.",
      "quiz": {
        "question": "Sadece içeriği kadar yer kaplayan satır içi (inline) kapsayıcı etiketi hangisidir?",
        "options": [
          "<div>",
          "<span>",
          "<section>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Bir blok kapsayıcı içine paragraf ve satır içi vurgulama kapsayıcısı ekleyin. -->\n",
      "mustInclude": [
        "<div",
        "</div>",
        "<span"
      ],
      "errorMsg": "Blok ve satır içi kapsayıcı yapılarının doğru yazılıp kapatıldığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 12,
      "lang": "HTML",
      "unit": 2,
      "title": "12. Temel Tablo Yapısı (table, tr, th, td)",
      "desc": "Verileri satır ve sütunlar halinde düzenleme.",
      "theory": "Listelenen verileri düzenli satır ve sütunlarda göstermek için <code>&lt;table&gt;</code> etiketi kullanılır. Tablodaki her satır <code>&lt;tr&gt;</code> (table row), koyu ortalı sütun başlık hücreleri <code>&lt;th&gt;</code> (table header) ve normal veri hücreleri <code>&lt;td&gt;</code> (table data) içine yazılır.",
      "theoryCode": "<table border=\"1\">\n  <tr>\n    <th>Öğrenci</th>\n    <th>Puan</th>\n  </tr>\n  <tr>\n    <td>Deniz</td>\n    <td>95</td>\n  </tr>\n</table>",
      "task": "1. Kenarlıklı bir <code>&lt;table&gt;</code> oluşturun.<br>2. İlk satırda <code>&lt;th&gt;</code> başlık hücreleri, ikinci satırda <code>&lt;td&gt;</code> veri hücreleri ekleyin.",
      "expectedOutput": "Başlık satırı kalın vurgulu iki sütunlu düzenli bir veri tablosu görünür.",
      "quiz": {
        "question": "Tabloda yeni bir satır oluşturmak için hangi etiket kullanılır?",
        "options": [
          "<td>",
          "<th>",
          "<tr>"
        ],
        "correctIndex": 2
      },
      "initialCode": "<!-- GÖREV: Başlık hücreleri ve en az bir veri satırı içeren düzenli bir tablo oluşturun. -->\n",
      "mustInclude": [
        "<table",
        "<tr",
        "<th",
        "<td"
      ],
      "errorMsg": "Tablo kapsayıcısı, satır, başlık hücresi ve veri hücresi etiketlerinin tamamının bulunduğundan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 13,
      "lang": "HTML",
      "unit": 2,
      "title": "13. Anlamsal Tablolar (caption, thead, tbody, tfoot)",
      "desc": "Büyük tabloları başlık, gövde ve alt toplam bölümlerine ayırma.",
      "theory": "Profesyonel HTML5 tabloları anlamsal parçalara bölünür: <code>&lt;caption&gt;</code> tabloya genel açıklama başlığı ekler. Başlık satırı <code>&lt;thead&gt;</code>, asıl veriler <code>&lt;tbody&gt;</code> ve genel toplam gibi alt bilgi satırı <code>&lt;tfoot&gt;</code> içine yazılır; bu ayrım ekran okuyucular ve yazdırma düzeni için kritiktir.",
      "theoryCode": "<table border=\"1\">\n  <caption>Aylık Gider Tablosu</caption>\n  <thead><tr><th>Kalem</th><th>Tutar</th></tr></thead>\n  <tbody><tr><td>Sunucu</td><td>200 TL</td></tr></tbody>\n  <tfoot><tr><td>Toplam</td><td>200 TL</td></tr></tfoot>\n</table>",
      "task": "1. Tabloya genel başlık ekleyen <code>&lt;caption&gt;</code> ekleyin.<br>2. Satırları anlamsal olarak <code>&lt;thead&gt;</code>, <code>&lt;tbody&gt;</code> ve <code>&lt;tfoot&gt;</code> bölümlerine ayırın.",
      "expectedOutput": "Üstte tablo başlığı, başlık satırı, gövde verisi ve altta özet toplam satırı olan semantik tablo görünür.",
      "quiz": {
        "question": "Tablonun 'Genel Toplam' gibi alt özet satırını hangi semantik etiket içine yazarız?",
        "options": [
          "<tfoot>",
          "<tbody>",
          "<caption>"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!-- GÖREV: Tablo başlığı ile başlık, gövde ve alt özet bölümlerine ayrılmış anlamsal bir tablo kurun. -->\n",
      "mustInclude": [
        "<table",
        "<caption",
        "<thead",
        "<tbody",
        "<tfoot"
      ],
      "errorMsg": "Tabloda genel başlık ile başlık, gövde ve alt bilgi bölümlerinin eksiksiz tanımlandığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 14,
      "lang": "HTML",
      "unit": 2,
      "title": "14. Hücre Birleştirme (colspan & rowspan)",
      "desc": "Birden fazla sütunu veya satırı tek hücrede birleştirme.",
      "theory": "Tablolarda geniş başlık veya kategori hücreleri için <code>colspan=\"2\"</code> (yatayda 2 sütun kaplar) ve <code>rowspan=\"2\"</code> (dikeyde 2 satır kaplar) nitelikleri kullanılır. Birleştirdiğiniz ek hücre sayısı kadar ilgili satır veya alt satırdaki fazladan hücreleri yazmamalısınız.",
      "theoryCode": "<table border=\"1\">\n  <tr><th colspan=\"2\">Ders Programı</th></tr>\n  <tr><td rowspan=\"2\">Salı</td><td>HTML5</td></tr>\n  <tr><td>Semantik Yapı</td></tr>\n</table>",
      "task": "1. En az iki sütunu tek başlıkta birleştiren <code>colspan</code> niteliğini kullanın.<br>2. İki satırı dikey birleştiren <code>rowspan</code> niteliğini uygulayın.",
      "expectedOutput": "Üst başlığı tüm sütunlara yayılmış ve bir hücresi iki satır yüksekliğinde olan birleşik tablo görünür.",
      "quiz": {
        "question": "Bir tablo hücresinin yatay olarak 3 sütun boyunca uzamasını sağlayan nitelik hangisidir?",
        "options": [
          "rowspan=\"3\"",
          "colspan=\"3\"",
          "span=\"3\""
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Yatay sütun birleştirme ve dikey satır birleştirme kullanan bir tablo oluşturun. -->\n",
      "mustInclude": [
        "<table",
        "colspan",
        "rowspan"
      ],
      "errorMsg": "Tablonuzda hem yatay sütun birleştirme hem de dikey satır birleştirme özelliklerinin kullanıldığından emin olun.",
      "isMiniProject": false
    },
    {
      "id": 15,
      "lang": "HTML",
      "unit": 2,
      "title": "15. Formlar & Erişilebilir Etiketler (form, label)",
      "desc": "Kullanıcı verisi toplama ve label-input eşleştirmesi.",
      "theory": "Kullanıcıdan veri toplamak için <code>&lt;form&gt;</code> kapsayıcısı kullanılır. Her giriş kutusunun ne amaçla olduğunu belirtmek için <code>&lt;label for=\"...\"&gt;</code> yazılır ve hedef <code>&lt;input id=\"...\"&gt;</code> ile eşleştirilir; böylece etikete tıklandığında kutu odaklanır. Sunucuya gidecek anahtar adı ise <code>name</code> niteliği belirler.",
      "theoryCode": "<form>\n  <label for=\"ad\">Adınız:</label>\n  <input id=\"ad\" name=\"ad\" type=\"text\" placeholder=\"Ada\">\n</form>",
      "task": "1. Bir <code>&lt;form&gt;</code> kapsayıcısı açın.<br>2. İçine <code>for</code> ile bağlı <code>&lt;label&gt;</code> ve eşleşen <code>id</code> taşıyan bir <code>&lt;input&gt;</code> ekleyin.",
      "expectedOutput": "Başlığına tıklandığında otomatik odaklanan erişilebilir bir metin giriş kutusu görünür.",
      "quiz": {
        "question": "label for='email' ile input id='email' eşleştirmesinin temel amacı nedir?",
        "options": [
          "Sayfa rengini değiştirir",
          "Etikete tıklandığında ilgili kutuyu odaklar (erişilebilirlik)",
          "Şifreyi gizler"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Açıklayıcı etiketle (label) giriş alanının birbirine bağlı olduğu bir kullanıcı formu oluşturun. -->\n",
      "mustInclude": [
        "<form",
        "<label",
        "<input"
      ],
      "errorMsg": "Form kapsayıcısı içinde açıklayıcı alan etiketi ve kullanıcı giriş kutusunun doğru kurulduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 16,
      "lang": "HTML",
      "unit": 2,
      "title": "16. Modern Input Tipleri",
      "desc": "email, password, date, number ve range kontrolleri.",
      "theory": "HTML5 ile <code>&lt;input&gt;</code> etiketine verilen <code>type</code> değeri kullanıcı deneyimini doğrudan değiştirir: <code>type=\"email\"</code> e-posta formatını tanır, <code>type=\"password\"</code> karakterleri gizler, <code>type=\"date\"</code> takvim açar ve <code>type=\"range\"</code> sürüklenebilir kaydırma çubuğu üretir.",
      "theoryCode": "<form>\n  <input type=\"email\" placeholder=\"ornek@mail.com\"><br>\n  <input type=\"password\" placeholder=\"Şifre\"><br>\n  <input type=\"date\">\n</form>",
      "task": "1. Bir form içinde en az iki farklı <code>type=\"...\"</code> değerine sahip <code>&lt;input&gt;</code> alanı oluşturun.<br>2. Örneğin e-posta, şifre veya tarih alanlarını bir arada test edin.",
      "expectedOutput": "E-posta kutusu, maskeli şifre kutusu ve tarayıcı tarih seçicisi görünür.",
      "quiz": {
        "question": "Kullanıcıdan takvim seçicisi ile tarih almak için hangi input türü kullanılır?",
        "options": [
          "type=\"calendar\"",
          "type=\"date\"",
          "type=\"time\""
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Farklı veri türleri toplayan modern giriş alanlarından oluşan bir form oluşturun. -->\n",
      "mustInclude": [
        "<form",
        "<input",
        "type="
      ],
      "errorMsg": "Form içinde giriş alanlarının türünü belirten geçerli tip özniteliklerini kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 17,
      "lang": "HTML",
      "unit": 2,
      "title": "17. Seçim Kontrolleri (checkbox, radio, select, textarea)",
      "desc": "Çoklu seçim, tekli grup seçimi, açılır liste ve çok satırlı metin.",
      "theory": "Kullanıcıya seçenek sunarken: çoklu onay için <code>type=\"checkbox\"</code>, gruptan tek seçim için aynı <code>name</code> değerine sahip <code>type=\"radio\"</code> butonlar kullanılır. Açılır menü <code>&lt;select&gt;</code> ve <code>&lt;option&gt;</code> ile, uzun çok satırlı mesaj alanı ise <code>&lt;textarea&gt;</code> ile oluşturulur.",
      "theoryCode": "<form>\n  <select name=\"dil\">\n    <option value=\"html\">HTML5</option>\n    <option value=\"py\">Python</option>\n  </select><br>\n  <textarea placeholder=\"Notunuz...\"></textarea>\n</form>",
      "task": "1. Form içine seçenekli bir <code>&lt;select&gt;</code> ve <code>&lt;option&gt;</code> açılır listesi ekleyin.<br>2. Altına çok satırlı mesajlar için <code>&lt;textarea&gt;</code> yerleştirin.",
      "expectedOutput": "Seçenek listesi içeren açılır menü ve boyutlandırılabilir çok satırlı metin alanı görünür.",
      "quiz": {
        "question": "Radio butonların bir grup oluşturup aynı anda yalnızca birinin seçilebilmesi için hangi nitelikleri aynı olmalıdır?",
        "options": [
          "placeholder",
          "name",
          "value"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Açılır seçim listesi ve çok satırlı mesaj girişi içeren bir form oluşturun. -->\n",
      "mustInclude": [
        "<form",
        "<select",
        "<option",
        "<textarea"
      ],
      "errorMsg": "Form içinde açılır liste kapsayıcısı, seçenek öğesi ve çok satırlı metin alanının bulunduğundan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 18,
      "lang": "HTML",
      "unit": 2,
      "title": "18. Form Gruplama & Buton Türleri",
      "desc": "fieldset, legend çerçeveleri ve submit/reset butonları.",
      "theory": "Büyük formları düzenli çerçevelere bölmek için ilgili alanlar <code>&lt;fieldset&gt;</code> içine alınır ve grubun başlığı <code>&lt;legend&gt;</code> ile yazılır. Gönderim düğmeleri <code>&lt;button type=\"submit\"&gt;</code> (formu gönderir) veya <code>&lt;button type=\"reset\"&gt;</code> (alanları temizler) şeklinde tanımlanır.",
      "theoryCode": "<form>\n  <fieldset>\n    <legend>Üyelik Bilgileri</legend>\n    <input type=\"text\" placeholder=\"Kullanıcı adı\">\n    <button type=\"submit\">Kaydet</button>\n  </fieldset>\n</form>",
      "task": "1. Form alanlarını <code>&lt;fieldset&gt;</code> ve başlık olarak <code>&lt;legend&gt;</code> ile gruplayın.<br>2. İçine etkileşim için bir <code>&lt;button&gt;</code> ekleyin.",
      "expectedOutput": "Başlıklı ince bir çerçeve içine alınmış form kutusu ve gönder butonu görünür.",
      "quiz": {
        "question": "Form içindeki tüm giriş alanlarını tek tıkla başlangıç değerlerine sıfırlayan buton türü nedir?",
        "options": [
          "<button type=\"clear\">",
          "<button type=\"reset\">",
          "<button type=\"empty\">"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Giriş alanlarını başlıklı anlamsal bir çerçeve grubuna alıp buton ekleyin. -->\n",
      "mustInclude": [
        "<form",
        "<fieldset",
        "<legend",
        "<button"
      ],
      "errorMsg": "Form içinde grup çerçevesi, çerçeve başlığı ve buton yapılarının eksiksiz olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 19,
      "lang": "HTML",
      "unit": 2,
      "title": "19. HTML5 Yerleşik Form Doğrulama",
      "desc": "JavaScript yazmadan tarayıcı seviyesinde veri doğrulama.",
      "theory": "Tarayıcılar HTML5 nitelikleriyle hatalı form gönderimini otomatik engeller: <code>required</code> alanı zorunlu kılar, <code>minlength=\"8\"</code> en az karakter sayısını denetler, <code>pattern</code> ise özel regex biçim kontrolü sağlar.",
      "theoryCode": "<form>\n  <label for=\"kod\">Davet Kodu:</label>\n  <input id=\"kod\" type=\"text\" required minlength=\"4\" placeholder=\"En az 4 karakter\">\n  <button type=\"submit\">Doğrula</button>\n</form>",
      "task": "1. Giriş alanı içeren bir form kurun ve boş geçilmemesi için <code>required</code> (ve isteğe bağlı <code>minlength</code>) ekleyin.<br>2. Doğrulamayı tetikleyecek bir gönder butonu ekleyin.",
      "expectedOutput": "Alan boş bırakılıp gönder butonuna basıldığında tarayıcı yerleşik uyarı balonu gösterir.",
      "quiz": {
        "question": "Bir form alanının boş bırakılarak gönderilmesini tarayıcı seviyesinde engelleyen HTML5 niteliği nedir?",
        "options": [
          "mandatory",
          "required",
          "validate"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Boş gönderimi engelleyen zorunluluk kuralına sahip bir doğrulamalı form oluşturun. -->\n",
      "mustInclude": [
        "<form",
        "<input",
        "required",
        "<button"
      ],
      "errorMsg": "Formunuzda kullanıcı giriş kutusunun boş geçilememesini sağlayan doğrulama özniteliğini ve gönder butonunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 20,
      "lang": "HTML",
      "unit": 2,
      "title": "20. MİNİ PROJE: Kurs Program Tablosu & Kayıt Sayfası",
      "desc": "Tam sayfa iskeleti içinde anlamsal tablo ve doğrulamalı kayıt formu.",
      "theory": "Harika gidiyorsun! 2. Bölümü bitirdin. Şimdi tam bir HTML5 belge iskeleti içinde eğitim programını gösteren bir veri tablosu ve erişilebilir, zorunlu alan doğrulamalı bir kurs kayıt formunu aynı sayfada birleştir.",
      "theoryCode": "<!-- İpucu: Tam HTML5 sayfa iskeleti içine satırları olan bir veri tablosu ile erişilebilir etiketli, zorunluluk kuralı taşıyan ve butonlu bir kayıt formu yerleştirin. -->",
      "quiz": {
        "question": "Form içindeki bir alanın sunucuya hangi anahtar adıyla gönderileceğini hangi nitelik belirler?",
        "options": [
          "placeholder",
          "name",
          "for"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Tam HTML5 iskeleti kurup gövdede ders programını gösteren bir tablo ve erişilebilir, zorunlu alanlı bir kayıt formu oluşturun. -->\n",
      "mustInclude": [
        "<!DOCTYPE html>",
        "<html",
        "<head",
        "<body",
        "<table",
        "<tr",
        "<form",
        "<label",
        "<input",
        "required",
        "<button"
      ],
      "errorMsg": "Tam HTML5 belge çatısı içinde satırlı bir veri tablosu ile etiketli, zorunluluk kuralına sahip ve butonlu kayıt formunun eksiksiz olduğunu kontrol edin.",
      "isMiniProject": true,
      "task": "1. Sayfayı standart HTML5 belge iskeleti (belge bildirimi, kök yapı, üst veri ve gövde) ile başlatın.<br>2. Gövdeye satır ve hücrelerden oluşan bir ders programı tablosu ekleyin.<br>3. Altına açıklayıcı alan etiketli, boş bırakılamaz doğrulamalı ve gönder butonlu bir kayıt formu yerleştirin.",
      "expectedOutput": "Üstte kurs programı tablosu, altta ise doğrulamalı kayıt formu bulunan tam HTML5 sayfası."
    },
    {
      "id": 21,
      "lang": "HTML",
      "unit": 3,
      "title": "21. Semantik Üst Alan & Navigasyon (header, nav)",
      "desc": "Site başlığı ve menü çubuğunu anlamsal olarak kurma.",
      "theory": "Modern HTML5 mimarisinde her alanı anlamsız <code>&lt;div&gt;</code> kutularıyla doldurmayız. Sayfanın veya bölümün tanıtıcı üst alanı <code>&lt;header&gt;</code> içine, site içi gezinme bağlantıları ve menüleri ise <code>&lt;nav&gt;</code> etiketine konur.",
      "theoryCode": "<header>\n  <h1>COD+ Portal</h1>\n  <nav>\n    <a href=\"#dersler\">Dersler</a> |\n    <a href=\"#projeler\">Projeler</a>\n  </nav>\n</header>",
      "task": "1. Sayfanın üst banner alanı için <code>&lt;header&gt;</code> etiketi açın.<br>2. İçine bağlantılar barındıran bir <code>&lt;nav&gt;</code> menü yapısı yerleştirin.",
      "expectedOutput": "Başlık ve tıklanabilir gezinme linklerinden oluşan anlamsal üst menü alanı görünür.",
      "quiz": {
        "question": "Sayfadaki ana gezinme menüsü bağlantılarını hangi semantik etiketle sarmak doğrudur?",
        "options": [
          "<div>",
          "<nav>",
          "<aside>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Sayfanın üst alanını ve gezinme bağlantılarını içeren semantik menü yapısını kurun. -->\n",
      "mustInclude": [
        "<header",
        "<nav",
        "<a"
      ],
      "errorMsg": "Semantik üst alan kapsayıcısı içinde menü bloğu ve bağlantıların eksiksiz kurulduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 22,
      "lang": "HTML",
      "unit": 3,
      "title": "22. Ana İçerik, Bölümler & Makale (main, section, article)",
      "desc": "Sayfa gövdesini anlamlı ana içerik bölgelerine ayırma.",
      "theory": "Sayfanın asıl benzersiz içeriği tek bir <code>&lt;main&gt;</code> içine yazılır. Bu içeriğin tematik kısımları <code>&lt;section&gt;</code> ile ayrılır. Blog yazısı, haber kartı veya ürün kartı gibi kendi başına bağımsız anlam taşıyan parçalar ise <code>&lt;article&gt;</code> etiketiyle tanımlanır.",
      "theoryCode": "<main>\n  <section>\n    <h2>Güncel Duyurular</h2>\n    <article>\n      <h3>HTML5 İskeleti Tamamlandı</h3>\n      <p>Artık semantik yapıyı profesyonelce kurabilirsiniz.</p>\n    </article>\n  </section>\n</main>",
      "task": "1. Sayfanın ana içeriğini saran <code>&lt;main&gt;</code> bölgesini oluşturun.<br>2. İçine bir <code>&lt;section&gt;</code> bölümü ve bağımsız bir <code>&lt;article&gt;</code> içerik bloğu ekleyin.",
      "expectedOutput": "Ana içerik bölgesi içinde tematik başlık ve makale kartı düzenli görünür.",
      "quiz": {
        "question": "Bir blog yazısı veya haber gibi tek başına bağımsız dağıtılabilen içerik birimi için hangi etiket kullanılır?",
        "options": [
          "<article>",
          "<nav>",
          "<header>"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!-- GÖREV: Birincil ana içerik bölgesi içinde tematik kısım ve bağımsız makale yapısı oluşturun. -->\n",
      "mustInclude": [
        "<main",
        "<section",
        "<article"
      ],
      "errorMsg": "Ana içerik, tematik bölüm ve bağımsız makale kapsayıcılarının doğru açılıp kapatıldığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 23,
      "lang": "HTML",
      "unit": 3,
      "title": "23. Yan İçerik & Alt Bilgi (aside, footer)",
      "desc": "Tamamlayıcı kenar kutusu ve sayfa alt bilgisi kurma.",
      "theory": "Ana içerikle ilişkili ama ikincil yan kutular (ipucu kutusu, yazar biyografisi, yan menü) <code>&lt;aside&gt;</code> ile tanımlanır. Sayfanın en altındaki telif hakkı, gizlilik linkleri ve iletişim bölümü ise <code>&lt;footer&gt;</code> içine yerleştirilir.",
      "theoryCode": "<aside>\n  <h3>Hızlı İpucu</h3>\n  <p>Semantik etiketler Google SEO sıralamanızı güçlendirir.</p>\n</aside>\n<footer>\n  <p>&copy; 2026 COD+ Eğitim Platformu</p>\n</footer>",
      "task": "1. İkincil bilgi için bir <code>&lt;aside&gt;</code> yan içerik kutusu ekleyin.<br>2. Altına telif hakkı metni içeren bir <code>&lt;footer&gt;</code> alt bilgi alanı oluşturun.",
      "expectedOutput": "Tamamlayıcı yan bilgi bölümü ve sayfanın alt telif hakkı satırı görünür.",
      "quiz": {
        "question": "Ana metinle doğrudan aynı akışta olmayan yan içerikler (biyografi, ilgili linkler, ipucu kutusu) için hangi etiket kullanılır?",
        "options": [
          "<aside>",
          "<main>",
          "<footer>"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!-- GÖREV: Yan bilgi kutusu ve altında sayfa telif bilgisini taşıyan alt alanı oluşturun. -->\n",
      "mustInclude": [
        "<aside",
        "<footer"
      ],
      "errorMsg": "Tamamlayıcı yan içerik alanı ve sayfa alt bilgi bölümünün doğru kurulduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 24,
      "lang": "HTML",
      "unit": 3,
      "title": "24. Video & Ses Oynatıcı (video, audio, source)",
      "desc": "Eklenti olmadan tarayıcıda medya oynatma.",
      "theory": "HTML5 ile sayfaya harici eklenti olmadan medya eklenir: Video için <code>&lt;video controls&gt;</code>, ses için <code>&lt;audio controls&gt;</code> kullanılır. <code>controls</code> oynat/duraklat düğmelerini açar. Otomatik oynatma gerekiyorsa tarayıcı politikası gereği <code>muted</code> niteliği zorunludur; medya kaynakları ise <code>&lt;source&gt;</code> ile verilir.",
      "theoryCode": "<video width=\"260\" controls muted>\n  <source src=\"tanitim.mp4\" type=\"video/mp4\">\n  Tarayıcınız video etiketini desteklemiyor.\n</video>",
      "task": "1. Kontrolleri açık bir <code>&lt;video&gt;</code> veya <code>&lt;audio&gt;</code> oynatıcı etiketi oluşturun.<br>2. Oynat/duraklat düğmeleri için <code>controls</code> ve kaynak için <code>&lt;source&gt;</code> ekleyin.",
      "expectedOutput": "Ekranda oynat, duraklat ve ses kontrollerine sahip HTML5 medya oynatıcısı görünür.",
      "quiz": {
        "question": "Modern tarayıcıların videoyu otomatik başlatabilmesi için autoplay niteliğinin yanında hangisi zorunludur?",
        "options": [
          "loop",
          "muted",
          "poster"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Kullanıcı oynatma düğmeleri aktif ve medya kaynağı tanımlı bir video veya ses oynatıcı oluşturun. -->\n",
      "mustInclude": [
        "<video",
        "controls"
      ],
      "errorMsg": "Video oynatıcı etiketinin, kullanıcı kontrol düğmeleri özniteliğinin ve kapanışının eksiksiz olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 25,
      "lang": "HTML",
      "unit": 3,
      "title": "25. Harici İçerik Gömme (iframe & sandbox)",
      "desc": "Harita, video veya başka bir sayfayı güvenli çerçeveye alma.",
      "theory": "Harita, belge veya harici video gibi kaynakları sayfanızın içine gömmek için <code>&lt;iframe src=\"...\" title=\"...\"&gt;&lt;/iframe&gt;</code> kullanılır. Üçüncü parti gömülü içeriğin ana sayfanıza zarar vermesini kısıtlamak için güvenlik kalkanı olarak <code>sandbox</code> niteliği ve erişilebilirlik için <code>title</code> eklenir.",
      "theoryCode": "<iframe src=\"about:blank\" title=\"Örnek Gömülü Çerçeve\" width=\"300\" height=\"120\" sandbox></iframe>",
      "task": "1. Sayfaya kaynak yolu ve açıklaması olan bir <code>&lt;iframe&gt;</code> çerçevesi ekleyin.<br>2. Güvenlik kısıtlaması için <code>sandbox</code> niteliğini tanımlayın.",
      "expectedOutput": "Belirlenen genişlik ve yükseklikte gömülü güvenli bir çerçeve alanı görünür.",
      "quiz": {
        "question": "iframe içindeki sandbox niteliği hangi amaçla kullanılır?",
        "options": [
          "Videoyu tam ekran yapar",
          "Gömülen içeriğin izinlerini kısıtlayarak güvenliği artırır",
          "Çerçeve rengini değiştirir"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Kaynak adresi, başlığı ve güvenlik kısıtlaması bulunan bir gömülü çerçeve ekleyin. -->\n",
      "mustInclude": [
        "<iframe",
        "sandbox"
      ],
      "errorMsg": "Harici içerik çerçevesinin geçerli kaynak yolu, kapanış etiketi ve güvenlik kısıtlaması niteliği taşıdığından emin olun.",
      "isMiniProject": false
    },
    {
      "id": 26,
      "lang": "HTML",
      "unit": 3,
      "title": "26. Sıfır JS ile Akordiyon & Pencere (details, dialog)",
      "desc": "Sadece HTML5 kullanarak etkileşimli açılır bileşenler.",
      "theory": "Tek satır JavaScript yazmadan etkileşimli açılır-kapanır SSS (akordiyon) kutuları yapabilirsiniz: <code>&lt;details&gt;</code> kapsayıcısı içine tıklanabilir başlık için <code>&lt;summary&gt;</code> ve altına gizli açıklama konur (varsayılan kapalıdır). Modern açılır kutular için ise <code>&lt;dialog open&gt;</code> etiketi kullanılır.",
      "theoryCode": "<details>\n  <summary>HTML5 neden önemlidir?</summary>\n  <p>Web sayfalarının erişilebilir ve anlamlı temel iskeletini kurar.</p>\n</details>",
      "task": "1. Açılır-kapanır bir <code>&lt;details&gt;</code> bileşeni oluşturun.<br>2. İçine tıklanabilir <code>&lt;summary&gt;</code> başlığı ve bir detay paragrafı ekleyin.",
      "expectedOutput": "Tıklandığında içeriği açılıp kapanan etkileşimli akordiyon başlığı görünür.",
      "quiz": {
        "question": "Sıfır JavaScript ile açılıp kapanabilen akordiyon menü hangi etiket çiftiyle oluşturulur?",
        "options": [
          "details ve summary",
          "div ve span",
          "section ve p"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!-- GÖREV: JavaScript gerektirmeden tıklanınca açılıp kapanabilen bir bilgi kutusu oluşturun. -->\n",
      "mustInclude": [
        "<details",
        "<summary"
      ],
      "errorMsg": "Açılır-kapanır akordiyon kapsayıcısı ve tıklanabilir başlık etiketinin doğru açılıp kapandığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 27,
      "lang": "HTML",
      "unit": 3,
      "title": "27. Erişilebilirlik (ARIA) & Sosyal Paylaşım (Open Graph)",
      "desc": "Ekran okuyucu etiketleri ve og:title meta tanımları.",
      "theory": "Profesyonel bir HTML5 iskeleti iki görünmez güç taşır: 1) Sosyal medya önizlemeleri için <code>&lt;head&gt;</code> içine konan Open Graph meta etiketleri (<code>&lt;meta property=\"og:title\" content=\"...\"&gt;</code>). 2) Ekran okuyucular için açıklayıcı etiket sağlayan <code>aria-label=\"...\"</code> niteliği.",
      "theoryCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <meta property=\"og:title\" content=\"COD+ Web Akademisi\">\n    <title>COD+ SEO & ARIA</title>\n  </head>\n  <body>\n    <nav aria-label=\"Ana Navigasyon\">\n      <a href=\"#giris\">Ana Sayfa</a>\n    </nav>\n  </body>\n</html>",
      "task": "1. Üst veri alanına <code>og:title</code> özelliğine sahip bir sosyal medya meta etiketi ekleyin.<br>2. Gövde içindeki menü veya butona açıklayıcı <code>aria-label=\"...\"</code> niteliği verin.",
      "expectedOutput": "Erişilebilirlik destekli menü ve tam HTML5 başlık bilgileri aktifleşir.",
      "quiz": {
        "question": "WhatsApp veya X (Twitter) gibi platformlarda sayfa linki paylaşıldığında önizleme başlığını belirleyen meta etiketi hangisidir?",
        "options": [
          "<meta property=\"og:title\">",
          "<meta aria-label=\"title\">",
          "<link rel=\"social\">"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <title>Erişilebilir Sayfa</title>\n    <!-- GÖREV: Sosyal medya paylaşım başlığı meta etiketini buraya ekleyin. -->\n  </head>\n  <body>\n    <!-- GÖREV: Ekran okuyucu erişilebilirlik etiketine sahip bir navigasyon veya buton ekleyin. -->\n  </body>\n</html>",
      "mustInclude": [
        "og:title",
        "aria-label"
      ],
      "errorMsg": "Üst veri alanında sosyal paylaşım başlığı tanımının ve gövdede erişilebilirlik etiketi niteliğinin bulunduğundan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 28,
      "lang": "HTML",
      "unit": 3,
      "title": "28. Harici CSS & JavaScript Bağlama (<link>, <script>)",
      "desc": "HTML iskeletini harici tasarım ve mantık dosyalarına bağlama.",
      "theory": "Gerçek web projelerinde HTML iskeleti ayrı dosyada durur; tasarım (<code>style.css</code>) <code>&lt;head&gt;</code> içinden <code>&lt;link rel=\"stylesheet\" href=\"style.css\"&gt;</code> ile, etkileşim kodları (<code>script.js</code>) ise <code>&lt;script src=\"script.js\" defer&gt;&lt;/script&gt;</code> ile bağlanır. <code>defer</code>, HTML iskeleti tamamen okunduktan sonra betiğin çalışmasını sağlar.",
      "theoryCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <title>Modüler Proje</title>\n    <link rel=\"stylesheet\" href=\"style.css\">\n    <script src=\"script.js\" defer></script>\n  </head>\n  <body>\n    <h1>Proje İskeleti Hazır</h1>\n  </body>\n</html>",
      "task": "1. Belgenin <code>&lt;head&gt;</code> alanına harici stil dosyasını bağlayan <code>&lt;link&gt;</code> etiketini ekleyin.<br>2. Sayfaya harici JavaScript dosyasını bağlayan <code>&lt;script&gt;</code> etiketini yerleştirin.",
      "expectedOutput": "Üst bilgi bandında sekme başlığı ve bağlı harici CSS/JS dosya rozetleri görünür.",
      "quiz": {
        "question": "Harici JavaScript dosyası bağlanırken HTML iskeleti tamamen yüklendikten sonra çalıştırılmasını sağlayan nitelik hangisidir?",
        "options": [
          "stylesheet",
          "defer",
          "charset"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <title>Proje İskeleti</title>\n    <!-- GÖREV: Harici stil dosyasını ve JavaScript dosyasını bu iskelete bağlayın. -->\n  </head>\n  <body>\n    <h1>Web Uygulaması</h1>\n  </body>\n</html>",
      "mustInclude": [
        "<link",
        "<script"
      ],
      "errorMsg": "Harici stil dosyası bağlantısı ile JavaScript betik bağlantısının doğru sözdizimiyle eklendiğini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 29,
      "lang": "HTML",
      "unit": 3,
      "title": "29. Çok Bölümlü Modern Sayfa Şablonu",
      "desc": "Üst menü, ana içerik, bölümler ve alt bilgiyi tek iskelette toplama.",
      "theory": "Gerçek dünyada profesyonel bir kurumsal veya portfolyo sayfası şu dört temel katmandan oluşur: Belge çatısı (<code>DOCTYPE</code>/<code>html</code>/<code>head</code>/<code>body</code>) + üst menü (<code>header</code>/<code>nav</code>) + ana gövde bölümleri (<code>main</code>/<code>section</code>) + telif alanı (<code>footer</code>).",
      "theoryCode": "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"UTF-8\">\n    <title>Modern Şablon</title>\n  </head>\n  <body>\n    <header>\n      <h1>Marka Adı</h1>\n      <nav><a href=\"#hakkinda\">Hakkında</a></nav>\n    </header>\n    <main>\n      <section id=\"hakkinda\">\n        <h2>Hakkımızda</h2>\n        <p>Semantik HTML5 sayfa düzeni kuruldu.</p>\n      </section>\n    </main>\n    <footer>\n      <p>&copy; 2026</p>\n    </footer>\n  </body>\n</html>",
      "task": "1. Tam HTML5 belge çatısı içinde <code>&lt;header&gt;</code> ve <code>&lt;nav&gt;</code> kurun.<br>2. Altına <code>&lt;main&gt;</code> içinde bir <code>&lt;section&gt;</code> ve en alta <code>&lt;footer&gt;</code> yerleştirin.",
      "expectedOutput": "Üst alan, gezinme menüsü, ana bölüm içeriği ve alt bilgiden oluşan eksiksiz sayfa düzeni görünür.",
      "quiz": {
        "question": "Standart bir semantik HTML5 sayfa şablonunda benzersiz ana içerik bölümleri hangi etiketin içinde yer alır?",
        "options": [
          "<footer>",
          "<main>",
          "<head>"
        ],
        "correctIndex": 1
      },
      "initialCode": "<!-- GÖREV: Tam HTML5 belge iskeleti içinde üst alan, menü, ana içerik bölümü ve alt bilgi katmanlarını birleştirin. -->\n",
      "mustInclude": [
        "<!DOCTYPE html>",
        "<html",
        "<head",
        "<body",
        "<header",
        "<nav",
        "<main",
        "<section",
        "<footer"
      ],
      "errorMsg": "Tam HTML5 belge çatısıyla birlikte üst alan, menü, ana içerik bölümü ve alt bilgi yapılarının eksiksiz kurulduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 30,
      "lang": "HTML",
      "unit": 3,
      "title": "30. BİTİRME PROJESİ: Sıfırdan Tam HTML5 Web Sitesi İskeleti",
      "desc": "Hiç bilmeyen seviyeden tam ve erişilebilir HTML5 web iskeleti kurma.",
      "theory": "Tebrikler! Sıfırdan başlayarak profesyonel HTML5 sayfa mimarisi kurma seviyesine ulaştın. Bitirme projende boş bir editörde baştan sona tam HTML5 belge iskeletini kur; içine semantik üst gezinme alanı, ana içerik bölümü, erişilebilir iletişim formu ve sayfa alt bilgisini yerleştir.",
      "theoryCode": "<!-- İpucu: Belge bildiriminden başlayarak kök belge, Türkçe karakterli üst veri ve sekme başlığını kurun; gövdede üst menü alanı, ana içerik bölümü, erişilebilir kullanıcı formu ve alt bilgi katmanlarını birleştirin. -->",
      "quiz": {
        "question": "Modern bir HTML5 web sitesi iskeletinde aşağıdakilerden hangisi mutlaka gövde alanında yer almalıdır?",
        "options": [
          "Görünür semantik sayfa bölümleri ve içerikler",
          "<meta charset=\"UTF-8\"> karakter ayarı",
          "<title> sekme başlığı"
        ],
        "correctIndex": 0
      },
      "initialCode": "<!-- GÖREV: Sıfırdan tam kapsamlı HTML5 web sitesi iskeletini kurun (belge bildirimi, kök yapı, Türkçe karakterli üst bilgi, sekme başlığı, semantik üst menü, ana içerik bölümü, form ve alt bilgi). -->\n",
      "mustInclude": [
        "<!DOCTYPE html>",
        "<html",
        "<head",
        "charset",
        "<title",
        "<body",
        "<header",
        "<nav",
        "<main",
        "<section",
        "<form",
        "<footer"
      ],
      "errorMsg": "Sıfırdan kurduğunuz web sitesi iskeletinde belge bildirimi, kök yapı, Türkçe uyumlu üst veri, sekme başlığı, semantik üst menü, ana bölüm, form ve alt bilgi katmanlarının eksiksiz olduğunu kontrol edin.",
      "isMiniProject": true,
      "task": "1. En tepeden başlayarak HTML5 belge bildirimini, kök belgeyi, Türkçe karakter kodlamasını ve tarayıcı sekme başlığını kurun.<br>2. Gövde içinde site başlığı ile gezinme bağlantılarını barındıran üst alanı ve ana içerik bölümünü yapılandırın.<br>3. Ana bölümün içine bir kullanıcı formu yerleştirin ve sayfayı alt bilgi (telif alanı) ile kapatın.",
      "expectedOutput": "Üstte sekme başlığı aktifleşen, semantik üst menü, ana içerik bölümü, iletişim formu ve alt bilgiden oluşan sıfırdan tam HTML5 web sitesi iskeleti."
    }
  ],
  "sql": [
    {
      "id": 1,
      "lang": "SQL",
      "unit": 1,
      "title": "1. İlk Sorgu: SELECT & Tablo Yapısı",
      "desc": "İlişkisel tabloları tanıma ve tüm sütunları okuma.",
      "theory": "<strong>SQL (Structured Query Language)</strong>, veritabanlarında tutulan verileri okumanın, eklemenin ve analiz etmenin evrensel dilidir. Veriler tıpkı Excel sayfaları gibi satır ve sütunlardan oluşan <strong>tablolarda</strong> saklanır.<br><br>PostgreSQL üzerinde veritabanındaki <code>ogrenciler</code> tablosunun tamamını görmek için <code>SELECT * FROM ogrenciler;</code> sorgusunu yazarız. Buradaki yıldız (<code>*</code>) tüm sütunları seç anlamına gelir.<br><br><strong>Kural:</strong> Büyük-küçük harf duyarsız olsalar da SQL anahtar sözcüklerini büyük harfle (<code>SELECT</code>, <code>FROM</code>), tablo ve sütun adlarını küçük harfle yazıp sorguyu <code>;</code> ile bitirmek profesyonel standarttır.",
      "theoryCode": "SELECT * FROM ogrenciler;",
      "task": "1. <code>ogrenciler</code> tablosundaki tüm sütunları ve tüm satırları listeleyen sorguyu yazın.<br>2. Komutu noktalı virgül ile tamamlayıp çıktıyı gözlemleyin.",
      "initialCode": "-- GÖREV: ogrenciler tablosundaki tüm kayıtları okuyun.\n",
      "mustInclude": [
        "select",
        "*",
        "from",
        "ogrenciler"
      ],
      "errorMsg": "Hedef tablodaki tüm alanları okuyan temel veri çekme ve kaynak belirtme yapısını kontrol edin.",
      "quiz": {
        "question": "SELECT * FROM ogrenciler; sorgusundaki * işareti veritabanına ne bildirir?",
        "options": [
          "Yalnızca ilk sıradaki tek satırı hızlıca döndürür",
          "Tablodaki tüm sütunların sonuç kümesine dahil edilmesini ister",
          "Tablodaki sayısal değerleri birbirleriyle çarparak toplar",
          "Metin türündeki sütunları güvenlik için gizli tutar"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "id | ad | sehir | bolum | puan | burslu | kayit_yili\n1 | Burak | İstanbul | Yazılım | 95 | true | 2024\n2 | Ayşe | Ankara | Veri Bilimi | 92 | true | 2024\n3 | Can | İzmir | Yazılım | 78 | false | 2025\n4 | Deniz | İstanbul | Veri Bilimi | 98 | true | 2024\n5 | Elif | Ankara | Siber Güvenlik | 85 | false | 2025\n6 | Mert | Bursa | Yazılım | NULL | false | 2025"
    },
    {
      "id": 2,
      "lang": "SQL",
      "unit": 1,
      "title": "2. Sütun Seçimi & AS Takma Adı",
      "desc": "Yalnızca gerekli sütunları çekme ve başlıkları yeniden adlandırma.",
      "theory": "Gerçek projelerde bir tabloda elliden fazla sütun bulunabilir; her sorguda <code>*</code> kullanmak hem ağı yavaşlatır hem raporu karmaşıklaştırır. Bu nedenle gereksiz veriyi taşımamak için yalnızca ihtiyacımız olan sütun adlarını virgülle ayırarak yazarız: <code>SELECT ad, puan FROM ogrenciler;</code>.<br><br>Rapor başlıklarını okunaklı kılmak için <code>AS</code> anahtar sözcüğüyle sütunlara geçici <strong>takma ad (alias)</strong> verebiliriz. Örneğin <code>puan AS basari_notu</code> kalıcı tabloyu değiştirmez, sadece ekrana basılan tablo başlığını özelleştirir.<br><br><strong>Not:</strong> Çıktı sütunları her zaman <code>SELECT</code> listesinde yazdığınız sırayla gelir.",
      "theoryCode": "SELECT ad AS ogrenci_adi, sehir, puan AS not_puani FROM ogrenciler;",
      "task": "1. <code>ogrenciler</code> tablosundan yalnızca <code>ad</code>, <code>sehir</code> ve <code>puan</code> sütunlarını seçin.<br>2. <code>ad</code> alanını <code>ogrenci_adi</code>, <code>puan</code> alanını <code>not_puani</code> başlığıyla gösterin.",
      "initialCode": "-- GÖREV: Yalnızca ad (ogrenci_adi), sehir ve puan (not_puani) sütunlarını listeleyin.\n",
      "mustInclude": [
        "select",
        "ad",
        "sehir",
        "puan",
        "as",
        "from"
      ],
      "errorMsg": "İstenen üç alanı seçtiğinizden ve iki sütuna geçici başlık verdiğinizden emin olun.",
      "quiz": {
        "question": "Bir sütunun yalnızca çıktı tablosundaki başlığını 'yil_sonu' olarak göstermek için ne yapılır?",
        "options": [
          "UPDATE komutuyla tablo sütununun adı kalıcı değiştirilir",
          "ORDER BY yil_sonu yazılarak başlık yeniden adlandırılır",
          "FROM yil_sonu şeklinde kaynak tablo takma adı verilir",
          "Sütun adının ardından AS yil_sonu ifadesi eklenir"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "ogrenci_adi | sehir | not_puani\nBurak | İstanbul | 95\nAyşe | Ankara | 92\nCan | İzmir | 78\nDeniz | İstanbul | 98\nElif | Ankara | 85\nMert | Bursa | NULL"
    },
    {
      "id": 3,
      "lang": "SQL",
      "unit": 1,
      "title": "3. WHERE ile Koşullu Filtreleme",
      "desc": "Karşılaştırma operatörleriyle satırları süzme.",
      "theory": "Binlerce satır arasından yalnızca belli bir ölçütü karşılayan kayıtları getirmek için <code>FROM</code> bölümünün hemen ardından <code>WHERE</code> koşulunu ekleriz. Sayısal sütunlarda <code>=</code>, <code>!=</code> (veya <code>&lt;&gt;</code>), <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code> işleçleri kullanılır.<br><br>Metin (string) değerler her zaman <strong>tek tırnak</strong> (<code>'Yazılım'</code>) içine yazılır; çift tırnak PostgreSQL'de sütun veya tablo adı demektir ve metin yerine kullanılırsa hata verir.<br><br><strong>Örnek:</strong> <code>SELECT ad, puan FROM ogrenciler WHERE puan &gt;= 90;</code> sorgusu yalnızca puanı 90 ve üstü olan satırları döndürür.",
      "theoryCode": "SELECT ad, bolum, puan FROM ogrenciler WHERE puan >= 90;",
      "task": "1. <code>ogrenciler</code> tablosundan <code>ad</code>, <code>bolum</code> ve <code>puan</code> sütunlarını seçin.<br>2. Yalnızca puanı 90 ve üzerinde olan öğrencileri listeleyin.",
      "initialCode": "-- GÖREV: Puanı 90 ve üzeri öğrencilerin ad, bolum ve puan bilgilerini getirin.\n",
      "mustInclude": [
        "select",
        "from",
        "where",
        "puan",
        ">="
      ],
      "errorMsg": "Satırları sayısal eşik koşuluna göre daraltan filtreleme ifadesi eksik.",
      "quiz": {
        "question": "SELECT ad FROM ogrenciler WHERE bolum = 'Yazılım'; sorgusu ogrenciler tablosunda nasıl çalışır?",
        "options": [
          "bolum değeri tam olarak 'Yazılım' olan satırların ad sütununu döndürür",
          "Tüm satırların bolum sütununu kalıcı olarak 'Yazılım' yapar",
          "bolum sütununu çıktı ekranından tamamen siler",
          "Yalnızca ilk bulunan öğrenciyi alfabetik sıralayıp verir"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "ad | bolum | puan\nBurak | Yazılım | 95\nAyşe | Veri Bilimi | 92\nDeniz | Veri Bilimi | 98"
    },
    {
      "id": 4,
      "lang": "SQL",
      "unit": 1,
      "title": "4. AND, OR, NOT & Parantez Önceliği",
      "desc": "Birden fazla koşulu mantıksal operatörlerle birleştirme.",
      "theory": "Gerçek filtreler genelde birden fazla kuralı aynı anda sınar. İki koşulun ikisi de doğruysa kayıt gelsin istiyorsak <code>AND</code>, en az birinin sağlanması yeterliyse <code>OR</code>, bir koşulu tersine çevirmek içinse <code>NOT</code> kullanırız.<br><br><strong>Kritik Tuzak:</strong> SQL'de <code>AND</code> işleci her zaman <code>OR</code> işlecinden daha önce değerlendirilir. Bu nedenle <code>OR</code> ile birleştirdiğiniz koşulları <code>WHERE (sehir = 'İstanbul' OR sehir = 'Ankara') AND burslu = true;</code> gibi <strong>parantez içine</strong> almalısınız; aksi halde yanlış satırlar sızar.<br><br>Mantıksal sütunlar (<code>BOOLEAN</code>) tırnaksız <code>true</code> veya <code>false</code> ile karşılaştırılır.",
      "theoryCode": "SELECT ad, sehir, puan FROM ogrenciler WHERE (sehir = 'İstanbul' OR sehir = 'Ankara') AND puan >= 90;",
      "task": "1. <code>ogrenciler</code> tablosundan <code>ad</code>, <code>sehir</code> ve <code>puan</code> alanlarını çekin.<br>2. Şehri İstanbul veya Ankara olup aynı zamanda puanı 90 ve üstü olanları parantez önceliğini koruyarak filtreleyin.",
      "initialCode": "-- GÖREV: (İstanbul veya Ankara) ve puan >= 90 koşulunu sağlayan öğrencileri getirin.\n",
      "mustInclude": [
        "select",
        "where",
        "or",
        "and",
        "ogrenciler"
      ],
      "errorMsg": "Çoklu mantıksal bağlaçları doğru gruplayarak filtreleyen yapıyı kontrol edin.",
      "quiz": {
        "question": "ogrenciler tablosunda (sehir = 'Ankara' OR puan >= 95) AND burslu = true koşulunda parantezler kaldırılırsa ne olur?",
        "options": [
          "PostgreSQL parantezsiz OR kullanımında her zaman sözdizimi hatası fırlatır",
          "Tüm operatörler soldan sağa eşit öncelikle işlenir, sonuç hiç değişmez",
          "AND öncelikli olduğu için puan >= 95 AND burslu önce bağlanır, şarta uymayan Ankaralılar da gelebilir",
          "Sadece burslu sütunu TRUE olan Ankara kayıtları listelenir"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "ad | sehir | puan\nBurak | İstanbul | 95\nAyşe | Ankara | 92\nDeniz | İstanbul | 98"
    },
    {
      "id": 5,
      "lang": "SQL",
      "unit": 1,
      "title": "5. ORDER BY ile Sıralama",
      "desc": "Sonuçları artan (ASC) veya azalan (DESC) düzene sokma.",
      "theory": "Tablodaki satırların belirli bir sırayla gelmesi garanti değildir; düzenlemek için sorgunun sonuna <code>ORDER BY</code> ekleriz. Varsayılan yön küçükten büyüğe yani artandır (<code>ASC</code>). En yüksek puandan en düşüğe sıralamak için sütunun yanına <code>DESC</code> yazarız.<br><br>Birden fazla ölçütle sıralama da mümkündür: <code>ORDER BY kayit_yili ASC, puan DESC</code> önce kayıt yılına göre gruplar gibi dizip aynı yıl içindekileri puana göre büyükten küçüğe sıralar.<br><br><strong>İpucu:</strong> PostgreSQL varsayılanında <code>DESC</code> sırasında <code>NULL</code> değerler en başta görünür; <code>NULLS LAST</code> ekleyerek boş kayıtları sona gönderebilirsiniz.",
      "theoryCode": "SELECT ad, puan FROM ogrenciler WHERE puan IS NOT NULL ORDER BY puan DESC;",
      "task": "1. Puanı boş olmayan öğrencilerin <code>ad</code> ve <code>puan</code> bilgilerini seçin.<br>2. Sonuçları puana göre en yüksekten en düşüğe doğru sıralayın.",
      "initialCode": "-- GÖREV: Puanı dolu öğrencileri puana göre azalan sırada listeleyin.\n",
      "mustInclude": [
        "select",
        "where",
        "order by",
        "desc"
      ],
      "errorMsg": "Boş olmayan satırları ayırıp azalan düzende sıralayan yapıyı kurun.",
      "quiz": {
        "question": "SELECT ad, maas FROM calisanlar ORDER BY departman_id ASC, maas DESC; sorgusu nasıl sıralar?",
        "options": [
          "İki sütunu toplayıp yalnızca çıkan toplam değere göre sıralar",
          "Önce departman_id küçükten büyüğe, aynı departman içindekileri ise maas büyükten küçüğe sıralar",
          "Sadece son yazılan maas DESC kuralını uygular, ilk kuralı yok sayar",
          "Önce maaşı azalan sıraya koyar, departman numarasını rastgele bırakır"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "ad | puan\nDeniz | 98\nBurak | 95\nAyşe | 92\nElif | 85\nCan | 78"
    },
    {
      "id": 6,
      "lang": "SQL",
      "unit": 1,
      "title": "6. DISTINCT, LIMIT & OFFSET (Sayfalama)",
      "desc": "Yinelenenleri ayıklama ve sayfalama mekanizması.",
      "theory": "Bir tabloda aynı şehir on kez geçiyor olabilir; benzersiz şehirlerin listesini görmek için sütundan önce <code>DISTINCT</code> yazarız: <code>SELECT DISTINCT sehir FROM ogrenciler;</code>.<br><br>Web sitelerinde her sayfada yalnızca belirli sayıda kayıt göstermek için <strong>sayfalama</strong> yaparız. <code>LIMIT 2</code> yalnızca ilk 2 satırı döndürür; <code>OFFSET 1</code> ise ilk satırı atlayıp sonraki satırlardan devam eder.<br><br><strong>Önemli:</strong> Güvenilir sayfalama için <code>LIMIT</code> ve <code>OFFSET</code> her zaman kararlı bir <code>ORDER BY</code> ile birlikte kullanılmalıdır.",
      "theoryCode": "SELECT ad, puan FROM ogrenciler WHERE puan IS NOT NULL ORDER BY puan DESC LIMIT 2 OFFSET 1;",
      "task": "1. Puanı dolu öğrencileri puana göre azalan sıralayın.<br>2. En yüksek puanlı ilk öğrenciyi atlayarak sonraki 2 öğrenciyi (<code>ad</code>, <code>puan</code>) getirin.",
      "initialCode": "-- GÖREV: Puanı dolu öğrencileri büyükten küçüğe sıralayıp ilk kişiyi atlayarak sonraki 2 kaydı alın.\n",
      "mustInclude": [
        "select",
        "order by",
        "limit",
        "offset"
      ],
      "errorMsg": "Sıralamadan sonra ilk satırı atlayıp sonraki iki satırı sınırlayan yapı eksik.",
      "quiz": {
        "question": "ogrenciler tablosunda puanı dolu 5 kişi varken 'ORDER BY puan DESC LIMIT 2 OFFSET 1' kaç satır ve kimleri getirir?",
        "options": [
          "En yüksek 1 kişiyi seçip diğer 2 kişiyi tamamen siler",
          "Sondan başlayarak puanı en düşük son 2 öğrenciyi döndürür",
          "1 satır döndürür ve ilk 2 sütunu ekrandan gizler",
          "En yüksek 1. sıradakini atlayıp 2. ve 3. en yüksek puanlı toplam 2 öğrenciyi getirir"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "ad | puan\nBurak | 95\nAyşe | 92"
    },
    {
      "id": 7,
      "lang": "SQL",
      "unit": 1,
      "title": "7. BETWEEN & IN Aralık/Liste Kümeleri",
      "desc": "Çok sayıda >= veya OR yazmak yerine temiz aralık ve liste sözdizimi.",
      "theory": "Bir sayının iki sınır arasında kalıp kalmadığını kontrol etmek için <code>puan &gt;= 80 AND puan &lt;= 95</code> yazmak yerine okunaklı <code>puan BETWEEN 80 AND 95</code> yapısını kullanırız. <code>BETWEEN</code> her iki uç değeri de kapsar (dahildir).<br><br>Aynı sütunu birden çok sabit değerle kıyaslarken uzun <code>OR</code> zincirleri yerine <code>IN</code> listesi tercih edilir: <code>sehir IN ('İstanbul', 'Ankara')</code>.<br><br>Tersini aramak istediğimizde <code>NOT BETWEEN</code> veya <code>NOT IN</code> kullanılabilir; ancak <code>NOT IN</code> listesinin içinde <code>NULL</code> varsa hiçbir satır eşleşmeyeceği için dikkatli olunmalıdır.",
      "theoryCode": "SELECT ad, sehir, puan FROM ogrenciler WHERE puan BETWEEN 80 AND 95 AND sehir IN ('İstanbul', 'Ankara');",
      "task": "1. <code>ogrenciler</code> tablosundan <code>ad</code>, <code>sehir</code> ve <code>puan</code> alanlarını seçin.<br>2. Puanı 80 ile 95 dahil aralığında ve şehri İstanbul veya Ankara olan öğrencileri aralık ve küme operatörleriyle filtreleyin.",
      "initialCode": "-- GÖREV: 80-95 puan aralığında ve (İstanbul, Ankara) kümesinde olan öğrencileri listeleyin.\n",
      "mustInclude": [
        "select",
        "where",
        "between",
        "in"
      ],
      "errorMsg": "Aralık taraması ve liste içi eşleşme operatörlerinin birlikte kullanıldığını doğrulayın.",
      "quiz": {
        "question": "WHERE puan BETWEEN 85 AND 95 koşulu ogrenciler tablosundan puanı 85 ve 95 olanları dahil eder mi?",
        "options": [
          "Evet, alt ve üst sınırların ikisini de kapsayarak 85 ve 95 puanları döndürür",
          "Hayır, yalnızca sınırların kesin içindeki 86..94 puanlarını getirir",
          "Yalnızca alt sınır 85'i dahil eder, üst sınır 95'i dışlar",
          "BETWEEN sadece tarihlerde çalışır, tam sayılarda hata verir"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "ad | sehir | puan\nBurak | İstanbul | 95\nAyşe | Ankara | 92\nElif | Ankara | 85"
    },
    {
      "id": 8,
      "lang": "SQL",
      "unit": 1,
      "title": "8. LIKE & ILIKE Kalıp Arama",
      "desc": "Yüzde (%) ve alt çizgi (_) jokerleriyle esnek arama.",
      "theory": "Tam eşleşme (<code>=</code>) yerine bir kelimenin başını, sonunu veya içinde geçen parçayı aramak için <code>LIKE</code> kullanırız. İki temel joker karakter vardır: <code>%</code> sıfır veya daha fazla karakteri, <code>_</code> ise tam olarak tek bir karakteri temsil eder.<br><br>Örneğin <code>'Veri%'</code> ifadesi <em>Veri</em> ile başlayan her bölümü bulurken <code>'____'</code> tam 4 harfli isimleri eşler. Standart <code>LIKE</code> büyük/küçük harf duyarlıdır.<br><br>PostgreSQL'e özgü <code>ILIKE</code> ise büyük/küçük harf farkını yok sayar; kullanıcı arama kutularında <code>ad ILIKE '%er%'</code> oldukça kullanışlıdır.",
      "theoryCode": "SELECT ad, sehir, bolum FROM ogrenciler WHERE bolum LIKE 'Veri%' OR ad ILIKE '%er%';",
      "task": "1. <code>ogrenciler</code> tablosundan <code>ad</code>, <code>sehir</code> ve <code>bolum</code> alanlarını seçin.<br>2. Bölümü 'Veri' ile başlayan veya adında harf duyarlılığı olmadan 'er' geçen öğrencileri bulun.",
      "initialCode": "-- GÖREV: Bölümü 'Veri%' kalıbına uyan veya adında büyük/küçük harfsiz 'er' geçen öğrencileri getirin.\n",
      "mustInclude": [
        "select",
        "where",
        "like",
        "ilike"
      ],
      "errorMsg": "Hem harf duyarlı hem de harf duyarsız kalıp eşleme operatörlerini doğru kullandığınızdan emin olun.",
      "quiz": {
        "question": "ad LIKE '_e%' kalıbı aşağıdaki isimlerden hangisini eşleştirir?",
        "options": [
          "Yalnızca sonu 'e' ile biten tüm kısa kelimeleri",
          "İlk harfi 'e' olan en az beş harfli tüm adları",
          "2. harfi küçük 'e' olan 'Deniz' veya 'Elif' dışındaki 'Kerem' gibi isimleri",
          "İçinde hiçbir yerde 'e' harfi bulunmayan kayıtları"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "ad | sehir | bolum\nAyşe | Ankara | Veri Bilimi\nDeniz | İstanbul | Veri Bilimi\nMert | Bursa | Yazılım"
    },
    {
      "id": 9,
      "lang": "SQL",
      "unit": 1,
      "title": "9. NULL Mantığı: IS NULL & COALESCE",
      "desc": "Bilinmeyen değerlerle güvenli karşılaştırma ve yedekleme.",
      "theory": "SQL'de <code>NULL</code>, sıfır veya boş tırnak (<code>''</code>) değildir; <strong>değeri bilinmiyor / henüz girilmemiş</strong> anlamındadır. Bu yüzden <code>puan = NULL</code> veya <code>puan != NULL</code> ifadeleri her zaman bilinmeyen döndürür ve hiçbir satırı eşlemez!<br><br>Boş hücreleri yakalamak için mutlaka <code>IS NULL</code> veya <code>IS NOT NULL</code> kullanmalısınız (örneğin 6 numaralı Mert'in puanı boştur).<br><br>Raporlarda <code>NULL</code> yerine okunaklı bir yedek değer göstermek istediğimizde <code>COALESCE(puan, 0)</code> fonksiyonunu kullanırız; ilk parametresi boşsa ikinci değeri döndürür.",
      "theoryCode": "SELECT ad, COALESCE(puan, 0) AS rapor_puani FROM ogrenciler WHERE puan IS NULL;",
      "task": "1. <code>ogrenciler</code> tablosunda puan bilgisi girilmemiş (boş) öğrenciyi süzün.<br>2. Boş alanı <code>0</code> yedek değeriyle değiştirip <code>rapor_puani</code> takma adıyla gösterin.",
      "initialCode": "-- GÖREV: Puanı boş olan kaydı bulun ve rapor_puani olarak 0 değerini üretin.\n",
      "mustInclude": [
        "select",
        "coalesce",
        "is null",
        "where"
      ],
      "errorMsg": "Tanımsız alan denetimi ve boşluğu yedek değerle kapatan fonksiyonun doğru uygulandığını kontrol edin.",
      "quiz": {
        "question": "SELECT ad FROM ogrenciler WHERE puan = NULL; sorgusu Mert'in puanı NULL olmasına rağmen neden 0 satır döndürür?",
        "options": [
          "NULL metin olduğu için mutlaka tek tırnak içinde 'NULL' yazılmalıdır",
          "SQL'de NULL bilinmeyen anlamındadır; eşitlik (=) karşılaştırması bilinmeyen üretir, IS NULL gerekir",
          "Mert tablonun son satırında yer aldığı için taramaya hiç dahil edilmez",
          "= NULL sadece sayısal değil metinsel sütunlarda çalışacak biçimde kısıtlıdır"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "ad | rapor_puani\nMert | 0"
    },
    {
      "id": 10,
      "lang": "SQL",
      "unit": 1,
      "isMiniProject": true,
      "title": "10. MİNİ PROJE: Öğrenci Başarı & Burs Filtre Raporu",
      "desc": "Ünite 1 birikimiyle burslular arasından ilk sıraları raporlama.",
      "theory": "İlk ünitede bir tablodan veri çekmeyi, sütunları seçip yeniden adlandırmayı, mantıksal koşullarla satırları daraltmayı, <code>NULL</code> değerlerden kaçınmayı ve sonuçları sıralayıp sayfa sınırları belirlemeyi öğrendik.<br><br>Bu mini projede akademik yönetim ekibi için temiz bir burslu başarı raporu hazırlayacaksınız. İstenen filtreleri eksiksiz uyguladığınızda, gereksiz kayıtları dışarıda bırakan ve yalnızca en başarılı adayları öne çıkaran tek bir karar sorgusu üreteceksiniz.<br><br><strong>Kontrol Listesi:</strong> Doğru sütun adları, boş olmayan veri güvenliği, azalan sıralama ve üst sınır adedi raporu belirler.",
      "theoryCode": "-- Birim 1 Projesi: Koşullu Öğrenci Raporu",
      "task": "1. <code>ogrenciler</code> tablosundan <code>ad</code>, <code>bolum</code> ve <code>puan</code> alanlarını çekin.<br>2. Yalnızca <code>burslu</code> durumu doğru olan ve puanı 93 ile üstü olan kayıtları süzün.<br>3. En yüksek puandan başlayarak sıralayıp en üstteki 2 adayı listeleyin.",
      "initialCode": "-- GÖREV: ogrenciler içinden burslu = true AND puan >= 93 olanları puana göre azalan sıralayıp ilk 2 adayı getirin.\n",
      "mustInclude": [
        "select",
        "where",
        "order by"
      ],
      "expectedOutput": "ad | bolum | puan\nDeniz | Veri Bilimi | 98\nBurak | Yazılım | 95",
      "errorMsg": "Burslu başarı raporunda sütun listeleme, satır daraltma veya sıralama adımlarından biri eksik görünüyor.",
      "quiz": {
        "question": "Bir SQL sorgusunda mantıksal yürütme sırası dikkate alındığında satırları daraltan filtreleme adımı hangisinden önce çalışır?",
        "options": [
          "Her zaman en son LIMIT aşamasından sonra çalışarak çıktıyı kırpar",
          "Sıralama bittikten sonra yalnızca son sütunu filtreler",
          "FROM tablosunu okumadan önce rastgele varsayım uygular",
          "Sütun projeksiyonu, sıralama ve sonuç sayısı sınırlama adımlarından önce satırları daraltır"
        ],
        "correctIndex": 3
      }
    },
    {
      "id": 11,
      "lang": "SQL",
      "unit": 2,
      "title": "11. Aritmetik & Hesaplanan Sütunlar",
      "desc": "Sütun değerleri üzerinde matematiksel hesaplamalar yapma.",
      "theory": "SQL yalnızca saklı veriyi göstermez; sorgu anında yeni değerler de hesaplayabilir. <code>urunler</code> tablosunda birim <code>fiyat</code> ile <code>stok</code> miktarını çarparak her ürünün toplam envanter değerini hesaplayabiliriz: <code>fiyat * stok AS toplam_deger</code>.<br><br><code>+</code>, <code>-</code>, <code>*</code>, <code>/</code> ve kalan (<code>%</code>) operatörlerini doğrudan kullanabilirsiniz. İfadelerden biri <code>NULL</code> ise aritmetik sonucun tamamı <code>NULL</code> çıkar; bu yüzden şüpheli sütunları <code>COALESCE</code> ile korumak iyi alışkanlıktır.<br><br><strong>Dikkat:</strong> Sıfıra bölme (<code>/ 0</code>) her veritabanında anında <code>division by zero</code> hatası fırlatır.",
      "theoryCode": "SELECT ad, fiyat * stok AS envanter_degeri FROM urunler WHERE kategori = 'Ofis';",
      "task": "1. <code>urunler</code> tablosundan yalnızca <code>'Ofis'</code> kategorisindeki ürünleri süzün.<br>2. Her satır için <code>ad</code> ve <code>fiyat * stok</code> çarpımını <code>envanter_degeri</code> adıyla gösterin.",
      "initialCode": "-- GÖREV: 'Ofis' ürünlerinin adını ve (fiyat * stok) değerini envanter_degeri adıyla listeleyin.\n",
      "mustInclude": [
        "select",
        "*",
        "as",
        "from",
        "where"
      ],
      "errorMsg": "İki sütunu çarpan hesaplanmış alan ve kategori filtresini doğru yazdığınızdan emin olun.",
      "quiz": {
        "question": "SELECT ad, puan + 5 AS yeni_puan FROM ogrenciler; sorgusunda puanı NULL olan Mert için yeni_puan ne çıkar?",
        "options": [
          "NULL ile herhangi bir sayısal işlem sonucu yine NULL üretir",
          "NULL otomatik 0 kabul edilip 5 sonucu yazdırılır",
          "Tüm sorgu hata verip diğer öğrencileri de iptal eder",
          "Boş metin '' ile 5 birleştirilip '5' metni döner"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "ad | envanter_degeri\nMasa | 36000\nKoltuk | 37500"
    },
    {
      "id": 12,
      "lang": "SQL",
      "unit": 2,
      "title": "12. Metin Fonksiyonları (UPPER, LOWER, LENGTH, CONCAT)",
      "desc": "Metinleri biçimlendirme, uzunluk ölçme ve birleştirme.",
      "theory": "Kullanıcı isimlerini standardize etmek veya özet kartlar üretmek için SQL'in hazır metin fonksiyonlarından yararlanırız. <code>UPPER(ad)</code> metni tamamen büyük harfe, <code>LOWER(ad)</code> küçük harfe çevirir; <code>TRIM()</code> ise baş-sondaki boşlukları temizler.<br><br><code>LENGTH(ad)</code> karakter sayısını döndürürken, <code>CONCAT(ad, ' - ', sehir)</code> veya PostgreSQL'de <code>||</code> işleci birden çok metni tek sütunda birleştirir.<br><br><strong>Fark:</strong> <code>CONCAT</code> içinde <code>NULL</code> varsa boş metin gibi yutarken, <code>||</code> birleştirmesinde taraflardan biri <code>NULL</code> olursa tüm sonuç <code>NULL</code> olur.",
      "theoryCode": "SELECT UPPER(ad) AS buyuk_ad, LENGTH(ad) AS harf_sayisi FROM musteriler ORDER BY id ASC LIMIT 3;",
      "task": "1. <code>musteriler</code> tablosundan <code>id</code> sırasına göre ilk 3 müşteriyi alın.<br>2. Adları büyük harfe çevirip <code>buyuk_ad</code>, karakter uzunluğunu da <code>harf_sayisi</code> adıyla yazdırın.",
      "initialCode": "-- GÖREV: İlk 3 müşterinin büyük harfli adını (buyuk_ad) ve harf sayısını (harf_sayisi) getirin.\n",
      "mustInclude": [
        "select",
        "upper",
        "length",
        "from"
      ],
      "errorMsg": "Büyük harfe dönüştüren ve metin karakter uzunluğunu ölçen fonksiyonları birlikte kullanın.",
      "quiz": {
        "question": "musteriler tablosunda Dila'nın email alanı NULL iken CONCAT(ad, ': ', email) ile (ad || ': ' || email) arasındaki fark nedir?",
        "options": [
          "Her ikisi de email NULL olduğu için her zaman hata fırlatır",
          "CONCAT NULL değerini atlar ve yalnızca || 'Dila: NULL' metnini üretir",
          "CONCAT 'Dila: ' üretirken || birleştirmesi NULL yayıldığı için tamamen NULL döndürür",
          "İkisi de sonuç olarak 0 tam sayısını döndürür"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "buyuk_ad | harf_sayisi\nAHMET | 5\nBUSE | 4\nCEM | 3"
    },
    {
      "id": 13,
      "lang": "SQL",
      "unit": 2,
      "title": "13. Sayısal Fonksiyonlar (ROUND, ABS) & CAST",
      "desc": "Yuvarlama, mutlak değer ve veri tipi dönüşümü.",
      "theory": "Ortalama veya zam hesaplarında çıkan uzun ondalıklı sayıları raporlarda sadeleştirmek için <code>ROUND(deger, 2)</code> kullanırız (virgülden sonra 2 basamak bırakır). Farkların büyüklüğünü işaretsiz ölçmek için <code>ABS(-15)</code> mutlak değer alır; <code>FLOOR</code> aşağı, <code>CEIL</code> yukarı yuvarlar.<br><br>Bir veriyi farklı bir türe dönüştürmek gerektiğinde standart <code>CAST(deger AS INT)</code> sözdizimini veya PostgreSQL'in kısa <code>deger::TEXT</code> operatörünü kullanabiliriz.<br><br><strong>Örnek:</strong> <code>ROUND(fiyat / 12.0, 2)</code> yıllık taksit tutarını iki kuruş hanesiyle temiz biçimde gösterir.",
      "theoryCode": "SELECT ad, ROUND(fiyat / 12.0, 2) AS aylik_taksit, CAST(stok AS TEXT) AS stok_metni FROM urunler WHERE id <= 2;",
      "task": "1. <code>urunler</code> tablosundan <code>id &lt;= 2</code> olan ürünleri seçin.<br>2. Ürün <code>ad</code> alanıyla birlikte 12 taksit tutarını 2 ondalığa yuvarlanmış <code>aylik_taksit</code> ve metne çevrilmiş <code>stok_metni</code> sütunlarını döndürün.",
      "initialCode": "-- GÖREV: İlk 2 ürünün adını, 2 haneye yuvarlanmış fiyat/12 değerini ve metne dönüştürülmüş stok bilgisini getirin.\n",
      "mustInclude": [
        "select",
        "round",
        "cast",
        "from"
      ],
      "errorMsg": "Ondalık yuvarlama ve açık veri tipi dönüşümü ifadelerini kontrol edin.",
      "quiz": {
        "question": "CAST('42' AS INT) + 8 ifadesi çalıştırıldığında sonuç ne olur?",
        "options": [
          "'428' şeklinde iki metni uç uca birleştirir",
          "Metin '42' tam sayıya çevrilip 8 ile toplanarak 50 sayısal değerini üretir",
          "Metin değer asla sayıya çevrilemeyeceği için derleme hatası verir",
          "Yalnızca 42 tam sayısını döndürür, toplama işlemini yok sayar"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "ad | aylik_taksit | stok_metni\nLaptop | 2083.33 | 12\nMouse | 50 | 50"
    },
    {
      "id": 14,
      "lang": "SQL",
      "unit": 2,
      "title": "14. CASE WHEN ile Koşullu Etiketleme",
      "desc": "Sorgu çıktısı içinde if-else mantığıyla dinamik sınıflandırma.",
      "theory": "Ham sayısal puanları veya fiyatları sorgu anında <em>'Yüksek'</em>, <em>'Orta'</em> gibi okunaklı etiketlere dönüştürmek için <code>CASE WHEN koşul THEN değer ... ELSE varsayılan END</code> bloğunu kullanırız.<br><br>Veritabanı her satır için dalları yukarıdan aşağıya dener ve <strong>ilk eşleşen dalda</strong> durur; hiçbiri tutmazsa <code>ELSE</code> değeri (yoksa <code>NULL</code>) döner.<br><br><strong>Dikkat:</strong> Her <code>CASE</code> bloğu mutlaka <code>END</code> ile kapatılmalıdır ve ardından sonuç başlığı için <code>AS kategori</code> eklemek raporu netleştirir.",
      "theoryCode": "SELECT ad, fiyat, CASE WHEN fiyat >= 10000 THEN 'Premium' WHEN fiyat >= 2000 THEN 'Orta' ELSE 'Ekonomik' END AS seviye FROM urunler ORDER BY fiyat DESC;",
      "task": "1. <code>urunler</code> tablosunu fiyata göre azalan sıralayın.<br>2. Fiyatı 10000 ve üstüyse <code>'Premium'</code>, 2000 ve üstüyse <code>'Orta'</code>, diğerlerine <code>'Ekonomik'</code> yazan <code>seviye</code> sütunu oluşturun.",
      "initialCode": "-- GÖREV: urunler tablosunu CASE WHEN ile Premium/Orta/Ekonomik şeklinde sınıflandırıp fiyata göre azalan dizin.\n",
      "mustInclude": [
        "select",
        "case",
        "when",
        "then",
        "else",
        "end"
      ],
      "errorMsg": "Sorgu içinde çok dallı koşullu etiketleme bloğu (başlangıç, dal, varsayılan ve kapanış) eksik.",
      "quiz": {
        "question": "Bir CASE bloğunda WHEN fiyat >= 2000 THEN 'Orta' dalı WHEN fiyat >= 10000 THEN 'Premium' dalından önce yazılırsa 25000 TL'lik ürün ne etiket alır?",
        "options": [
          "PostgreSQL her iki etiketi birleştirerek 'Orta-Premium' döndürür",
          "En büyük eşiği kendisi algılayıp otomatik olarak 'Premium' atar",
          "Çakışma olduğu için NULL değeri üretir",
          "İlk eşleşen dalda durulduğu için 'Orta' etiketini alır; özel aralıklar önce yazılmalıdır"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "ad | fiyat | seviye\nLaptop | 25000 | Premium\nKoltuk | 7500 | Orta\nMasa | 4500 | Orta\nKlavye | 1400 | Ekonomik\nMouse | 600 | Ekonomik"
    },
    {
      "id": 15,
      "lang": "SQL",
      "unit": 2,
      "title": "15. Toplama Fonksiyonları: COUNT & SUM",
      "desc": "Satır sayma, NULL farkı ve toplam hesaplama.",
      "theory": "Tek tek satırları görmek yerine tüm tablonun özetini çıkarmak için <strong>toplama (aggregate)</strong> fonksiyonları kullanırız. En temel iki tanesi <code>COUNT</code> ve <code>SUM</code>'dır.<br><br><strong>Kritik Fark:</strong> <code>COUNT(*)</code> içindeki değer <code>NULL</code> olsa bile her satırı sayar! Buna karşın <code>COUNT(puan)</code> yalnızca puan sütunu dolu olan satırları sayar, <code>NULL</code> değerleri otomatik atlar.<br><br><code>SUM(stok)</code> sayısal değerlerin toplamını alırken aynı şekilde <code>NULL</code> hücreleri görmezden gelir.",
      "theoryCode": "SELECT COUNT(*) AS toplam_satir, COUNT(puan) AS notu_olan, SUM(puan) AS puan_toplami FROM ogrenciler;",
      "task": "1. Tek bir tabloda net karşılaştırma görmek için <code>ogrenciler</code> tablosu üzerinde çalışın.<br>2. Tüm satır adedini <code>toplam_satir</code>, puanı dolu olanları <code>notu_olan</code> ve toplam puanı <code>puan_toplami</code> adıyla yazdırın.",
      "initialCode": "-- GÖREV: ogrenciler için COUNT(*), COUNT(puan) ve SUM(puan) hesaplayın.\n",
      "mustInclude": [
        "select",
        "count",
        "sum",
        "from",
        "ogrenciler"
      ],
      "errorMsg": "Tüm satırları ve dolu alanı sayan fonksiyon ile toplam alanını kontrol edin.",
      "quiz": {
        "question": "6 satırlı ogrenciler tablosunda Mert'in puanı NULL ise SELECT COUNT(*), COUNT(puan) FROM ogrenciler; sonucu ne olur?",
        "options": [
          "COUNT(*) değeri 6, COUNT(puan) değeri 5 döner çünkü COUNT(sütun) NULL'ı saymaz",
          "İkisi de tablodaki satır sayısına bakarak 6 ve 6 döndürür",
          "NULL gördüğü için COUNT(puan) hata fırlatıp sorguyu durdurur",
          "COUNT(*) boş satırı atlar 5 döner, COUNT(puan) 6 döner"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "toplam_satir | notu_olan | puan_toplami\n6 | 5 | 448"
    },
    {
      "id": 16,
      "lang": "SQL",
      "unit": 2,
      "title": "16. AVG, MIN, MAX & COUNT(DISTINCT)",
      "desc": "Ortalama, uç değerler ve benzersiz sayı hesaplama.",
      "theory": "Bir sayı sütununun ortalamasını almak için <code>AVG(sütun)</code>, en küçük ve en büyük değerlerini görmek için <code>MIN</code> ve <code>MAX</code> fonksiyonlarını kullanırız. Tüm toplama fonksiyonlarında olduğu gibi <code>AVG</code> da bölme işleminde yalnızca <code>NULL</code> olmayan kayıtları ortalamaya katar.<br><br>Bir sütunda kaç farklı değer geçtiğini saymak için ise fonksiyon içinde <code>COUNT(DISTINCT kategori)</code> yazarız. Örneğin 5 ürün yalnızca 2 farklı kategorideyse sonuç 2 döner.<br><br><strong>Not:</strong> <code>GROUP BY</code> olmadan bir <code>SELECT</code> içinde hem normal sütun hem toplama fonksiyonu karıştırılamaz.",
      "theoryCode": "SELECT ROUND(AVG(maas), 0) AS ort_maas, MIN(maas) AS en_dusuk, MAX(maas) AS en_yuksek, COUNT(DISTINCT departman_id) AS dept_sayisi FROM calisanlar;",
      "task": "1. <code>calisanlar</code> tablosu üzerinden tek satırlık maaş özeti çıkarın.<br>2. Yuvarlanmış ortalama maaşı (<code>ort_maas</code>), en düşük maaşı (<code>en_dusuk</code>), en yüksek maaşı (<code>en_yuksek</code>) ve kaç farklı departmana çalışan atandığını (<code>dept_sayisi</code>) getirin.",
      "initialCode": "-- GÖREV: calisanlar için AVG (ROUND ile tam sayıya), MIN, MAX maaş ve benzersiz departman_id sayısını yazdırın.\n",
      "mustInclude": [
        "select",
        "avg",
        "min",
        "max",
        "distinct"
      ],
      "errorMsg": "Ortalama, uç sınır değerleri ve benzersiz sayım fonksiyonlarının tamamını sorguda kullanın.",
      "quiz": {
        "question": "6 öğrenciden 1'inin puanı NULL iken AVG(puan) bölme paydasını nasıl belirler?",
        "options": [
          "NULL değeri 0 sayar ve toplamı tablodaki 6 satıra böler",
          "NULL değer görünce sonuç daima NULL döndürür",
          "NULL satırı dışlayarak toplam puanı yalnızca puanı dolu olan 5 öğrenciye böler",
          "Önce en yüksek ve en düşük puanı atıp kalanlara böler"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "ort_maas | en_dusuk | en_yuksek | dept_sayisi\n50500 | 38000 | 65000 | 3"
    },
    {
      "id": 17,
      "lang": "SQL",
      "unit": 2,
      "title": "17. GROUP BY ile Gruplu Özetler",
      "desc": "Ortak değerlere sahip satırları gruplayıp toplama alma.",
      "theory": "Tüm tablo için tek bir ortalama almak yerine her kategori veya her bölüm için ayrı özet görmek istediğimizde <code>GROUP BY</code> kullanırız. Veritabanı önce aynı değere sahip satırları ayrı sepetlere ayırır, sonra <code>COUNT</code>, <code>SUM</code>, <code>AVG</code> gibi hesapları her sepet için ayrı çalıştırır.<br><br><strong>Altın Kural:</strong> <code>SELECT</code> listesinde toplama fonksiyonu dışında yazdığınız her ham sütun mutlaka <code>GROUP BY</code> içinde yer almalıdır. Örneğin kategorilere göre ürün adedini görmek için <code>GROUP BY kategori</code> yazarız.",
      "theoryCode": "SELECT kategori, COUNT(*) AS urun_sayisi, SUM(stok) AS toplam_stok FROM urunler GROUP BY kategori ORDER BY kategori ASC;",
      "task": "1. <code>urunler</code> tablosunu <code>kategori</code> bazında gruplayın.<br>2. Her kategorinin adını, ürün sayısını (<code>urun_sayisi</code>) ve toplam stoğunu (<code>toplam_stok</code>) kategori adına göre artan sırada döndürün.",
      "initialCode": "-- GÖREV: urunler tablosunu kategoriye göre gruplayıp urun_sayisi ve toplam_stok çıkarın.\n",
      "mustInclude": [
        "select",
        "count",
        "sum",
        "group by"
      ],
      "errorMsg": "Satırları kategori bazında kümeleyen gruplama ifadesi veya özet fonksiyonları eksik.",
      "quiz": {
        "question": "GROUP BY kullanan bir SELECT sorgusunda toplama fonksiyonu dışındaki ham sütunlar için kural nedir?",
        "options": [
          "Hiçbir ham sütun GROUP BY'a yazılamaz, sadece ORDER BY'a yazılır",
          "Toplama uygulanmayan tüm seçili sütunların GROUP BY listesinde de bulunması gerekir",
          "Yalnızca sayısal sütunlar GROUP BY içinde geçebilir",
          "SELECT kısmında sadece COUNT(*) yazılması zorunludur"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "kategori | urun_sayisi | toplam_stok\nElektronik | 3 | 92\nOfis | 2 | 13"
    },
    {
      "id": 18,
      "lang": "SQL",
      "unit": 2,
      "title": "18. HAVING vs WHERE (Grup Filtreleme)",
      "desc": "Gruplanmış özet sonuçlar üzerinden koşul süzme.",
      "theory": "Yeni başlayanların en sık karıştırdığı nokta <code>WHERE</code> ve <code>HAVING</code> farkıdır: <code>WHERE</code>, gruplamadan <strong>önce</strong> tek tek satırları süzer ve içinde <code>COUNT</code> veya <code>SUM</code> kullanılamaz! <code>HAVING</code> ise gruplama bittikten <strong>sonra</strong> oluşan sepet özetlerini (örneğin <code>HAVING COUNT(*) &gt;= 2</code>) süzer.<br><br>Her ikisi aynı sorguda bulunabilir: Önce <code>WHERE</code> satırları eler, ardından <code>GROUP BY</code> gruplar, sonra <code>HAVING</code> koşulu tutmayan grupları eler.<br><br><strong>Özet:</strong> Satır koşulu <code>WHERE</code>'de, grup özet koşulu <code>HAVING</code>'de yazılır.",
      "theoryCode": "SELECT bolum, COUNT(*) AS kisi, ROUND(AVG(puan), 1) AS ort_puan FROM ogrenciler WHERE puan IS NOT NULL GROUP BY bolum HAVING COUNT(*) >= 2 ORDER BY ort_puan DESC;",
      "task": "1. <code>ogrenciler</code> tablosunda puanı boş olmayanları <code>bolum</code> bazında gruplayın.<br>2. Yalnızca en az 2 öğrencisi kalan bölümleri (<code>kisi</code>, <code>ort_puan</code>) ortalama puana göre azalan sıralayın.",
      "initialCode": "-- GÖREV: Puanı dolu öğrencileri bölüme göre gruplayıp en az 2 kayıt içeren bölümleri ort_puan DESC sıralayın.\n",
      "mustInclude": [
        "select",
        "where",
        "group by",
        "having"
      ],
      "errorMsg": "Gruplama öncesi satır süzme ve gruplama sonrası grup koşulu süzme ifadelerini birlikte uygulayın.",
      "quiz": {
        "question": "SELECT bolum, COUNT(*) FROM ogrenciler WHERE COUNT(*) > 1 GROUP BY bolum; sorgusu neden hata verir?",
        "options": [
          "GROUP BY hiçbir zaman WHERE ile aynı sorguda kullanılamaz",
          "COUNT(*) yalnızca bir sayısal sütun adıyla çağrılabilir",
          "bolum sütunu tekil olmadığı için tablodan silinmelidir",
          "WHERE gruplamadan önce tekil satırları süzer; COUNT(*) gibi özet koşulu HAVING'de yazılmalıdır"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "bolum | kisi | ort_puan\nVeri Bilimi | 2 | 95\nYazılım | 2 | 86.5"
    },
    {
      "id": 19,
      "lang": "SQL",
      "unit": 2,
      "title": "19. Çoklu GROUP BY & Gelişmiş Özetleme",
      "desc": "Birden fazla kırılımda istatistik üretme.",
      "theory": "Analitik raporlarda tek bir sütun yerine birden çok kırılımla gruplama gerekir. Örneğin <code>siparisler</code> tablosunda hem sipariş <code>durum</code>una hem de <code>musteri_id</code> alanına göre gruplayarak hangi müşterinin kaç tamamlanmış ve kaç iptal edilmiş siparişi olduğunu çıkarabiliriz.<br><br><code>GROUP BY musteri_id, durum</code> iki sütunun oluşturduğu her benzersiz çifti ayrı bir sepet yapar. Çıktıyı anlamlı sıralamak için <code>ORDER BY</code> en sona eklenir.",
      "theoryCode": "SELECT musteri_id, durum, COUNT(*) AS adet, SUM(tutar) AS toplam_tutar FROM siparisler GROUP BY musteri_id, durum ORDER BY musteri_id ASC, durum ASC;",
      "task": "1. <code>siparisler</code> tablosunu hem <code>musteri_id</code> hem <code>durum</code> bazında gruplayın.<br>2. Sipariş adedi (<code>adet</code>) ve toplam tutarı (<code>toplam_tutar</code>) her iki alana göre artan sıralayın.",
      "initialCode": "-- GÖREV: siparisler tablosunu musteri_id ve durum bazında çoklu gruplayıp adet ve toplam_tutar çıkarın.\n",
      "mustInclude": [
        "select",
        "group by",
        "count",
        "sum",
        "order by"
      ],
      "errorMsg": "İki sütunlu gruplama, adet/toplam hesaplamaları ve sıralama yapısını kontrol edin.",
      "quiz": {
        "question": "siparisler tablosunda 1 numaralı Ahmet'in 2 'Tamamlandı' ve 1 'İptal' siparişi varsa GROUP BY musteri_id, durum Ahmet için kaç grup satırı üretir?",
        "options": [
          "Ahmet aynı kişi olduğu için yalnızca 1 satır üretir",
          "Toplam 3 sipariş olduğu için 3 ayrı satır üretir",
          "2 ayrı satır üretir: biri (1, 'Tamamlandı'), diğeri (1, 'İptal')",
          "Çoklu sütun gruplaması çalışmayacağı için hata verir"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "musteri_id | durum | adet | toplam_tutar\n1 | İptal | 1 | 7500\n1 | Tamamlandı | 2 | 26200\n2 | Tamamlandı | 1 | 4500\n3 | Hazırlanıyor | 1 | 2800"
    },
    {
      "id": 20,
      "lang": "SQL",
      "unit": 2,
      "isMiniProject": true,
      "title": "20. MİNİ PROJE: E-Ticaret Kategori Ciro & Stok Analizi",
      "desc": "Ünite 2 birikimiyle stok değeri ve ciro eşikli kategori analizi.",
      "theory": "İkinci ünitede SQL'i basit bir tablo okuyucusundan gerçek bir iş zekâsı aracına dönüştürdük: sütunları çarpıp topladık, verileri grupladık ve zayıf grupları özet filtreleriyle eledik.<br><br>Şimdi depo müdürü için <code>urunler</code> tablosundan kategori bazında aktif envanter değeri raporu üreteceksiniz. Çift koşullu gruplu özet yazarken önce satırların ham halinin mi yoksa grup toplamının mı eleneceğine dikkat etmelisiniz.<br><br><strong>Hedef:</strong> Her kategori için kalem adedi ve toplam potansiyel stok gelirini çıkarıp yüksek değerli kategorileri sıralayın.",
      "theoryCode": "-- Birim 2 Projesi: Kategori Envanter Analizi",
      "task": "1. <code>urunler</code> tablosunda her <code>kategori</code> için ürün adedini (<code>cesit</code>) ve her ürünün birim fiyatı ile stok adedi çarpımlarının toplamını (<code>potansiyel_ciro</code>) hesaplayın.<br>2. Yalnızca toplam envanter değeri 50000 üzerindeki kategorileri bırakıp tutara göre azalan sıralayın.",
      "initialCode": "-- GÖREV: urunler'i kategoriye göre gruplayıp cesit ve SUM(fiyat * stok) AS potansiyel_ciro (> 50000) çıkarın.\n",
      "mustInclude": [
        "select",
        "group by",
        "having",
        "count",
        "sum"
      ],
      "expectedOutput": "kategori | cesit | potansiyel_ciro\nElektronik | 3 | 372000\nOfis | 2 | 73500",
      "errorMsg": "Kategori özetinde kümeleme, grup eşiği süzme veya toplama fonksiyonlarından biri eksik.",
      "quiz": {
        "question": "Aynı sorguda WHERE, GROUP BY, HAVING ve ORDER BY bulunduğunda hangi değerlendirme sırası geçerlidir?",
        "options": [
          "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY",
          "SELECT -> ORDER BY -> WHERE -> GROUP BY -> HAVING",
          "ORDER BY -> HAVING -> WHERE -> FROM -> GROUP BY",
          "GROUP BY -> FROM -> SELECT -> HAVING -> WHERE"
        ],
        "correctIndex": 0
      }
    },
    {
      "id": 21,
      "lang": "SQL",
      "unit": 3,
      "title": "21. CREATE TABLE & Veri Tipleri",
      "desc": "Sıfırdan veritabanı tablosu tasarlama.",
      "theory": "Şimdiye kadar hazır tablolardan okuma yaptık; gerçek bir yazılımda veritabanı şemasını (<strong>DDL</strong>) kendimiz kurarız. <code>CREATE TABLE</code> ile tablo adını ve parantez içinde her sütunun adını ve <strong>veri tipini</strong> bildiririz.<br><br>PostgreSQL'de en yaygın tipler: tam sayılar için <code>INT</code> (veya otomatik artan kimlik için <code>SERIAL</code>), uzunluğu sınırsız metin için <code>TEXT</code> / sınırlı metin için <code>VARCHAR(100)</code>, doğru/yanlış için <code>BOOLEAN</code>, kesin ondalıklı paralar için <code>NUMERIC(10,2)</code>.<br><br><strong>Güvenlik:</strong> Aynı tablo varsa hata almamak için <code>CREATE TABLE IF NOT EXISTS</code> eklemek kurulum betiklerini güvenli yapar.",
      "theoryCode": "CREATE TABLE kurslar (\n    id SERIAL PRIMARY KEY,\n    baslik TEXT NOT NULL,\n    saat INT DEFAULT 10,\n    aktif BOOLEAN DEFAULT TRUE\n);\nINSERT INTO kurslar (baslik, saat) VALUES ('PostgreSQL 16', 25);\nSELECT id, baslik, saat, aktif FROM kurslar;",
      "task": "1. <code>kurslar</code> adlı bir tablo oluşturun: otomatik artan kimlik <code>id</code>, zorunlu metin <code>baslik</code>, tam sayı <code>saat</code> ve mantıksal <code>aktif</code> sütunları olsun.<br>2. İçine <code>('PostgreSQL 16', 25)</code> kaydını ekleyip tabloyu sorgulayarak çıktıyı doğrulayın.",
      "initialCode": "-- GÖREV: kurslar tablosunu CREATE TABLE ile kurup ('PostgreSQL 16', 25) ekleyin ve SELECT ile okuyun.\n",
      "mustInclude": [
        "create table",
        "insert into",
        "select",
        "kurslar"
      ],
      "errorMsg": "Yeni tablo şeması tanımlama, kayıt ekleme ve doğrulama sorgusu adımlarını kontrol edin.",
      "quiz": {
        "question": "PostgreSQL'de SERIAL veri tipi ne sağlar?",
        "options": [
          "Yalnızca kredi kartı veya seri numarası metinlerini tutar",
          "Tablodaki eski verileri her akşam otomatik olarak siler",
          "Satırların alfabetik sıraya göre dizilmesini zorunlu kılar",
          "Her yeni satır eklendiğinde otomatik olarak 1, 2, 3 şeklinde artan benzersiz tam sayı üretir"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "id | baslik | saat | aktif\n1 | PostgreSQL 16 | 25 | true"
    },
    {
      "id": 22,
      "lang": "SQL",
      "unit": 3,
      "title": "22. Kısıtlar: PRIMARY KEY, NOT NULL, UNIQUE & DEFAULT",
      "desc": "Bozuk ve tekrarlı veri girişini veritabanı seviyesinde engelleme.",
      "theory": "Uygulama katmanı hata yapsa bile veritabanı veri kalitesini <strong>kısıtlarla (constraints)</strong> korur: <code>PRIMARY KEY</code> her satırın benzersiz ve asla boş olamayan birincil kimliğidir. <code>NOT NULL</code> kritik alanların boş bırakılmasını yasaklar.<br><br><code>UNIQUE</code> ise e-posta veya TC kimlik gibi değerlerin tabloda ikinci kez girilmesini engeller; <code>DEFAULT değer</code> kullanıcı alan göndermediğinde otomatik dolacak başlangıç değerini tanımlar.<br><br><strong>Güç:</strong> Kısıtlar ihlal edildiğinde veritabanı <code>constraint violation</code> hatası fırlatarak kirli verinin diske yazılmasını kesinlikle durdurur.",
      "theoryCode": "CREATE TABLE uyeler (\n    id INT PRIMARY KEY,\n    email TEXT NOT NULL UNIQUE,\n    rol TEXT DEFAULT 'Uye'\n);\nINSERT INTO uyeler (id, email) VALUES (1, 'ali@cod.dev');\nSELECT id, email, rol FROM uyeler;",
      "task": "1. <code>id</code> (birincil anahtar), <code>email</code> (boş geçilemez ve benzersiz) ve <code>rol</code> (varsayılanı <code>'Uye'</code>) sütunlarıyla <code>uyeler</code> tablosunu oluşturun.<br>2. <code>(1, 'ali@cod.dev')</code> kaydını ekleyip tüm sütunları sorgulayın.",
      "initialCode": "-- GÖREV: uyeler tablosunda PRIMARY KEY, NOT NULL, UNIQUE, DEFAULT kısıtlarını kurup kayıt ekleyip okuyun.\n",
      "mustInclude": [
        "create table",
        "primary key",
        "not null",
        "unique",
        "default"
      ],
      "errorMsg": "Birincil anahtar, boş geçilemezlik, benzersizlik ve varsayılan değer kısıtlarının tamamını ekleyin.",
      "quiz": {
        "question": "Bir tabloda NOT NULL ve UNIQUE kısıtlarına sahip sütuna ikinci kez aynı değerle INSERT denenirse ne olur?",
        "options": [
          "Eski satırın üstüne sessizce yeni satırı yazar",
          "Veritabanı unique constraint violation hatası vererek eklemeyi reddeder",
          "İkinci satırın değerini otomatik NULL yapar",
          "Yalnızca uyarı mesajı gösterip aynı kaydı ikinci kez ekler"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "id | email | rol\n1 | ali@cod.dev | Uye"
    },
    {
      "id": 23,
      "lang": "SQL",
      "unit": 3,
      "title": "23. CHECK & FOREIGN KEY İlişki Bütünlüğü",
      "desc": "Sayısal sınır kuralları ve tablolar arası dış anahtar bağlantısı.",
      "theory": "Bir ürünün fiyatının eksi veya notun 100'den büyük yazılmasını önlemek için <code>CHECK (fiyat &gt; 0)</code> kuralı koyarız. Daha da önemlisi, bir siparişin sistemde hiç var olmayan bir müşteriye bağlanmasını engellemektir!<br><br>Bunu sağlayan <strong>dış anahtar (<code>FOREIGN KEY</code>)</strong> kısıtıdır: <code>musteri_id INT REFERENCES musteriler(id)</code>. Veritabanı ekleme ve güncelleme anında ilgili değerin gerçekten üst tabloda var olduğunu denetler.<br><br><strong>Koruma:</strong> Olmayan bir kimliğe bağlanan yetim (orphan) kayıtlar ilişkisel modelde bu sayede imkânsız hale gelir.",
      "theoryCode": "CREATE TABLE biletler (\n    id INT PRIMARY KEY,\n    ogrenci_id INT NOT NULL REFERENCES ogrenciler(id),\n    ucret INT CHECK (ucret >= 0)\n);\nINSERT INTO biletler VALUES (1, 1, 150);\nSELECT id, ogrenci_id, ucret FROM biletler;",
      "task": "1. <code>ogrenciler(id)</code> sütununa referans veren <code>ogrenci_id</code> ve <code>ucret &gt;= 0</code> kontrolüne sahip <code>biletler</code> tablosunu kurun.<br>2. Geçerli <code>(1, 1, 150)</code> kaydını ekleyip tablodan listeleyin.",
      "initialCode": "-- GÖREV: REFERENCES ve CHECK kısıtlı biletler tablosunu oluşturup (1, 1, 150) ekleyerek sorgulayın.\n",
      "mustInclude": [
        "create table",
        "references",
        "check",
        "insert into",
        "select"
      ],
      "errorMsg": "Üst tabloya dış anahtar bağlantısı ve sayısal doğrulama kısıtı tanımlandığından emin olun.",
      "quiz": {
        "question": "musteri_id INT REFERENCES musteriler(id) kısıtı bulunan siparisler tablosuna musteri_id = 999 olan satır eklenmek istenirse (999 müşteri yoksa) ne olur?",
        "options": [
          "Veritabanı 999 numaralı boş müşteriyi otomatik oluşturur",
          "musteri_id alanını kendiliğinden 1 olarak değiştirip ekler",
          "Foreign key constraint violation hatası fırlatılır ve satır eklenmez",
          "Yabancı anahtar yalnızca SELECT sırasında kontrol edilir, INSERT serbesttir"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "id | ogrenci_id | ucret\n1 | 1 | 150"
    },
    {
      "id": 24,
      "lang": "SQL",
      "unit": 3,
      "title": "24. INSERT INTO ile Tekli & Çoklu Kayıt Ekleme",
      "desc": "Mevcut tablolara toplu veri satırları ekleme.",
      "theory": "Tabloya yeni satır eklemek için <code>INSERT INTO tablo (sütun1, sütun2) VALUES (değer1, değer2);</code> yazarız. Sütun adlarını açıkça belirtmek, ileride tabloya yeni sütun eklendiğinde eski sorguların bozulmasını önler.<br><br>Tek bir sorguda birden çok satır eklemek için <code>VALUES</code> gruplarını virgülle ayırarak peş peşe yazmak çok daha hızlıdır.<br><br><strong>Not:</strong> Verilen değerlerin sayısı, sırası ve veri tipleri hedef sütun listesiyle birebir uyuşmalıdır.",
      "theoryCode": "INSERT INTO departmanlar (id, ad, konum, butce) VALUES\n    (5, 'Güvenlik', 'Ankara', 280000),\n    (6, 'ArGe', 'İstanbul', 600000);\nSELECT id, ad, konum FROM departmanlar WHERE id >= 5 ORDER BY id ASC;",
      "task": "1. <code>departmanlar</code> tablosuna tek bir komutla <code>(5, 'Güvenlik', 'Ankara', 280000)</code> ve <code>(6, 'ArGe', 'İstanbul', 600000)</code> kayıtlarını ekleyin.<br>2. Yeni eklenen <code>id &gt;= 5</code> kayıtlarını sorgulayarak doğrulayın.",
      "initialCode": "-- GÖREV: departmanlar tablosuna 5 ve 6 ID'li iki yeni satır ekleyip id >= 5 olanları listeleyin.\n",
      "mustInclude": [
        "insert into",
        "values",
        "select",
        "where"
      ],
      "errorMsg": "Çoklu satır ekleme sözdizimini ve eklenen kayıtları doğrulayan sorguyu kontrol edin.",
      "quiz": {
        "question": "INSERT INTO calisanlar (id, ad) VALUES (10, 'Ece', 40000); sorgusu neden hata verir?",
        "options": [
          "Belirtilen 2 sütuna karşılık 3 değer verildiği için sütun-değer sayısı uyuşmaz",
          "Metin değerinden sonra kesinlikle sayı yazılamaz",
          "INSERT sorgularında ID en az 100 olmalıdır",
          "Tek seferde en fazla bir tek sütun eklenebilir"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "id | ad | konum\n5 | Güvenlik | Ankara\n6 | ArGe | İstanbul"
    },
    {
      "id": 25,
      "lang": "SQL",
      "unit": 3,
      "title": "25. UPDATE ile Güvenli Kayıt Güncelleme",
      "desc": "Mevcut verileri koşullu değiştirme.",
      "theory": "Var olan kayıtları güncellemek için <code>UPDATE tablo SET sütun = yeni_deger WHERE koşul;</code> yazarız. Birden fazla sütunu aynı anda değiştirmek için aralarına virgül koyarız (<code>SET stok = stok + 5, fiyat = 1500</code>).<br><br><strong>En Büyük SQL Faciası:</strong> <code>UPDATE</code> yazarken <code>WHERE</code> koşulunu unutursanız tablodaki <strong>TÜM satırların</strong> maaşını veya şifresini bir anda aynı değerle ezersiniz! Bu yüzden gerçek sistemlerde önce aynı <code>WHERE</code> ile bir <code>SELECT</code> çalıştırıp doğru satırların seçildiğinden emin olunur.",
      "theoryCode": "UPDATE urunler SET fiyat = 1500, stok = stok + 5 WHERE id = 3;\nSELECT id, ad, fiyat, stok FROM urunler WHERE id = 3;",
      "task": "1. <code>urunler</code> tablosunda <code>id = 3</code> (Klavye) olan kaydın fiyatını <code>1500</code> yapın ve stoğunu 5 artırın.<br>2. Güncel kaydı sorgulayarak sonucu kontrol edin.",
      "initialCode": "-- GÖREV: id = 3 ürününün fiyatını 1500 yapıp stoğunu 5 artırın, ardından güncel satırı seçin.\n",
      "mustInclude": [
        "update",
        "set",
        "where",
        "select"
      ],
      "errorMsg": "Hedef satırı kısıtlayarak alan güncelleme ve güncel sonucu doğrulama adımını tamamlayın.",
      "quiz": {
        "question": "UPDATE calisanlar SET maas = 50000; komutunda WHERE yazılmazsa ne gerçekleşir?",
        "options": [
          "Veritabanı koruması gereği yalnızca ilk satır güncellenir",
          "WHERE zorunlu olduğu için sözdizimi hatası verip durur",
          "Hiçbir satırı etkilemeden sessizce 0 güncelleme döner",
          "Tablodaki tüm çalışanların maaşı istisnasız 50000 olarak değişir"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "id | ad | fiyat | stok\n3 | Klavye | 1500 | 35"
    },
    {
      "id": 26,
      "lang": "SQL",
      "unit": 3,
      "title": "26. DELETE FROM & TRUNCATE Farkı",
      "desc": "Satır silme ve tabloyu tamamen boşaltma.",
      "theory": "İstenmeyen kayıtları silmek için <code>DELETE FROM tablo WHERE koşul;</code> kullanılır. Tıpkı <code>UPDATE</code> gibi burada da <code>WHERE</code> unutulursa tüm tablo boşaltılır.<br><br>Eğer tablodaki tüm satırları silmek istiyorsak <code>DELETE FROM tablo;</code> yerine <code>TRUNCATE TABLE tablo;</code> çok daha hızlıdır; satırları tek tek günlüğe yazmak yerine veri sayfalarını bir anda sıfırlar.<br><br><strong>Fark:</strong> <code>DELETE</code> belirli satırları silebilir ve günlük tutar; <code>TRUNCATE</code> ise tüm tabloyu koşulsuz siler ve çok daha hızlıdır.",
      "theoryCode": "DELETE FROM siparisler WHERE durum = 'İptal';\nSELECT id, durum, tutar FROM siparisler ORDER BY id ASC;",
      "task": "1. <code>siparisler</code> tablosundan durumu <code>'İptal'</code> olan siparişi silin.<br>2. Kalan siparişlerin <code>id</code>, <code>durum</code> ve <code>tutar</code> alanlarını kimliğe göre artan sıralayın.",
      "initialCode": "-- GÖREV: Durumu 'İptal' olan kaydı silip kalan siparişleri id ASC sıralayın.\n",
      "mustInclude": [
        "delete from",
        "where",
        "select",
        "order by"
      ],
      "errorMsg": "Koşullu satır silme komutu ve kalan kayıtları doğrulama sorgusu eksik.",
      "quiz": {
        "question": "DELETE FROM logs; ile TRUNCATE TABLE logs; arasındaki temel fark nedir?",
        "options": [
          "TRUNCATE tablonun şemasını ve sütun tanımlarını da tamamen yok eder",
          "DELETE satırları tek tek silip WHERE ile filtrelenebilir; TRUNCATE ise tüm tabloyu çok hızlı şekilde topluca boşaltır",
          "DELETE tablonun içindeki sayısal sütunları sıfıra eşitler, satırı bırakır",
          "Aralarında çalışma biçimi bakımından hiçbir fark yoktur"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "id | durum | tutar\n101 | Tamamlandı | 25000\n102 | Tamamlandı | 1200\n103 | Tamamlandı | 4500\n104 | Hazırlanıyor | 2800"
    },
    {
      "id": 27,
      "lang": "SQL",
      "unit": 3,
      "title": "27. ALTER TABLE ile Şema Değiştirme",
      "desc": "Var olan tabloya sütun ekleme veya sütun adını güncelleme.",
      "theory": "Yazılım geliştikçe mevcut tablolara yeni sütunlar eklemeniz gerekir; bunun için tüm tabloyu silip yeniden oluşturmak yerine <code>ALTER TABLE</code> kullanırız.<br><br><code>ALTER TABLE musteriler ADD COLUMN puan INT DEFAULT 0;</code> komutu tablodaki mevcut verilere dokunmadan tüm satırlara yeni bir <code>puan</code> sütunu ekler. Gerektiğinde <code>RENAME COLUMN eski TO yeni</code> ile ad değiştirebilir veya <code>DROP COLUMN sütun</code> ile kullanılmayan alanı kaldırabilirsiniz.",
      "theoryCode": "ALTER TABLE musteriler ADD COLUMN sadakat INT DEFAULT 100;\nSELECT id, ad, sadakat FROM musteriler WHERE id <= 2 ORDER BY id ASC;",
      "task": "1. Mevcut <code>musteriler</code> tablosuna varsayılanı <code>100</code> olan <code>sadakat</code> tam sayı sütununu ekleyin.<br>2. İlk iki müşterinin <code>id</code>, <code>ad</code> ve <code>sadakat</code> bilgilerini sıralı getirin.",
      "initialCode": "-- GÖREV: musteriler tablosuna DEFAULT 100 ile sadakat INT sütunu ekleyip ilk 2 kaydı seçin.\n",
      "mustInclude": [
        "alter table",
        "add",
        "select",
        "musteriler"
      ],
      "errorMsg": "Var olan tablo şemasını genişleten alan ekleme komutu ve doğrulama sorgusu eksik.",
      "quiz": {
        "question": "Veri dolu bir tabloya ALTER TABLE ile DEFAULT 100 kısıtlı yeni bir sütun eklendiğinde mevcut satırlar ne olur?",
        "options": [
          "Mevcut tüm eski satırların yeni sütunu otomatik olarak 100 değerini alır",
          "Eski satırların tamamı yeni sütuna uymadığı için silinir",
          "Eski satırlara değer atanamaz ve komut hata verir",
          "Yalnızca yeni eklenecek tablo görünümünde yer alır, mevcut satırda sütun açılmaz"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "id | ad | sadakat\n1 | Ahmet | 100\n2 | Buse | 100"
    },
    {
      "id": 28,
      "lang": "SQL",
      "unit": 3,
      "title": "28. DROP TABLE IF EXISTS ile Şema Temizliği",
      "desc": "Geçici tabloları ve şema artıklarını güvenli biçimde kaldırma.",
      "theory": "Artık ihtiyaç duyulmayan geçici veya yedek tabloları hem verisiyle hem tüm sütun ve kısıt yapısıyla veritabanından tamamen kaldırmak için <code>DROP TABLE tablo_adi;</code> kullanılır.<br><br><strong>Kritik Fark:</strong> <code>TRUNCATE</code> yalnızca satırları boşaltırken tabloyu şemada ayakta bırakır; buna karşın <code>DROP TABLE</code> tablonun kendisini ve bağlı indekslerini diskten kalıcı olarak yok eder! Tablo zaten yoksa hata alıp kurulum betiğinin kesilmemesi için her zaman <code>DROP TABLE IF EXISTS tablo_adi;</code> kalıbı güvenli standart olarak tercih edilir.",
      "theoryCode": "CREATE TABLE gecici_test (id INT PRIMARY KEY);\nINSERT INTO gecici_test VALUES (1);\nDROP TABLE IF EXISTS gecici_test;\nSELECT id, ad FROM departmanlar WHERE id = 1;",
      "task": "1. Tek sütunlu <code>gecici_test</code> tablosunu oluşturun ve bir test kaydı ekleyin.<br>2. Varlık kontrolüyle <code>gecici_test</code> tablosunu tamamen kaldırıp <code>departmanlar</code> içinden <code>id = 1</code> satırını okuyun.",
      "initialCode": "-- GÖREV: gecici_test oluşturup kaldırın, ardından departmanlar (id=1) seçin.\n",
      "mustInclude": [
        "create table",
        "drop table",
        "select"
      ],
      "errorMsg": "Tablo oluşturma, şemadan güvenli kaldırma ve kontrol sorgusu adımlarını tamamlayın.",
      "quiz": {
        "question": "DROP TABLE tablo; ile TRUNCATE TABLE tablo; arasındaki fark nedir?",
        "options": [
          "DROP TABLE verileri geri dönüşüm kutusunda bir hafta saklar",
          "TRUNCATE tabloyu tamamen yok eder, DROP TABLE yalnızca veriyi siler",
          "DROP TABLE tablonun sütun yapısını ve kendisini tamamen siler; TRUNCATE ise boş tabloyu ayakta bırakır",
          "DROP TABLE sadece sütunların yarısını siler"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "id | ad\n1 | Yazılım"
    },
    {
      "id": 29,
      "lang": "SQL",
      "unit": 3,
      "title": "29. RETURNING ile Anında İşlem Çıktısı",
      "desc": "INSERT/UPDATE/DELETE sırasında etkilenen satırı geri alma.",
      "theory": "Normalde yeni eklenen bir kaydın otomatik üretilen <code>id</code> numarasını veya güncellenen yeni fiyatı öğrenmek için ikinci bir <code>SELECT</code> atmak gerekir. PostgreSQL'in en sevilen özelliklerinden <code>RETURNING</code> bunu tek adımda çözer!<br><br>Komutun sonuna <code>RETURNING id, fiyat</code> (veya tüm alanlar için <code>RETURNING *</code>) eklediğinizde, değişiklik gerçekleştiği anda yeni satır değerleri doğrudan tablo olarak geri döner.<br><br><strong>Avantaj:</strong> Tek ağ turunda hem yazma hem okuma yapılarak yarış koşulları önlenir.",
      "theoryCode": "UPDATE urunler SET fiyat = fiyat + 400 WHERE id = 2 RETURNING id, ad, fiyat;",
      "task": "1. <code>urunler</code> tablosunda <code>id = 2</code> (Mouse) ürününün fiyatını 400 artırın.<br>2. Ayrı bir sorgu yazmadan işlem sonunda <code>id</code>, <code>ad</code> ve güncel <code>fiyat</code> alanlarını döndürün.",
      "initialCode": "-- GÖREV: id = 2 ürününün fiyatını 400 artırıp RETURNING ile id, ad, fiyat döndürün.\n",
      "mustInclude": [
        "update",
        "set",
        "where",
        "returning"
      ],
      "errorMsg": "Güncelleme komutunun sonunda değişen değerleri doğrudan geri döndüren yapıyı ekleyin.",
      "quiz": {
        "question": "PostgreSQL'de INSERT INTO uyeler (ad) VALUES ('Can') RETURNING id; sorgusu neden tercih edilir?",
        "options": [
          "Eklenen kaydı hemen geri silerek belleği korur",
          "Tablodaki tüm diğer kullanıcıların listesini döndürür",
          "Veriyi disk yerine yalnızca tarayıcı önbelleğine yazar",
          "Eklenen kaydın otomatik oluşan kimliğini ikinci bir SELECT sorgusu atmadan anında geri alır"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "id | ad | fiyat\n2 | Mouse | 1000"
    },
    {
      "id": 30,
      "lang": "SQL",
      "unit": 3,
      "isMiniProject": true,
      "title": "30. MİNİ PROJE: Kütüphane Şeması & CRUD Döngüsü",
      "desc": "Ünite 3 birikimiyle kısıtlı tablo kurma, ekleme, güncelleme ve raporlama.",
      "theory": "Üçüncü ünitede ilişkisel veri modelinin kalbini kurduk: veri tipleriyle yeni tablolar açtık, kurallarla kirli veriyi reddettik, kayıt ekleyip güncelledik.<br><br>Bu projede baştan sona sıfırdan bir <code>kitaplar</code> tablosu tasarlayacak, içine iki kitap kaydedecek, stok güncellemeleri uygulayacak ve son durumu sorgulayacaksınız.<br><br><strong>Özen:</strong> Şema kısıtlarını tanımlarken sıfır altı stok veya boş başlık gibi hatalı verileri engelleyecek kuralları unutmayın.",
      "theoryCode": "-- Birim 3 Projesi: Kütüphane CRUD",
      "task": "1. <code>kitaplar</code> tablosunu açın: birincil kimlik <code>id</code> (tam sayı), boş geçilemez metin <code>baslik</code> ve negatif olamayan tam sayı <code>stok</code> sütunları olsun.<br>2. Tabloya <code>(1, 'Temiz Kod', 10)</code> ve <code>(2, 'Veri Yapıları', 4)</code> ekleyin; ardından 2 numaralı kitabın stoğunu 6 yapıp tüm kitapları kimliğe göre artan listeleyin.",
      "initialCode": "-- GÖREV: kitaplar(id PK, baslik NOT NULL, stok CHECK>=0) açıp 2 kitap ekleyin, id=2 stoğu 6 yapıp SELECT ile okuyun.\n",
      "mustInclude": [
        "create table",
        "primary key",
        "insert into",
        "update",
        "select"
      ],
      "expectedOutput": "id | baslik | stok\n1 | Temiz Kod | 10\n2 | Veri Yapıları | 6",
      "errorMsg": "Şema oluşturma, birincil kimlik kısıtı, kayıt ekleme, güncelleme veya son listeleme adımlarından biri eksik.",
      "quiz": {
        "question": "CHECK (stok >= 0) kısıtı bulunan bir tabloda UPDATE kitaplar SET stok = -1 WHERE id = 1; çalışırsa ne olur?",
        "options": [
          "Veritabanı -1 değerini otomatik olarak 0'a yuvarlayıp kaydeder",
          "Doğrulama kısıtı ihlal edildiği için güncelleme reddedilir ve mevcut stok korunur",
          "Kısıt yalnızca yeni kayıtlarda geçerlidir, güncellemede göz ardı edilir",
          "Eksi değer kabul edilir ancak SELECT sırasında gizlenir"
        ],
        "correctIndex": 1
      }
    },
    {
      "id": 31,
      "lang": "SQL",
      "unit": 4,
      "title": "31. INNER JOIN & Tablo Takma Adları",
      "desc": "İki tablodaki eşleşen kayıtları yan yana birleştirme.",
      "theory": "İlişkisel veritabanlarında veriler tekrarı önlemek için ayrı tablolara bölünür: örneğin çalışan maaşları <code>calisanlar</code>'da, departman isimleri <code>departmanlar</code>'dadır. Bunları ortak anahtar (<code>c.departman_id = d.id</code>) üzerinden birleştirmek için <code>INNER JOIN</code> kullanırız.<br><br><code>INNER JOIN</code> her iki tabloda da yalnızca <strong>karşılığı olan</strong> eşleşmiş satırları getirir. Departmanı <code>NULL</code> olan çalışan (Okan) bu birleşmede görünmez.<br><br><strong>Temiz Yazım:</strong> Uzun tablo adlarını tekrarlamamak için <code>calisanlar c</code> ve <code>departmanlar d</code> şeklinde kısa takma adlar kullanırız.",
      "theoryCode": "SELECT c.ad AS calisan, d.ad AS departman, c.maas FROM calisanlar c INNER JOIN departmanlar d ON c.departman_id = d.id ORDER BY c.id ASC;",
      "task": "1. <code>calisanlar</code> (<code>c</code>) ve <code>departmanlar</code> (<code>d</code>) tablolarını departman kimliği üzerinden iç birleştirin.<br>2. Çalışan adını <code>calisan</code>, departman adını <code>departman</code> ve <code>c.maas</code> sütununu <code>c.id</code> artan sırada getirin.",
      "initialCode": "-- GÖREV: calisanlar ve departmanlar tablolarını INNER JOIN ile bağlayıp c.id ASC sıralayın.\n",
      "mustInclude": [
        "select",
        "inner join",
        "on",
        "order by"
      ],
      "errorMsg": "İki tabloyu ortak anahtar üzerinden birleştiren yapı ve sıralama eksik.",
      "quiz": {
        "question": "Okan'ın departman_id sütunu NULL, Hukuk departmanında da kimse yokken calisanlar INNER JOIN departmanlar sonucu ne döndürür?",
        "options": [
          "Tüm 6 çalışanı ve tüm 4 departmanı çaprazlayarak 24 satır döndürür",
          "Departmansız Okan'ı Hukuk departmanına otomatik atar",
          "Ne departmansız Okan'ı ne de çalışansız Hukuk'u döndürür; yalnızca eşleşen 5 çalışan gelir",
          "Hukuk departmanını NULL çalışanla birlikte listeler"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "calisan | departman | maas\nSelin | Yazılım | 65000\nKerem | Yazılım | 52000\nZeynep | Veri | 58000\nEmre | Veri | 46000\nDerya | Tasarım | 44000"
    },
    {
      "id": 32,
      "lang": "SQL",
      "unit": 4,
      "title": "32. LEFT JOIN ile Eşleşmeyen Kayıtları Koruma",
      "desc": "Sol tablodaki hiçbir kaydı kaybetmeden dış birleştirme yapma.",
      "theory": "Bazen hiç siparişi olmayan müşterileri veya departmana atanmamış çalışanları da raporda görmek isteriz; <code>INNER JOIN</code> onları kaybettiği için burada <code>LEFT JOIN</code> kullanırız.<br><br><code>A LEFT JOIN B</code>, sol tablo <code>A</code>'daki tüm satırları istisnasız korur! <code>B</code> tarafında eşleşen satır yoksa sağ tablodan gelen sütunlar <code>NULL</code> olur.<br><br><strong>Mühendislik İpucu:</strong> <code>LEFT JOIN</code> sonuna <code>WHERE B.id IS NULL</code> ekleyerek hiç siparişi olmayan müşterileri nokta atışı yakalayabilirsiniz!",
      "theoryCode": "SELECT m.ad, COUNT(s.id) AS siparis_adedi FROM musteriler m LEFT JOIN siparisler s ON m.id = s.musteri_id GROUP BY m.id, m.ad ORDER BY m.id ASC;",
      "task": "1. Tüm müşterileri (<code>musteriler m</code>) koruyacak şekilde siparişlerle (<code>siparisler s</code>) dış birleştirin.<br>2. Müşteri adı ve her müşterinin sipariş sayısını (<code>siparis_adedi</code>) müşteri kimliğine göre artan sıralayın.",
      "initialCode": "-- GÖREV: Siparişi hiç olmayan Dila dahil tüm müşterilerin sipariş sayısını LEFT JOIN + GROUP BY ile listeleyin.\n",
      "mustInclude": [
        "select",
        "left join",
        "on",
        "group by",
        "count"
      ],
      "errorMsg": "Sol tablodaki tüm kayıtları koruyan dış birleştirme, gruplama ve sayım adımını kontrol edin.",
      "quiz": {
        "question": "Dila'nın hiç siparişi yokken LEFT JOIN siparisler sonrasında SELECT COUNT(*), COUNT(s.id) yapılırsa Dila için ne çıkar?",
        "options": [
          "COUNT(*) boş gelen satırı da sayıp 1 üretirken COUNT(s.id) s.id NULL olduğu için doğru değer olan 0'ı verir",
          "Her ikisi de Dila için 0 döndürür, ikisinin farkı yoktur",
          "Her ikisi de 1 döndürür çünkü tablo birleştirildi",
          "Dila siparişi olmadığı için sonuçtan silinir"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "ad | siparis_adedi\nAhmet | 3\nBuse | 1\nCem | 1\nDila | 0"
    },
    {
      "id": 33,
      "lang": "SQL",
      "unit": 4,
      "title": "33. RIGHT JOIN & FULL OUTER JOIN",
      "desc": "Sağ tabloyu veya her iki tarafın eşleşmeyen kayıtlarını görme.",
      "theory": "<code>RIGHT JOIN</code> sol birleştirmenin tam tersidir: sağ tablodaki tüm satırları korur ve solda karşılığı yoksa sol sütunları <code>NULL</code> gösterir (örneğin hiç çalışanı bulunmayan <em>Hukuk</em> departmanı).<br><br><code>FULL OUTER JOIN</code> ise hem sol hem sağ tablodaki eşleşmeyen kayıtların <strong>tamamını</strong> aynı raporda tutar! Örneğimizde departmansız çalışan <em>Okan</em> ile çalışansız departman <em>Hukuk</em> yan yana görünür.<br><br><strong>Kullanım Alanı:</strong> İki veri kaynağı arasındaki eksik/fazla tutarsızlık denetimlerinde <code>FULL OUTER JOIN</code> vazgeçilmezdir.",
      "theoryCode": "SELECT d.ad AS departman, c.ad AS calisan FROM calisanlar c RIGHT JOIN departmanlar d ON c.departman_id = d.id WHERE c.id IS NULL ORDER BY d.id ASC;",
      "task": "1. <code>calisanlar</code> ile <code>departmanlar</code> tablolarını sağ tabloyu (departmanları) koruyacak biçimde birleştirin.<br>2. İçinde henüz hiç çalışan bulunmayan departmanın adını (<code>departman</code>) listeleyin.",
      "initialCode": "-- GÖREV: RIGHT JOIN (veya FULL OUTER JOIN) kullanarak çalışanı olmayan departmanı bulun.\n",
      "mustInclude": [
        "select",
        "right join",
        "on",
        "is null"
      ],
      "errorMsg": "Sağ tabloyu koruyan dış birleştirme ve eşleşmeyen boş kayıt süzmesini doğrulayın.",
      "quiz": {
        "question": "calisanlar FULL OUTER JOIN departmanlar çalıştırıldığında hem Okan (departmansız) hem Hukuk (çalışansız) ne durumda görünür?",
        "options": [
          "Eşleşemedikleri için ikisi de sonuç tablosundan tamamen atılır",
          "Her ikisi de sonuçta kalır; eşleşmeyen taraflarındaki sütunları NULL olarak listelenir",
          "Okan otomatik olarak Hukuk departmanıyla eşleştirilir",
          "Yalnızca ilk sıradaki Okan korunur, Hukuk silinir"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "departman | calisan\nHukuk | NULL"
    },
    {
      "id": 34,
      "lang": "SQL",
      "unit": 4,
      "title": "34. SELF JOIN (Hiyerarşi) & CROSS JOIN",
      "desc": "Tabloyu kendiyle birleştirerek yönetici-çalışan ağacı kurma.",
      "theory": "Bir şirket tablosunda hem çalışanlar hem yöneticileri aynı <code>calisanlar</code> tablosunda tutulur (örneğin Kerem'in <code>yonetici_id = 1</code>, yani Selin'dir). Bir çalışanın yanında yöneticisinin adını göstermek için tabloyu farklı takma adlarla <strong>kendisiyle birleştiririz (SELF JOIN)</strong>: <code>calisanlar c LEFT JOIN calisanlar y ON c.yonetici_id = y.id</code>.<br><br><code>CROSS JOIN</code> ise hiçbir koşul olmadan iki tablodaki her satırı diğeriyle çarparak tüm olası kombinasyonları (örneğin renk × beden matrisi) üretir.",
      "theoryCode": "SELECT c.ad AS calisan, COALESCE(y.ad, 'Yok') AS yonetici FROM calisanlar c LEFT JOIN calisanlar y ON c.yonetici_id = y.id ORDER BY c.id ASC;",
      "task": "1. <code>calisanlar</code> tablosunu yönetici eşleşmesi için iki farklı takma adla (<code>c</code> ve <code>y</code>) kendiyle birleştirin.<br>2. Yöneticisi olmayanlar için <code>'Yok'</code> yazacak şekilde çalışan ve yönetici adlarını kimlik sırasıyla listeleyin.",
      "initialCode": "-- GÖREV: calisanlar tablosunu kendiyle LEFT JOIN yapıp calisan ve COALESCE(y.ad, 'Yok') AS yonetici getirin.\n",
      "mustInclude": [
        "select",
        "left join",
        "on",
        "coalesce"
      ],
      "errorMsg": "Tabloyu kendiyle dış birleştiren ve boş yönetici alanını yedekleyen yapıyı kontrol edin.",
      "quiz": {
        "question": "3 satırlı A tablosu ile 4 satırlı B tablosu CROSS JOIN yapılırsa kaç satır döner?",
        "options": [
          "En küçük tabloya göre yalnızca 3 satır üretilir",
          "İki tablo alt alta eklenip 7 satır üretilir",
          "ON koşulu olmadığı için PostgreSQL hata fırlatır",
          "Her satır tüm satırlarla eşleşeceği için 3 x 4 = 12 satır üretilir"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "calisan | yonetici\nSelin | Yok\nKerem | Selin\nZeynep | Selin\nEmre | Zeynep\nDerya | Selin\nOkan | Yok"
    },
    {
      "id": 35,
      "lang": "SQL",
      "unit": 4,
      "title": "35. 3 Tablolu Zincirleme JOIN",
      "desc": "Müşteri, sipariş ve ürün tablolarını tek raporda bağlama.",
      "theory": "Gerçek e-ticaret raporlarında neredeyse her zaman ikiden fazla tabloyu zincirleriz: <code>siparisler</code> ortada durur; <code>musteri_id</code> üzerinden <code>musteriler</code>'e, <code>urun_id</code> üzerinden <code>urunler</code>'e bağlanır.<br><br>Her eklenen <code>JOIN</code> adımının kendi <code>ON</code> bağlantı koşulu vardır ve en baştaki <code>WHERE</code> tüm birleştirilmiş veriyi süzebilir.<br><br><strong>Örnek:</strong> Tamamlanan siparişlerin kim tarafından alındığını ve hangi ürün olduğunu tek satırda görebiliriz.",
      "theoryCode": "SELECT s.id AS siparis_no, m.ad AS musteri, u.ad AS urun, s.tutar FROM siparisler s INNER JOIN musteriler m ON s.musteri_id = m.id INNER JOIN urunler u ON s.urun_id = u.id WHERE s.durum = 'Tamamlandı' ORDER BY s.id ASC;",
      "task": "1. <code>siparisler</code> tablosunu hem <code>musteriler</code> hem de <code>urunler</code> tablolarıyla iç birleştirin.<br>2. Yalnızca <code>'Tamamlandı'</code> durumundaki siparişlerin <code>siparis_no</code>, <code>musteri</code>, <code>urun</code> ve <code>tutar</code> alanlarını sıralı listeleyin.",
      "initialCode": "-- GÖREV: siparisler + musteriler + urunler zincirleme INNER JOIN kurup Tamamlandı siparişleri s.id ASC getirin.\n",
      "mustInclude": [
        "select",
        "inner join",
        "where",
        "order by"
      ],
      "errorMsg": "Üç tabloyu peş peşe bağlayan birleştirme zinciri ve durum filtresini kontrol edin.",
      "quiz": {
        "question": "Çoklu JOIN zincirinde üç tablo arka arkaya birleştirilirken en önemli kural hangisidir?",
        "options": [
          "İkinci JOIN adımında ON koşulu yazılması yasaktır",
          "Tüm tabloların tam olarak aynı satır sayısına sahip olması şarttır",
          "Her JOIN adımı kendi eşleşme koşuluna (ON) sahip olmalı ve belirsiz sütunlarda tablo takma adı kullanılmalıdır",
          "Yalnızca en sondaki WHERE koşulunda tablo adları birleştirilebilir"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "siparis_no | musteri | urun | tutar\n101 | Ahmet | Laptop | 25000\n102 | Ahmet | Mouse | 1200\n103 | Buse | Masa | 4500"
    },
    {
      "id": 36,
      "lang": "SQL",
      "unit": 4,
      "title": "36. Skaler Alt Sorgular (Subqueries)",
      "desc": "Dinamik hesaplanmış bir tek değeri WHERE içinde kullanma.",
      "theory": "Bazen filtreleme eşiğimiz sabit bir sayı (50000) değil, veritabanının o anki ortalamasıdır. Örneğin ortalamanın üstünde maaş alan çalışanları bulmak için önce ortalamayı kendimiz hesaplayıp kopyalamak yerine içine bir <strong>alt sorgu (subquery)</strong> gömeriz.<br><br>Parantez içindeki <code>(SELECT AVG(maas) FROM calisanlar)</code> tek bir sayı (skaler değer) döndürdüğü için doğrudan <code>WHERE maas &gt; (...)</code> içinde kullanılabilir.<br><br><strong>Kural:</strong> Skaler alt sorgu birden fazla satır döndürürse veritabanı hata fırlatır.",
      "theoryCode": "SELECT ad, maas FROM calisanlar WHERE maas > (SELECT AVG(maas) FROM calisanlar) ORDER BY maas DESC;",
      "task": "1. Şirket genelindeki ortalama maaşı alt sorgu olarak hesaplayın.<br>2. Ortalama maaşın kesinlikle üzerinde kazanan çalışanların <code>ad</code> ve <code>maas</code> bilgisini azalan sırada listeleyin.",
      "initialCode": "-- GÖREV: Ortalama maaşın üstündeki çalışanları alt sorgu ile bulup maas DESC sıralayın.\n",
      "mustInclude": [
        "select",
        "where",
        "avg",
        "order by"
      ],
      "errorMsg": "Ortalama değeri dinamik alt sorgu içinde hesaplayıp ana koşulla karşılaştırın.",
      "quiz": {
        "question": "WHERE maas > (SELECT maas FROM calisanlar) sorgusu neden hata fırlatır?",
        "options": [
          "Alt sorgu tek değer yerine çok satır döndürür ve > ile kıyaslanamaz",
          "SELECT kelimesi iç içe parantez içinde asla kullanılamaz",
          "Aynı tablo dış ve iç sorguda iki kez peş peşe okunamaz",
          "AVG olmadan alt sorgu yazmak standart SQL'de yasaktır"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "ad | maas\nSelin | 65000\nZeynep | 58000\nKerem | 52000"
    },
    {
      "id": 37,
      "lang": "SQL",
      "unit": 4,
      "title": "37. IN & EXISTS Alt Sorguları",
      "desc": "Çok satırlı alt kümelerde üyelik ve varlık sınama.",
      "theory": "Alt sorgunuz tek bir sayı yerine bir kimlik listesi döndürüyorsa <code>=</code> yerine <code>IN (SELECT ...)</code> kullanmalısınız. Örneğin <code>WHERE id IN (SELECT DISTINCT musteri_id FROM siparisler)</code> siparişi olan müşterileri getirir.<br><br>Büyük veri tablolarında çok daha hızlı alternatif ise <code>EXISTS (SELECT 1 FROM ...)</code> veya tersi <code>NOT EXISTS</code> yapısıdır. <code>EXISTS</code> iç sorguda tek bir eşleşme bulduğu anda aramayı durdurur ve özellikle iç kümede <code>NULL</code> olasılığı varken <code>NOT IN</code> tuzaklarına düşmez.",
      "theoryCode": "SELECT id, ad, konum FROM departmanlar d WHERE EXISTS (SELECT 1 FROM calisanlar c WHERE c.departman_id = d.id) ORDER BY d.id ASC;",
      "task": "1. <code>departmanlar</code> tablosu üzerinde varlık sınaması alt sorgusu kullanın.<br>2. En az bir çalışanı bulunan departmanların <code>id</code>, <code>ad</code> ve <code>konum</code> alanlarını kimliğe göre sıralayın.",
      "initialCode": "-- GÖREV: En az bir çalışanı olan departmanları EXISTS alt sorgusu ile id ASC getirin.\n",
      "mustInclude": [
        "select",
        "where",
        "exists",
        "from"
      ],
      "errorMsg": "Alt sorguda kayıt varlığını sınayan mantıksal operatörün doğru kurulduğunu kontrol edin.",
      "quiz": {
        "question": "NOT IN alt sorgusu içinde tek bir NULL değer dönerse sonuç kümesi neden beklenmedik biçimde 0 satır gelir?",
        "options": [
          "NULL gördüğünde yalnızca ilk satırı koruyup gerisini atar",
          "x NOT IN (a, NULL) mantıksal olarak 'x != a AND x != NULL' demektir; NULL ile her kıyas UNKNOWN döndürür",
          "NOT IN alt sorgularda her zaman derleme hatası fırlatır",
          "NULL otomatik olarak 0'a eşitlenir ve silinir"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "id | ad | konum\n1 | Yazılım | İstanbul\n2 | Veri | Ankara\n3 | Tasarım | İzmir"
    },
    {
      "id": 38,
      "lang": "SQL",
      "unit": 4,
      "title": "38. UNION & UNION ALL ile Dikey Birleştirme",
      "desc": "İki sorgu sonucunu aynı sütun yapısında alt alta ekleme.",
      "theory": "<code>JOIN</code> tabloları yan yana eklerken, <code>UNION</code> iki ayrı <code>SELECT</code> sorgusunun satırlarını <strong>alt alta</strong> dikey olarak birleştirir. Örneğin müşteriler ve çalışanların tüm şehir veya ad listesini tek listede toplayabiliriz.<br><br><strong>İki Şart:</strong> İki sorguda seçilen sütun sayısı eşit ve tipleri uyumlu olmalıdır. <code>UNION</code> tekrarlayan satırları ayıklayıp tekilleştirir; tekrarlar kalsın ama daha hızlı çalışsın istiyorsanız <code>UNION ALL</code> kullanırsınız.",
      "theoryCode": "SELECT ad, 'Öğrenci' AS tip FROM ogrenciler WHERE sehir = 'İstanbul'\nUNION ALL\nSELECT ad, 'Müşteri' AS tip FROM musteriler WHERE sehir = 'İstanbul';",
      "task": "1. İstanbul'daki öğrencileri <code>'Öğrenci'</code> tipiyle, İstanbul'daki müşterileri <code>'Müşteri'</code> tipiyle ayrı sorgularla seçin.<br>2. İki sonucu dikey olarak birleştirip aynı isimler varsa koruyun.",
      "initialCode": "-- GÖREV: İstanbul öğrencileri ve müşterilerini ad, tip sütunlarıyla UNION ALL ile alt alta birleştirin.\n",
      "mustInclude": [
        "select",
        "union all",
        "where"
      ],
      "errorMsg": "Aynı sütun sayısına sahip iki sorguyu tekrarları koruyarak alt alta birleştirin.",
      "quiz": {
        "question": "UNION ile UNION ALL arasındaki performans ve sonuç farkı nedir?",
        "options": [
          "UNION iki tabloyu yatayda, UNION ALL dikeyde alt alta bağlar",
          "UNION ALL iki sorguda farklı sayıda sütun kullanılmasına izin verir",
          "UNION tekrarlanan tüm kayıtları korurken UNION ALL onları temizler",
          "UNION tekrarları sıralayıp eler; UNION ALL tüm satırları doğrudan ekler"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "ad | tip\nBurak | Öğrenci\nDeniz | Öğrenci\nAhmet | Müşteri\nDila | Müşteri"
    },
    {
      "id": 39,
      "lang": "SQL",
      "unit": 4,
      "title": "39. JOIN + GROUP BY + HAVING Raporlama",
      "desc": "İlişkisel birleştirme sonrası özet istatistik üretme.",
      "theory": "İş dünyasında tek bir soruyu yanıtlamak için tüm güçlü araçlar birleşir: önce tabloları <code>JOIN</code> ile bağlar, ardından kategori/departman bazında <code>GROUP BY</code> yapar ve eşiği aşanları <code>HAVING</code> ile ayırırız.<br><br>Örneğin her departmanın ortalama maaşını hesaplayıp 50000'in üzerinde ortalama veren departmanları bulmak tek bir sorguyla çözülür. Buradaki adım sırası her zamanki gibidir: birleştir → grupla → grubu süz → sırala.",
      "theoryCode": "SELECT d.ad AS departman, ROUND(AVG(c.maas), 0) AS ort_maas FROM departmanlar d INNER JOIN calisanlar c ON d.id = c.departman_id GROUP BY d.id, d.ad HAVING AVG(c.maas) > 50000 ORDER BY ort_maas DESC;",
      "task": "1. <code>departmanlar</code> ve <code>calisanlar</code> tablolarını iç birleştirip departman bazında gruplayın.<br>2. Ortalama maaşı 50000 üzerindeki departmanları yuvarlanmış <code>ort_maas</code> alanıyla azalan sıralayın.",
      "initialCode": "-- GÖREV: departmanlar INNER JOIN calisanlar ile ort_maas > 50000 olanları ort_maas DESC getirin.\n",
      "mustInclude": [
        "select",
        "inner join",
        "group by",
        "having",
        "avg"
      ],
      "errorMsg": "Tabloları birleştirip gruplayan ve ortalama maaş eşiğini süzüp sıralayan yapıyı kurun.",
      "quiz": {
        "question": "Departman maaş özetinde SELECT listesinde d.ad seçildiğinde neden GROUP BY d.id, d.ad yazmak güvenlidir?",
        "options": [
          "Hem adı aynı olabilecek farklı departman kimliklerini korur hem SQL gruplama kuralına tam uyar",
          "Departman adını sayıya dönüştürmek için ID zorunludur",
          "GROUP BY tek sütun aldığında asla AVG fonksiyonu çalışmaz",
          "Sadece JOIN kullanıldığında HAVING yerine ID yazılır"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "departman | ort_maas\nYazılım | 58500\nVeri | 52000"
    },
    {
      "id": 40,
      "lang": "SQL",
      "unit": 4,
      "isMiniProject": true,
      "title": "40. MİNİ PROJE: Müşteri Harcama & Segment Analizi",
      "desc": "Ünite 4 birikimiyle çok tablolu tamamlanmış harcama raporu.",
      "theory": "Dördüncü ünitede ilişkisel veritabanının gerçek gücünü öğrendik: bölünmüş tabloları birleştirmeyi, eşleşmeyen kayıtları kaybetmemeyi ve dinamik alt sorgular kurmayı başardık.<br><br>Bu projede finans ekibi için yalnızca <strong>Tamamlandı</strong> siparişler üzerinden her müşterinin toplam harcamasını çıkaran kesin bir satış raporu yazacaksınız. İptal veya hazırlanan siparişler ciroya katılmamalıdır.<br><br><strong>Hedef:</strong> Müşteri adı, segmenti ve toplam ciroyu büyük harcamadan küçüğe doğru temiz biçimde listeleyin.",
      "theoryCode": "-- Birim 4 Projesi: Müşteri Harcama Özeti",
      "task": "1. <code>musteriler m</code> ve <code>siparisler s</code> tablolarını müşteri kimliği üzerinden birleştirin.<br>2. Yalnızca durumu <code>'Tamamlandı'</code> olan satırları süzüp her müşteri (<code>ad</code>, <code>segment</code>) için toplam <code>tutar</code> değerini <code>toplam_harcama</code> adıyla azalan sıralayın.",
      "initialCode": "-- GÖREV: Tamamlandı siparişleri musteriler + siparisler birleştirmesiyle toplam_harcama DESC raporlayın.\n",
      "mustInclude": [
        "select",
        "join",
        "where",
        "group by",
        "order by"
      ],
      "expectedOutput": "ad | segment | toplam_harcama\nAhmet | VIP | 26200\nBuse | Standart | 4500",
      "errorMsg": "İlişkili tabloları bağlama, tamamlanan kayıtları süzme, gruplama veya sıralama adımlarından biri eksik.",
      "quiz": {
        "question": "m LEFT JOIN s ON m.id = s.musteri_id sorgusunda s.durum = 'Tamamlandı' koşulu WHERE yerine ON içine taşınırsa ne değişir?",
        "options": [
          "İkisi her zaman birebir aynı sonucu üretir, fark oluşmaz",
          "ON içine sabit değer koşulu yazmak tüm SQL sürümlerinde yasaktır",
          "Siparişi iptal olan veya hiç siparişi olmayan müşteriler NULL harcamayla raporda korunmaya devam eder",
          "Tüm siparişler müşteriden bağımsız iki katına çıkar"
        ],
        "correctIndex": 2
      }
    },
    {
      "id": 41,
      "lang": "SQL",
      "unit": 5,
      "title": "41. WITH (CTE) Ortak Tablo İfadeleri",
      "desc": "Karmaşık iç içe alt sorguları okunaklı geçici adımlara bölme.",
      "theory": "İç içe 3-4 tane <code>(SELECT ...)</code> yazmak okunurluğu hızla bozar. Modern SQL'de karmaşık raporları adım adım parçalara bölmek için sorgunun en başına <code>WITH cte_adi AS (SELECT ...)</code> yani <strong>Common Table Expression (CTE)</strong> yazarız.<br><br>CTE yalnızca o sorgu süresi boyunca yaşayan temiz bir sanal tablo gibidir ve ana sorguda normal tablo gibi çağrılabilir. Birbirini izleyen birden fazla CTE virgülle tanımlanarak karmaşık analizler düz Türkçe gibi okunur hale getirilir.",
      "theoryCode": "WITH tam_siparis AS (\n    SELECT musteri_id, SUM(tutar) AS toplam FROM siparisler WHERE durum = 'Tamamlandı' GROUP BY musteri_id\n)\nSELECT m.ad, t.toplam FROM tam_siparis t INNER JOIN musteriler m ON t.musteri_id = m.id ORDER BY t.toplam DESC;",
      "task": "1. <code>tam_siparis</code> adında geçici bir CTE kurarak müşteri bazında tamamlanmış siparişlerin <code>toplam</code> tutarını hesaplayın.<br>2. Ana sorguda bunu <code>musteriler</code> ile birleştirip <code>m.ad</code> ve <code>t.toplam</code> alanlarını azalan sıralayın.",
      "initialCode": "-- GÖREV: WITH tam_siparis AS (...) ile tamamlanan siparişleri gruplayıp musteriler ile JOIN yapın.\n",
      "mustInclude": [
        "with",
        "as",
        "select",
        "inner join"
      ],
      "errorMsg": "Sorgu öncesi adlandırılmış geçici tablo bloğunu (CTE) ve ana birleştirmeyi kontrol edin.",
      "quiz": {
        "question": "WITH ozet AS (SELECT ...) tanımlandığında bu ozet sanal tablosunun ömrü ne kadardır?",
        "options": [
          "Veritabanında kalıcı bir fiziksel tablo olarak sonsuza kadar saklanır",
          "Yalnızca hemen arkasından gelen tek bir ana sorgunun çalışma süresiyle sınırlıdır",
          "Kullanıcı oturumu kapanana kadar diğer tüm sorgulardan çağrılabilir",
          "İlk çalıştırmadan sonra disk alanı açmak için kaynak tabloyu siler"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "ad | toplam\nAhmet | 26200\nBuse | 4500"
    },
    {
      "id": 42,
      "lang": "SQL",
      "unit": 5,
      "title": "42. Pencere Fonksiyonları: ROW_NUMBER() OVER",
      "desc": "Satırları gruplayıp tek satıra sıkıştırmadan sıralı numara verme.",
      "theory": "<code>GROUP BY</code> satırları tek bir özet satırına sıkıştırır; fakat çoğu zaman hem çalışan adının ve maaşının yan yana görünmesini hem de kaçıncı sırada olduğunun yazmasını isteriz. İşte bunu sağlayan şey <strong>Pencere Fonksiyonlarıdır (<code>OVER (...)</code>)</strong>.<br><br><code>ROW_NUMBER() OVER (ORDER BY maas DESC)</code> satır sayısını azaltmadan her satıra 1, 2, 3... şeklinde benzersiz sıra numarası atar!<br><br><strong>Fark:</strong> Pencere fonksiyonu <code>WHERE</code> ve <code>GROUP BY</code>'dan sonra çalışır, bu yüzden sıralama puanı ana çıktıyı zenginleştirir.",
      "theoryCode": "SELECT ad, maas, ROW_NUMBER() OVER (ORDER BY maas DESC) AS sira FROM calisanlar ORDER BY maas DESC LIMIT 3;",
      "task": "1. <code>calisanlar</code> tablosundan maaşı en yüksek ilk 3 çalışanı çekin.<br>2. Her satırın yanında maaş büyüklüğüne göre artan benzersiz <code>sira</code> numarası üretin.",
      "initialCode": "-- GÖREV: calisanlar içinden ad, maas ve ROW_NUMBER() OVER (ORDER BY maas DESC) AS sira (ilk 3) getirin.\n",
      "mustInclude": [
        "select",
        "row_number",
        "over",
        "order by",
        "limit"
      ],
      "errorMsg": "Satırları sıkıştırmadan sıra numarası üreten pencere fonksiyonu ve limit yapısını kontrol edin.",
      "quiz": {
        "question": "GROUP BY ile pencere fonksiyonu (OVER) arasındaki temel fark nedir?",
        "options": [
          "Pencere fonksiyonları yalnızca sayısal olmayan metin sütunlarında çalışır",
          "GROUP BY sadece 2 sütun alabilirken OVER tek sütun alır",
          "Pencere fonksiyonu daima tablodaki satır sayısını yarıya düşürür",
          "GROUP BY satırları özet satırlara indirger; pencere fonksiyonu ise her satırı koruyarak yanına hesaplama sonucu ekler"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "ad | maas | sira\nSelin | 65000 | 1\nZeynep | 58000 | 2\nKerem | 52000 | 3"
    },
    {
      "id": 43,
      "lang": "SQL",
      "unit": 5,
      "title": "43. RANK, DENSE_RANK & PARTITION BY",
      "desc": "Eşitlik kurallarıyla grup içi sıralama liderlerini bulma.",
      "theory": "Maaş veya puanlarda eşitlik olduğunda <code>ROW_NUMBER</code> rastgele 1-2 verirken, <code>RANK()</code> eşitlere aynı sırayı verip sonraki sayıyı atlar (1, 1, 3); <code>DENSE_RANK()</code> ise hiç boşluk bırakmadan devam eder (1, 1, 2).<br><br>Sıralamayı tüm şirket yerine <strong>her kategori veya departman içinde</strong> ayrı ayrı sıfırlamak için <code>OVER (PARTITION BY kategori ORDER BY fiyat DESC)</code> kullanırız.<br><br><strong>Örnek:</strong> Her kategorideki ürünleri kendi grubunun içinde pahalıdan ucuza 1, 2, 3 diye numaralayabilirsiniz.",
      "theoryCode": "SELECT kategori, ad, fiyat, DENSE_RANK() OVER (PARTITION BY kategori ORDER BY fiyat DESC) AS kat_sirasi FROM urunler ORDER BY kategori ASC, kat_sirasi ASC;",
      "task": "1. <code>urunler</code> tablosunda her <code>kategori</code> kendi içinde ayrı bir pencere oluşturacak biçimde fiyata göre azalan sıralayın.<br>2. Boşluk bırakmayan sıralama fonksiyonuyla <code>kat_sirasi</code> sütunu üretip kategori ve sıraya göre dizin.",
      "initialCode": "-- GÖREV: PARTITION BY kategori ile fiyat DESC üzerinden DENSE_RANK() AS kat_sirasi hesaplayın.\n",
      "mustInclude": [
        "select",
        "dense_rank",
        "over",
        "partition by"
      ],
      "errorMsg": "Alt grup bölümü üzerinde boşluksuz derece numarası üreten pencere fonksiyonu eksik.",
      "quiz": {
        "question": "Puanları 95, 95, 90 olan üç öğrenciye RANK() ve DENSE_RANK() sırayla hangi numaraları verir?",
        "options": [
          "RANK(): 1, 1, 3 verirken; DENSE_RANK(): 1, 1, 2 verir",
          "RANK(): 1, 2, 3 verir; DENSE_RANK(): 1, 1, 3 verir",
          "Her ikisi de eşitlikte 1, 1, 2 numaralarını üretir",
          "RANK(): 1, 1, 1 verir; DENSE_RANK(): 3, 2, 1 verir"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "kategori | ad | fiyat | kat_sirasi\nElektronik | Laptop | 25000 | 1\nElektronik | Klavye | 1400 | 2\nElektronik | Mouse | 600 | 3\nOfis | Koltuk | 7500 | 1\nOfis | Masa | 4500 | 2"
    },
    {
      "id": 44,
      "lang": "SQL",
      "unit": 5,
      "title": "44. Kümülatif SUM() OVER & LAG/LEAD",
      "desc": "Büyüyen ciro toplamı ve bir önceki satırla karşılaştırma.",
      "theory": "Finans tablolarında tarihe göre ilerlerken o güne kadar biriken toplamı (<strong>kümülatif toplam</strong>) görmek için <code>SUM(tutar) OVER (ORDER BY tarih)</code> kullanırız.<br><br>Bir satırdaki değeri kendi bir önceki satırıyla kıyaslamak içinse <code>LAG(tutar, 1, 0) OVER (ORDER BY tarih)</code> fonksiyonu bir önceki değeri yana getirir (ilk satırda önceki olmadığı için 0 yazar). Tam tersi bir sonraki satırı okumak için <code>LEAD</code> kullanılır.<br><br><strong>Güç:</strong> Kendi kendine karmaşık JOIN yazmadan zaman serisi farkları hesaplanır.",
      "theoryCode": "SELECT id, tutar, SUM(tutar) OVER (ORDER BY id ASC) AS kumulatif_ciro, LAG(tutar, 1, 0) OVER (ORDER BY id ASC) AS onceki_tutar FROM siparisler WHERE durum = 'Tamamlandı' ORDER BY id ASC;",
      "task": "1. Durumu <code>'Tamamlandı'</code> olan <code>siparisler</code> kayıtlarını kimlik sırasıyla listeleyin.<br>2. Her satırda o ana kadar biriken <code>kumulatif_ciro</code> ve bir önceki sipariş tutarını (yoksa 0) gösteren <code>onceki_tutar</code> sütunlarını üretin.",
      "initialCode": "-- GÖREV: Tamamlandı siparişlerde SUM(tutar) OVER (ORDER BY id) ve LAG(tutar, 1, 0) OVER (ORDER BY id) hesaplayın.\n",
      "mustInclude": [
        "select",
        "sum",
        "lag",
        "over",
        "where"
      ],
      "errorMsg": "Pencere üzerinde kümülatif toplam ve önceki satır değerini çeken fonksiyonları kontrol edin.",
      "quiz": {
        "question": "LAG(tutar, 1, 0) OVER (ORDER BY tarih) çağrısındaki üçüncü parametre olan 0 ne işe yarar?",
        "options": [
          "Sonuç sıfırın altındaysa satırı tablodan siler",
          "Hesaplamanın 0 satır atlayarak aynı satırı döndürmesini ister",
          "İlk satır için kendisinden önce satır bulunmadığından NULL yerine 0 varsayılanını yazar",
          "Tüm tutarların sonuna sıfır rakamı ekler"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "id | tutar | kumulatif_ciro | onceki_tutar\n101 | 25000 | 25000 | 0\n102 | 1200 | 26200 | 25000\n103 | 4500 | 30700 | 1200"
    },
    {
      "id": 45,
      "lang": "SQL",
      "unit": 5,
      "title": "45. CREATE VIEW (Sanal Görünümler)",
      "desc": "Sık kullanılan karmaşık sorguları kaydedip tek tablo gibi okuma.",
      "theory": "Her raporda aynı uzun <code>JOIN</code> ve <code>WHERE</code> filtrelerini baştan yazmak yerine bu sorguyu bir <strong>sanal görünüm (VIEW)</strong> olarak veritabanına kaydedebiliriz: <code>CREATE VIEW aktif_siparisler AS SELECT ...</code>.<br><br>Görünümler veriyi kopyalamaz, sadece sorgunun tarifini saklar; okunduğu anda canlı tablolardan güncel veriyi çeker! Ayrıca hassas sütunları (maaş, şifre) gizleyerek analistlere güvenli erişim katmanı sunmanın en pratik yoludur.",
      "theoryCode": "CREATE VIEW elektronik_ozet AS\nSELECT id, ad, fiyat FROM urunler WHERE kategori = 'Elektronik';\nSELECT id, ad, fiyat FROM elektronik_ozet ORDER BY fiyat DESC;",
      "task": "1. <code>urunler</code> tablosundan yalnızca <code>'Elektronik'</code> kategorisini (<code>id</code>, <code>ad</code>, <code>fiyat</code>) gösteren <code>elektronik_ozet</code> görünümünü oluşturun.<br>2. Oluşturduğunuz görünümü fiyata göre azalan sıralayarak okuyun.",
      "initialCode": "-- GÖREV: elektronik_ozet görünümünü (CREATE VIEW) kurup içinden fiyat DESC sıralı okuyun.\n",
      "mustInclude": [
        "create view",
        "as",
        "select",
        "order by"
      ],
      "errorMsg": "Sanal görünüm tanımlama komutu ve görünüm üzerinden veri okuma adımını tamamlayın.",
      "quiz": {
        "question": "Temel tablodaki bir ürünün fiyatı UPDATE edildikten sonra üzerine kurulu VIEW okunduğunda ne görünür?",
        "options": [
          "VIEW veriyi kopyalamayıp sorguyu çalıştırdığı için anında güncel fiyatı gösterir",
          "VIEW eski fiyatı kopyaladığı için elle silinip yeniden kurulana kadar değişmez",
          "Temel tablo güncellenince VIEW otomatik silinir",
          "VIEW salt okunur önbellek olduğu için yalnızca eski fiyatın yarısını gösterir"
        ],
        "correctIndex": 0
      },
      "expectedOutput": "id | ad | fiyat\n1 | Laptop | 25000\n3 | Klavye | 1400\n2 | Mouse | 600"
    },
    {
      "id": 46,
      "lang": "SQL",
      "unit": 5,
      "title": "46. CREATE INDEX & EXPLAIN Sorgu Planı",
      "desc": "Büyük tablolarda arama hızlandırma ve maliyet analizi.",
      "theory": "Milyonlarca satırlık bir tabloda indekssiz arama yapıldığında veritabanı baştan sona tüm disk bloklarını tek tek tarar (<strong>Seq Scan</strong>). Sık filtrelenen sütunlara (örneğin <code>email</code> veya <code>sehir</code>) <code>CREATE INDEX idx_adi ON tablo (sütun)</code> eklediğimizde B-Tree dizini kurulur.<br><br>Sorgunun gerçekten bu dizini kullanıp kullanmadığını tahmin yürütmeden görmek için sorgunun başına <code>EXPLAIN</code> yazarız; çıktı <code>Seq Scan</code> yerine <code>Index Scan using ...</code> gösteriyorsa performans katlanmıştır!",
      "theoryCode": "CREATE INDEX idx_ogrenci_sehir ON ogrenciler (sehir);\nEXPLAIN SELECT ad, puan FROM ogrenciler WHERE sehir = 'İstanbul';",
      "task": "1. <code>ogrenciler</code> tablosunun <code>sehir</code> sütunu üzerinde <code>idx_ogrenci_sehir</code> dizinini oluşturun.<br>2. İstanbul öğrencilerini arayan sorgunun yürütme planını inceleyin.",
      "initialCode": "-- GÖREV: ogrenciler(sehir) için CREATE INDEX kurup WHERE sehir = 'İstanbul' sorgusunun EXPLAIN planını yazdırın.\n",
      "mustInclude": [
        "create index",
        "on",
        "explain",
        "select"
      ],
      "errorMsg": "Sütun dizini oluşturma komutu ve sorgu yürütme planını inceleyen ifadeyi tamamlayın.",
      "quiz": {
        "question": "Sorgu planında 'Seq Scan' yerine 'Index Scan' görülmesi ne anlama gelir?",
        "options": [
          "Dizin bozulduğu için tablonun iki kez tarandığını bildirir",
          "Veritabanının belleği dolduğu için verilerin diske taşındığını söyler",
          "Tüm tabloyu baştan sona taramak yerine dizin ağacıyla doğrudan aranan satırlara ulaşıldığını gösterir",
          "Sorgunun hiçbir satır döndüremeden hata vereceğini belirtir"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "QUERY PLAN\nIndex Scan using idx_ogrenci_sehir on ogrenciler"
    },
    {
      "id": 47,
      "lang": "SQL",
      "unit": 5,
      "title": "47. ACID & Transaction (BEGIN, COMMIT, ROLLBACK)",
      "desc": "Ya hep ya hiç mantığıyla güvenli çoklu işlem yönetimi.",
      "theory": "Bir banka transferinde önce A hesabından para düşüp sonra B hesabına eklenirken elektrik kesilirse sistem bozulur. Birbirine bağlı işlemlerin bölünmez bütün (<strong>ACID</strong>) olarak çalışması için <code>BEGIN;</code> ile bir işlem başlatırız.<br><br>Tüm adımlar başarılıysa <code>COMMIT;</code> ile değişiklikleri kalıcı yazarız; bir hata veya vazgeçme durumunda <code>ROLLBACK;</code> yazdığımızda <code>BEGIN;</code> anından beri yapılan tüm değişiklikler sanki hiç olmamış gibi geri alınır!",
      "theoryCode": "BEGIN;\nUPDATE urunler SET stok = stok - 2 WHERE id = 1;\nROLLBACK;\nSELECT id, ad, stok FROM urunler WHERE id = 1;",
      "task": "1. Bir işlem bloğu başlatın ve <code>urunler</code> tablosunda <code>id = 1</code> stoğunu 2 düşürün.<br>2. İşlemi iptal edip geri alarak (<code>ROLLBACK</code>) stoğun eski halinde (12) kaldığını sorgulayın.",
      "initialCode": "-- GÖREV: BEGIN ile işlemi açıp id=1 stoğu 2 düşürün, ROLLBACK ile geri alıp id=1'i SELECT ile doğrulayın.\n",
      "mustInclude": [
        "begin",
        "update",
        "rollback",
        "select"
      ],
      "errorMsg": "İşlem başlatma, güncelleme, geri alma ve değişmeyen veriyi okuma adımlarını kontrol edin.",
      "quiz": {
        "question": "BEGIN; sonrasında yapılan INSERT ve UPDATE işlemleri COMMIT henüz çalıştırılmadan önce ROLLBACK edilirse ne olur?",
        "options": [
          "Sadece son yapılan UPDATE geri alınır, INSERT kalıcı kalır",
          "İşlemler zaten diske yazıldığı için ROLLBACK yalnızca yeni eklemeleri durdurur",
          "Tablodaki mevcut eski veriler de birlikte silinir",
          "BEGIN sonrasında yapılan tüm değişiklikler tamamen iptal edilip tablo başlangıç durumuna döner"
        ],
        "correctIndex": 3
      },
      "expectedOutput": "id | ad | stok\n1 | Laptop | 12"
    },
    {
      "id": 48,
      "lang": "SQL",
      "unit": 5,
      "title": "48. SAVEPOINT ile Kısmi Geri Alma",
      "desc": "Uzun işlemlerde tamamını yakmadan ara kayıt noktasına dönme.",
      "theory": "Büyük bir işlem sırasında ikinci veya üçüncü adım başarısız olursa en baştaki başarılı ilk adımı kaybetmek istemeyebilirsiniz. Bu amaçla <code>BEGIN;</code> içinde ara istasyonlar yani <code>SAVEPOINT nokta_adi;</code> tanımlarız.<br><br>Ardından yanlış bir değişiklik yapıldığında <code>ROLLBACK TO SAVEPOINT nokta_adi;</code> diyerek yalnızca o kayıt noktasından sonraki hamleleri siler, öncesini korur ve <code>COMMIT;</code> ile işlemi güvenle kapatırız.",
      "theoryCode": "BEGIN;\nUPDATE departmanlar SET butce = butce + 50000 WHERE id = 1;\nSAVEPOINT sp_zam;\nDELETE FROM departmanlar WHERE id = 4;\nROLLBACK TO SAVEPOINT sp_zam;\nCOMMIT;\nSELECT id, ad, butce FROM departmanlar WHERE id IN (1, 4) ORDER BY id ASC;",
      "task": "1. İşlem içinde 1 numaralı departman bütçesini <code>50000</code> artırıp ardından <code>sp_zam</code> kayıt noktası koyun.<br>2. 4 numaralı departmanı silip kısmi geri almayla silmeyi iptal edin, işlemi onaylayıp 1 ve 4 numaralı departmanları sıralı okuyun.",
      "initialCode": "-- GÖREV: BEGIN -> id=1 butce +50000 -> SAVEPOINT sp_zam -> id=4 sil -> ROLLBACK TO SAVEPOINT sp_zam -> COMMIT -> SELECT.\n",
      "mustInclude": [
        "begin",
        "savepoint",
        "rollback",
        "commit",
        "select"
      ],
      "errorMsg": "İşlem açılışı, ara kayıt noktası, o noktaya kısmi geri dönüş, onay ve doğrulama sorgusunu tamamlayın.",
      "quiz": {
        "question": "BEGIN -> İşlem A -> SAVEPOINT s1 -> İşlem B -> ROLLBACK TO SAVEPOINT s1 -> COMMIT akışında diske hangi işlemler kalıcı yazılır?",
        "options": [
          "Hem İşlem A hem İşlem B tamamen iptal edilir",
          "Yalnızca İşlem A kalıcı yazılır; İşlem B kayıt noktasına dönüldüğü için iptal edilmiştir",
          "Yalnızca İşlem B yazılır, İşlem A silinir",
          "Hem A hem B yazılır çünkü COMMIT ikisini de canlandırır"
        ],
        "correctIndex": 1
      },
      "expectedOutput": "id | ad | butce\n1 | Yazılım | 550000\n4 | Hukuk | 150000"
    },
    {
      "id": 49,
      "lang": "SQL",
      "unit": 5,
      "title": "49. Normalizasyon (1NF / 2NF / 3NF) Uygulaması",
      "desc": "Tekrarlı metin sütunlarını ilişkili temiz tablolara bölme.",
      "theory": "Aynı siparişe <em>'Laptop, Mouse'</em> diye virgüllü liste yazmak <strong>1. Normal Formu (1NF)</strong> bozar (her hücrede tek atomik değer olmalı). Müşteri adresini veya kategori adını her sipariş satırında tekrar tekrar kopyalamak ise <strong>3NF</strong> ihlalidir ve güncelleme anomalisi doğurur.<br><br>Doğru ilişkisel tasarımda her varlık kendi tablosuna taşınır (<code>kategoriler</code>, <code>urunler</code>) ve aralarındaki bağ kimlik referansıyla (<code>FOREIGN KEY</code>) kurulup <code>JOIN</code> ile okunur.",
      "theoryCode": "CREATE TABLE kategoriler (id INT PRIMARY KEY, ad TEXT NOT NULL UNIQUE);\nCREATE TABLE parcalar (id INT PRIMARY KEY, ad TEXT NOT NULL, kat_id INT REFERENCES kategoriler(id));\nINSERT INTO kategoriler VALUES (1, 'Donanım');\nINSERT INTO parcalar VALUES (10, 'SSD 1TB', 1);\nSELECT p.ad AS parca, k.ad AS kategori FROM parcalar p INNER JOIN kategoriler k ON p.kat_id = k.id;",
      "task": "1. <code>kategoriler(id, ad)</code> ve dış anahtarla ona bağlanan <code>parcalar(id, ad, kat_id)</code> tablolarını normalleştirilmiş olarak kurun.<br>2. <code>(1, 'Donanım')</code> ile <code>(10, 'SSD 1TB', 1)</code> kayıtlarını ekleyip iki tabloyu birleştirerek <code>parca</code> ve <code>kategori</code> çıktısını alın.",
      "initialCode": "-- GÖREV: kategoriler ve REFERENCES kategoriler(id) içeren parcalar açıp ('Donanım', 'SSD 1TB') ekleyerek JOIN yapın.\n",
      "mustInclude": [
        "create table",
        "references",
        "insert into",
        "inner join"
      ],
      "errorMsg": "İki normalize tablo, dış anahtar referansı, kayıt ekleme ve birleştirme adımlarını kontrol edin.",
      "quiz": {
        "question": "Bir siparişler tablosunda musteri_sehir ve musteri_adres sütunlarını tutmak yerine ayrı musteriler tablosuna taşımak neden 3NF açısından doğrudur?",
        "options": [
          "SQL'de bir tabloda 4'ten fazla sütun bulunması teknik olarak yasaktır",
          "Şehir adlarını ayrı tabloya almak indeks kullanmayı imkânsız kılar",
          "Anahtar dışı sütunların başka bir anahtar dışı sütuna bağımlılığını ve veri tekrarını/güncelleme tutarsızlığını kaldırır",
          "JOIN yazmayı zorlaştırarak sorguların yavaşlamasını sağlar"
        ],
        "correctIndex": 2
      },
      "expectedOutput": "parca | kategori\nSSD 1TB | Donanım"
    },
    {
      "id": 50,
      "lang": "SQL",
      "unit": 5,
      "isMiniProject": true,
      "title": "50. BİTİRME PROJESİ: E-Ticaret Veri Ambarı & ACID Analitiği",
      "desc": "DDL, Kısıtlar, Transaction, CTE, JOIN ve Pencere Fonksiyonlarıyla tam proje.",
      "theory": "Tebrikler! 50 derslik yolculuğun zirvesine ulaştınız. Bugün tek bir uçtan uca senaryoda veritabanı mühendisliğinin tüm yapı taşlarını birleştireceksiniz: kısıtlı yeni bir tablo tasarlayacak, atomik işlem bloğu içinde veri kaydedip onaylayacak, ardından CTE ve pencere fonksiyonuyla yönetici sıralama raporunu üreteceksiniz.<br><br>Önceki ünitelerde öğrendiğiniz şema kuralları, güvenli işlem onayı ve satır sıkıştırmayan sıralama mekanizması burada kusursuz bir uyumla çalışır.<br><br><strong>Final Hedefi:</strong> Temiz veriyi kalıcı kaydedip her kategorideki lideri sıralama derecesiyle birlikte çıkarın.",
      "theoryCode": "-- Bitirme Projesi: Uçtan Uca PostgreSQL 16 Veri Ambarı",
      "task": "1. <code>kampanyalar</code> adlı tabloyu <code>id</code> (birincil kimlik), boş geçilemez <code>urun_id</code> ve <code>indirim_yuzde</code> alanlarıyla kurun.<br>2. İşlem bloğu açıp içine <code>(1, 1, 15)</code> ve <code>(2, 4, 20)</code> kayıtlarını ekleyin ve işlemi kalıcı onaylayın.<br>3. Geçici adlandırılmış CTE içinde kampanyaları <code>urunler</code> ile bağlayıp kampanyalı fiyatı (<code>yeni_fiyat</code>) hesaplayın; dış sorguda ürün adı, kategori, <code>yeni_fiyat</code> ve fiyata göre azalan benzersiz sıra numarası (<code>sira</code>) üretin.",
      "initialCode": "-- GÖREV: kampanyalar(id PK, urun_id NOT NULL, indirim_yuzde INT) açıp BEGIN/INSERT/COMMIT sonrası CTE + JOIN + ROW_NUMBER ile raporlayın.\n",
      "mustInclude": [
        "create table",
        "begin",
        "insert into",
        "commit",
        "with",
        "over",
        "select"
      ],
      "expectedOutput": "ad | kategori | yeni_fiyat | sira\nLaptop | Elektronik | 21250 | 1\nMasa | Ofis | 3600 | 2",
      "errorMsg": "Final projesinde şema kurulumu, işlem onayı, geçici tablo adımı veya pencere fonksiyonu bileşenlerinden biri eksik görünüyor.",
      "quiz": {
        "question": "Gerçek bir veritabanı projesinde CREATE TABLE + BEGIN/INSERT/COMMIT + CTE + OVER pencere raporu birlikte neden kullanılır?",
        "options": [
          "Kısıtlarla kirli veriyi engeller, ACID işlemiyle bütünlüğü korur ve CTE + pencere fonksiyonuyla analitik raporu temiz üretir",
          "Yalnızca tek bir SELECT sorgusu yazıldığında PostgreSQL tabloyu kilitlediği için",
          "COMMIT yazılmadığında VIEW otomatik silindiği için",
          "CTE ve pencere fonksiyonu her tabloda en fazla 10 satır tutabildiği için"
        ],
        "correctIndex": 0
      }
    }
  ],
  "python": [
    {
      "id": 1,
      "lang": "Python",
      "unit": 1,
      "title": "1. print() & Konsol Çıktısı",
      "desc": "Ekrana mesaj ve sonuç yazdırma.",
      "theory": "Programlamada kullanıcının ekranında bir mesaj veya sonuç göstermek için <code>print()</code> fonksiyonunu kullanırız. Yazdırmak istediğimiz metni tek tırnak (<code>'...'</code>) ya da çift tırnak (<code>\"...\"</code>) içine alarak parantezin içine yazarız. Tırnak kullanmazsak Python yazdığımız kelimeyi bir değişken adı sanır ve hata verir.",
      "theoryCode": "print('Merhaba COD+!')",
      "task": "1. Editöre <code>print()</code> fonksiyonunu yazın.<br>2. Parantez ve tırnak içine <code>Merhaba COD+!</code> metnini ekleyip <strong>Çalıştır</strong> butonuna basın.",
      "expectedOutput": "Merhaba COD+!",
      "quiz": {
        "question": "Python'da ekrana çıktı basan temel fonksiyon nedir?",
        "options": [
          "echo()",
          "print()",
          "printf()"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Ekrana ilk Python mesajınızı yazdırın.\n",
      "mustInclude": [
        "print"
      ],
      "errorMsg": "Ekrana geçerli bir mesaj basan yazdırma çağrısının sözdizimini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 2,
      "lang": "Python",
      "unit": 1,
      "title": "2. Değişkenler & Veri Tipleri",
      "desc": "int, float, str ve bool tipleri.",
      "theory": "Değişkenler, program boyunca verileri hafızada tutan etiketli kutulardır ve <code>isim = 'Deniz'</code> şeklinde <code>=</code> işaretiyle atanırlar. Python'da tam sayılar <code>int</code> (ör. <code>20</code>), ondalıklı sayılar <code>float</code> (ör. <code>3.5</code>), metinler <code>str</code> ve doğru/yanlış mantıksal değerler <code>bool</code> (<code>True</code>/<code>False</code>) olarak saklanır. <code>print()</code> içine virgülle birden fazla değişken koyarak yan yana yazdırabilirsiniz.",
      "theoryCode": "yas = 20\nisim = 'Deniz'\naktif = True\nprint(isim, yas, aktif)",
      "task": "1. <code>yas = 20</code>, <code>isim = 'Deniz'</code> ve <code>aktif = True</code> değişkenlerini tanımlayın.<br>2. <code>print(isim, yas, aktif)</code> ile üç değeri tek satırda yazdırın.",
      "expectedOutput": "Deniz 20 True",
      "quiz": {
        "question": "Python'da metin (yazı) veri tipi hangisidir?",
        "options": [
          "str",
          "string",
          "text"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: isim, yas ve aktif değişkenlerini tanımlayıp yazdırın.\n",
      "mustInclude": [
        "print"
      ],
      "errorMsg": "Değişkenlerinizi doğru biçimde tanımlayıp sonucu ekrana yazdırdığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 3,
      "lang": "Python",
      "unit": 1,
      "title": "3. String Formatlama & f-strings",
      "desc": "Değişkenleri cümle içine yerleştirme.",
      "theory": "Bir cümlenin içine değişken değerlerini yerleştirmek için metnin başına <code>f</code> harfi konulan <strong>f-string</strong> yapısı kullanılır: <code>f'Hoş geldin, {kullanici}!'</code>. Süslü parantez <code>{ }</code> içine doğrudan değişkenin adı veya bir işlem yazılır; Python çalıştırırken parantezlerin yerine gerçek değeri yerleştirir.",
      "theoryCode": "kullanici = 'Burak'\nprint(f'Hoş geldin, {kullanici}!')",
      "task": "1. <code>kullanici = 'Burak'</code> değişkenini tanımlayın.<br>2. <code>f'Hoş geldin, {kullanici}!'</code> yapısını kullanarak selamlama mesajını <code>print()</code> ile yazdırın.",
      "expectedOutput": "Hoş geldin, Burak!",
      "quiz": {
        "question": "Modern Python'da değişkeni metin içine yerleştirmenin en pratik yolu nedir?",
        "options": [
          "f-string",
          "format()",
          "+ ile bağlama"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: f-string kullanarak kullanici değişkenini selamlama cümlesine yerleştirin.\nkullanici = 'Burak'\n",
      "mustInclude": [
        "f'",
        "kullanici"
      ],
      "errorMsg": "Biçimlendirilmiş metin içine süslü parantezle değişken yerleştirme yapısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 4,
      "lang": "Python",
      "unit": 1,
      "title": "4. input() ile Kullanıcı Girişi",
      "desc": "Kullanıcıdan veri alma.",
      "theory": "İnteraktif programlar yazarken kullanıcıdan bilgi almak için <code>input('Soru: ')</code> fonksiyonu kullanılır. Kullanıcının girdiği değer bir değişkene kaydedilir (ör. <code>ad = input('Adınız: ')</code>). Dikkat edilmesi gereken en önemli nokta: <code>input()</code> kullanıcı sayı bile yazsa sonucu her zaman metin (<code>str</code>) olarak döndürür.",
      "theoryCode": "ad = input('Adınız: ')\nprint(f'Merhaba {ad}')",
      "task": "1. <code>ad = input('Adınız: ')</code> satırıyla kullanıcıdan adını alın.<br>2. <code>print(f'Merhaba {ad}')</code> ile kişiselleştirilmiş selam yazdırın.",
      "expectedOutput": "Merhaba Deniz",
      "quiz": {
        "question": "input() fonksiyonu kullanıcıdan aldığı veriyi daima hangi tipte döndürür?",
        "options": [
          "int",
          "str (metin)",
          "otomatik tip"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: input() ile ad alıp ekrana f-string ile selam yazdırın.\n",
      "mustInclude": [
        "input(",
        "print"
      ],
      "errorMsg": "Kullanıcıdan girdi alan işlev ile çıktı yazdırma adımının ikisini de tamamlayın.",
      "isMiniProject": false
    },
    {
      "id": 5,
      "lang": "Python",
      "unit": 1,
      "title": "5. Tip Dönüşümleri (int, str, float)",
      "desc": "Metin ve sayı türleri arasında çevrim.",
      "theory": "<code>input()</code> gibi kaynaklardan gelen sayılar metin (<code>'50'</code>) halindedir ve doğrudan matematik işlemine sokulursa çarpma veya toplamada beklenmedik sonuçlar verir. Metni tam sayıya çevirmek için <code>int()</code>, ondalıklı sayıya çevirmek için <code>float()</code>, sayıyı yazıya çevirmek için <code>str()</code> kullanılır. Ayrıca Python'da metin ile sayıyı doğrudan <code>+</code> ile toplayamazsınız (<code>TypeError</code> verir); sayıyı önce <code>str()</code> ile metne çevirmelisiniz.",
      "theoryCode": "sayi = int('50')\nprint(sayi * 2)",
      "task": "1. <code>sayi = int('50')</code> satırıyla metni tam sayıya çevirin.<br>2. <code>print(sayi * 2)</code> ile sonucu ekrana yazdırın.",
      "expectedOutput": "100",
      "quiz": {
        "question": "'100' metnini matematiksel işlem yapabilmek için tam sayıya çeviren fonksiyon nedir?",
        "options": [
          "toInt()",
          "int()",
          "parse()"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: '50' metnini int() ile sayıya çevirip 2 ile çarparak yazdırın.\n",
      "mustInclude": [
        "int(",
        "print"
      ],
      "errorMsg": "Metin veya sayıyı tam sayı tipine çeviren dönüşüm fonksiyonunu ve yazdırma adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 6,
      "lang": "Python",
      "unit": 1,
      "title": "6. Matematiksel & Karşılaştırma Operatörleri",
      "desc": "+, -, *, /, //, % ve ==, !=",
      "theory": "Python'da dört işlem dışında tam sayı bölmesi için <code>//</code>, bölmeden kalanı (mod) bulmak için <code>%</code> ve üs almak için <code>**</code> kullanılır. İki değerin eşit olup olmadığını sormak için tek <code>=</code> değil çift <code>==</code> (eşit değildir için <code>!=</code>) kullanılır. Tek <code>=</code> yalnızca değişkene değer atamak içindir.",
      "theoryCode": "a = 15\nb = 4\nkalan = a % b\nprint(f'Kalan: {kalan}')",
      "task": "1. <code>a = 15</code> ve <code>b = 4</code> değişkenlerini kullanın.<br>2. <code>%</code> operatörü ile kalanı hesaplayıp <code>print(f'Kalan: {kalan}')</code> şeklinde yazdırın.",
      "expectedOutput": "Kalan: 3",
      "quiz": {
        "question": "Bölme işleminde kalanı (mod) veren Python operatörü hangisidir?",
        "options": [
          "//",
          "%",
          "**"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: a ve b sayılarının bölümünden kalanı % ile hesaplayıp yazdırın.\na = 15\nb = 4\n",
      "mustInclude": [
        "%",
        "print"
      ],
      "errorMsg": "Bölmeden kalanı hesaplayan aritmetik operatörü ve ekrana yazdırma çağrısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 7,
      "lang": "Python",
      "unit": 1,
      "title": "7. if / elif / else Karar Blokları",
      "desc": "Koşula göre akış yönlendirme.",
      "theory": "Programın farklı durumlara göre farklı kararlar vermesini <code>if</code>, <code>elif</code> (değilse eğer) ve <code>else</code> bloklarıyla sağlarız. Her koşul satırının sonuna mutlaka iki nokta üst üste (<code>:</code>) konur ve altında çalışacak kodlar <strong>4 boşluk girintili (Indentation)</strong> yazılır. Python'da girintiyi unutursanız <code>IndentationError</code> alırsınız.",
      "theoryCode": "puan = 85\nif puan >= 50:\n    print('Geçti')\nelse:\n    print('Kaldı')",
      "task": "1. <code>puan = 85</code> değişkenini tanımlayın.<br>2. <code>if puan &gt;= 50:</code> koşulunda <code>'Geçti'</code>, <code>else:</code> durumunda <code>'Kaldı'</code> yazdırın (4 boşluk girintiyi unutmayın).",
      "expectedOutput": "Geçti",
      "quiz": {
        "question": "Python'da 'değilse eğer' anlamına gelen koşul anahtar kelimesi hangisidir?",
        "options": [
          "else if",
          "elif",
          "elseif"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: puan değişkenine göre Geçti/Kaldı yazdıran if-else bloğunu kurun.\npuan = 85\n",
      "mustInclude": [
        "if",
        "print"
      ],
      "errorMsg": "Koşullu karar ve alternatif blokların iki nokta üst üste ile girintili yazıldığından emin olun.",
      "isMiniProject": false
    },
    {
      "id": 8,
      "lang": "Python",
      "unit": 1,
      "title": "8. Mantıksal Operatörler (and, or, not)",
      "desc": "Birden fazla şartı birleştirme.",
      "theory": "Gerçek projelerde tek bir şart yetmez; örneğin araç kullanabilmek için hem yaşın 18'den büyük olması <strong>hem de</strong> ehliyetin olması gerekir. Python'da iki şartın da doğru olması için <code>and</code>, en az birinin doğru olması için <code>or</code>, şartın tersini almak için <code>not</code> kullanılır. JavaScript veya C#'taki <code>&amp;&amp;</code> / <code>||</code> işaretleri Python'da geçersizdir.",
      "theoryCode": "yas = 20\nehliyet = True\nif yas >= 18 and ehliyet:\n    print('Sürebilir')",
      "task": "1. <code>yas = 20</code> ve <code>ehliyet = True</code> değişkenlerini tanımlayın.<br>2. <code>if yas &gt;= 18 and ehliyet:</code> şartı ile ekrana <code>Sürebilir</code> yazdırın.",
      "expectedOutput": "Sürebilir",
      "quiz": {
        "question": "Her iki şartın da aynı anda doğru olmasını zorunlu kılan Python operatörü nedir?",
        "options": [
          "and",
          "&&",
          "both"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: yas >= 18 and ehliyet şartını kontrol edip sonucu yazdırın.\nyas = 20\nehliyet = True\n",
      "mustInclude": [
        "and",
        "print"
      ],
      "errorMsg": "Birden fazla koşulu aynı anda birleştiren mantıksal bağlacı ve çıktı adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 9,
      "lang": "Python",
      "unit": 1,
      "title": "9. Yorum Satırları & PEP8 Temiz Kod",
      "desc": "Kodun okunabilirliğini ve dokümantasyonunu sağlama.",
      "theory": "Yazdığınız kodları aylar sonra kendiniz veya ekip arkadaşınız okuduğunda ne yaptığını anlaması için <code>#</code> işaretiyle <strong>yorum satırları</strong> ekleriz. Python, <code>#</code> ile başlayan kısımları çalıştırmaz; yalnızca geliştiriciler için not olarak görür. PEP8 standardına göre değişken isimleri <code>kullanici_adi</code> gibi küçük harf ve alt tireyle (snake_case) yazılmalıdır.",
      "theoryCode": "# Kullanıcı durum mesajı tanımlanıyor\nmesaj = 'Kod temiz ve hazır'\nprint(mesaj)",
      "task": "1. <code>#</code> işaretiyle kendi açıklama yorum satırınızı yazın.<br>2. Altına snake_case bir değişken (<code>mesaj = 'Kod temiz ve hazır'</code>) tanımlayıp <code>print(mesaj)</code> ile yazdırın.",
      "expectedOutput": "Kod temiz ve hazır",
      "quiz": {
        "question": "Python'da tek satırlık yorum başlatmak için hangi karakter kullanılır?",
        "options": [
          "//",
          "/*",
          "#"
        ],
        "correctIndex": 2
      },
      "initialCode": "# GÖREV: Alt satıra kendi # yorumunuzu, temiz isimli değişkeni ve print() çıktısını yazın.\n",
      "mustInclude": [
        "#",
        "print"
      ],
      "errorMsg": "Görev açıklamasından ayrı kendi açıklayıcı yorum satırınızı ekleyip çıktı ürettiğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 10,
      "lang": "Python",
      "unit": 1,
      "title": "10. MİNİ PROJE: Akıllı Bilet Fiyat Hesaplayıcı",
      "desc": "1. Bölüm temel mantık & karar entegrasyonu.",
      "theory": "Tebrikler! 1. Bölümü bitirdin. Şimdi öğrendiğin değişken, matematiksel işlem, <code>if</code> koşulu ve <code>f-string</code> becerilerini birleştirerek gerçek bir sinema/müze bilet fiyat hesaplayıcısı yazacaksın.",
      "theoryCode": "# İpucu: yas < 18 şartını kontrol edip bilet_fiyati değişkenini yarıya düşürün ve f-string ile yazdırın.",
      "quiz": {
        "question": "Python'da if/else bloklarının sınırını ve kapsamını ne belirler?",
        "options": [
          "Süslü parantezler {}",
          "Girintileme (Indentation)",
          "Noktalı virgül ;"
        ],
        "correctIndex": 1
      },
      "initialCode": "# 🎫 10. MİNİ PROJE: Akıllı Bilet Fiyat Hesaplayıcı\nyas = 16\nbilet_fiyati = 100\n\n# GÖREV: Eğer yaş 18'den küçükse bilet fiyatını yarıya düşürün ve f-string ile yazdırın:\n",
      "mustInclude": [
        "if",
        "print"
      ],
      "errorMsg": "Yaşa bağlı indirim koşuluyla bilet fiyatını güncelleyip biçimlendirilmiş metinle ekrana yazdırın.",
      "isMiniProject": true,
      "task": "1. <code>yas = 16</code> ve <code>bilet_fiyati = 100</code> değişkenlerini kullanın.<br>2. <code>if yas &lt; 18:</code> şartı içinde bilet fiyatını %50 indirimle güncelleyin.<br>3. <code>print(f'Ödenecek Tutar: {bilet_fiyati} TL')</code> çıktısını üretin.",
      "expectedOutput": "Ödenecek Tutar: 50 TL"
    },
    {
      "id": 11,
      "lang": "Python",
      "unit": 2,
      "title": "11. String Metotları & Dilimleme",
      "desc": "Metin temizleme, parçalama ve bölme.",
      "theory": "Projelerde kullanıcıdan veya veritabanından gelen metinlerin başında boşluk veya büyük-küçük harf karmaşası olabilir. <code>.strip()</code> baştaki/sondaki boşlukları siler, <code>.lower()</code> küçük harfe çevirir, <code>.upper()</code> büyütür ve <code>.split()</code> kelimelere böler. Ayrıca <code>metin[0:6]</code> dilimlemesiyle metnin belirli bir parçasını alabilirsiniz.",
      "theoryCode": "ham_veri = '  Python Programlama  '\ntemiz = ham_veri.strip().lower()\nprint(temiz[0:6])",
      "task": "1. <code>ham_veri = '  Python Programlama  '</code> metnini <code>.strip().lower()</code> ile temizleyin.<br>2. İlk 6 karakterini dilimleyip (<code>[0:6]</code>) <code>print()</code> ile yazdırın.",
      "expectedOutput": "python",
      "quiz": {
        "question": "Bir metnin başındaki ve sonundaki gereksiz boşlukları temizleyen Python metodu hangisidir?",
        "options": [
          ".clean()",
          ".strip()",
          ".trimSpace()"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: ham_veri metnini strip() ve lower() ile temizleyip ilk 6 karakterini yazdırın.\nham_veri = '  Python Programlama  '\n",
      "mustInclude": [
        "strip",
        "print"
      ],
      "errorMsg": "Metnin başındaki ve sonundaki boşlukları temizleyen metodu uygulayıp sonucu yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 12,
      "lang": "Python",
      "unit": 2,
      "title": "12. Listeler (Lists) & Metotları",
      "desc": "Sıralı ve değiştirilebilir veri koleksiyonları.",
      "theory": "Birden fazla veriyi tek bir değişkende sırayla saklamak için köşeli parantez <code>[...]</code> ile <strong>liste</strong> oluştururuz (ör. sepet ürünleri veya görev listesi). Listeler sonradan değiştirilebilir: sonuna eleman eklemek için <code>.append()</code>, sondan çıkarmak için <code>.pop()</code>, silmek için <code>.remove()</code> kullanılır.",
      "theoryCode": "diller = ['Python', 'HTML']\ndiller.append('C#')\nprint(diller)",
      "task": "1. <code>diller = ['Python', 'HTML']</code> listesini tanımlayın.<br>2. <code>diller.append('C#')</code> ile yeni elemanı ekleyip listeyi <code>print()</code> ile yazdırın.",
      "expectedOutput": "['Python', 'HTML', 'C#']",
      "quiz": {
        "question": "Bir listenin sonuna yeni bir eleman eklemek için hangi metot kullanılır?",
        "options": [
          "add()",
          "append()",
          "push()"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: diller listesine append() ile 'C#' ekleyip print() ile yazdırın.\ndiller = ['Python', 'HTML']\n",
      "mustInclude": [
        "append",
        "print"
      ],
      "errorMsg": "Listenin sonuna yeni öğe ekleyen metodu kullanıp güncel listeyi ekrana yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 13,
      "lang": "Python",
      "unit": 2,
      "title": "13. Liste İndeksleme, Dilimleme & Sıralama",
      "desc": "Eleman seçme, parça alma ve .sort().",
      "theory": "Python'da liste elemanları <strong>0'dan başlayarak</strong> numaralandırılır: <code>liste[0]</code> ilk elemanı, <code>liste[-1]</code> ise sondaki elemanı verir. Belirli bir aralığı almak için <code>liste[0:2]</code> dilimlemesi, eleman sayısını öğrenmek için <code>len(liste)</code>, listeyi sıralamak için ise <code>liste.sort()</code> kullanılır.",
      "theoryCode": "diller = ['Python', 'SQL', 'CSS']\nprint(diller[0:2])",
      "task": "1. <code>diller = ['Python', 'SQL', 'CSS']</code> listesini tanımlayın.<br>2. <code>print(diller[0:2])</code> ile ilk iki elemanı ekrana yazdırın.",
      "expectedOutput": "['Python', 'SQL']",
      "quiz": {
        "question": "Python'da bir listenin ilk elemanına erişmek için hangi indeks numarası yazılır?",
        "options": [
          "1",
          "0",
          "-1"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: diller listesinden ilk iki elemanı [0:2] dilimlemesi ile yazdırın.\ndiller = ['Python', 'SQL', 'CSS']\n",
      "mustInclude": [
        ":",
        "print"
      ],
      "errorMsg": "Listenin başlangıç ve bitiş indeks aralığını alan dilimleme yapısını kullanıp yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 14,
      "lang": "Python",
      "unit": 2,
      "title": "14. Demetler (Tuples) & Sabit Veriler",
      "desc": "Değiştirilemeyen güvenli koleksiyonlar.",
      "theory": "Normal parantez <code>(...)</code> ile tanımlanan <strong>demetler (tuple)</strong>, listelere çok benzer ancak oluşturulduktan sonra elemanları değiştirilemez (immutable). Harita koordinatları, sabit ayarlar veya RGB renk kodları gibi program boyunca bozulmasını istemediğimiz verilerde güvenli bir seçenek olarak kullanılır.",
      "theoryCode": "koordinat = (41.0, 29.0)\nprint(koordinat[0])",
      "task": "1. <code>koordinat = (41.0, 29.0)</code> demetini tanımlayın.<br>2. İlk elemanı <code>print(koordinat[0])</code> ile yazdırın.",
      "expectedOutput": "41",
      "quiz": {
        "question": "Tuple (demet) veri yapısını listeden ayıran en belirgin özellik nedir?",
        "options": [
          "Değiştirilemez (Immutable) olması",
          "Sadece sayı tutması",
          "İndeksle erişilememesi"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Parantez () ile bir koordinat demeti tanımlayıp ilk elemanını yazdırın.\n",
      "mustInclude": [
        "(",
        "print"
      ],
      "errorMsg": "Değiştirilemeyen sıralı demet koleksiyonu oluşturup indeksle elemana erişerek yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 15,
      "lang": "Python",
      "unit": 2,
      "title": "15. Kümeler (Sets) & Benzersizlik",
      "desc": "Tekrarsız eleman koleksiyonları.",
      "theory": "Süslü parantez <code>{1, 2, 3}</code> ile oluşturulan <strong>kümeler (set)</strong>, içinde aynı elemanı asla iki kez tutmaz. Bir kullanıcı listesindeki veya etiket havuzundaki tekrar eden (mükerrer) kayıtları tek hamlede temizlemek ve kaç farklı değer kaldığını bulmak için <code>set()</code> çok pratiktir.",
      "theoryCode": "sayilar = {1, 2, 2, 3}\nprint(len(sayilar))",
      "task": "1. İçinde tekrar eden sayı bulunan <code>sayilar = {1, 2, 2, 3}</code> kümesini tanımlayın.<br>2. Tekrarsız eleman sayısını <code>print(len(sayilar))</code> ile yazdırın.",
      "expectedOutput": "3",
      "quiz": {
        "question": "Tekrarlayan (mükerrer) elemanları otomatik olarak eleyen Python veri yapısı hangisidir?",
        "options": [
          "list",
          "set",
          "tuple"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Tekrar eden değerler içeren bir set tanımlayıp len() ile sayısını yazdırın.\n",
      "mustInclude": [
        "{",
        "len(",
        "print"
      ],
      "errorMsg": "Tekrarsız elemanlardan oluşan küme koleksiyonu kurup eleman sayısını ekrana yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 16,
      "lang": "Python",
      "unit": 2,
      "title": "16. Sözlükler (Dictionaries)",
      "desc": "Anahtar-Değer (Key-Value) eşleşmeleri.",
      "theory": "Gerçek projelerde bir kullanıcı, ürün veya API cevabı gibi alanlı verileri tutmak için <strong>sözlük (dict)</strong> kullanırız: <code>ogrenci = {'ad': 'Deniz', 'puan': 95}</code>. Sıra numarası yerine anlamlı anahtar isimleriyle (<code>ogrenci['ad']</code>) doğrudan veriye ulaşır ve değerleri kolayca güncelleyebiliriz.",
      "theoryCode": "ogrenci = {'ad': 'Deniz', 'puan': 95}\nprint(ogrenci['ad'], ogrenci['puan'])",
      "task": "1. <code>ogrenci = {'ad': 'Deniz', 'puan': 95}</code> sözlüğünü oluşturun.<br>2. <code>ogrenci['ad']</code> ve <code>ogrenci['puan']</code> değerlerini <code>print()</code> ile yan yana yazdırın.",
      "expectedOutput": "Deniz 95",
      "quiz": {
        "question": "Sözlükte (dict) bir anahtarın değerine ulaşmak için doğru yazım hangisidir?",
        "options": [
          "ogrenci['ad']",
          "ogrenci(ad)",
          "ogrenci->ad"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: 'ad' ve 'puan' anahtarlı ogrenci sözlüğü oluşturup değerlerini yazdırın.\n",
      "mustInclude": [
        "{",
        ":",
        "print"
      ],
      "errorMsg": "Anahtar-değer eşleşmeli bir sözlük oluşturup seçili değeri ekrana yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 17,
      "lang": "Python",
      "unit": 2,
      "title": "17. for Döngüsü & range()",
      "desc": "Listeler ve sayı aralıkları üzerinde gezinme.",
      "theory": "Aynı işlemi 100 kez kopyalamak yerine <strong>for döngüsü</strong> kullanırız. Bir listedeki her eleman üzerinde gezinmek için <code>for eleman in liste:</code>, belirli bir sayı aralığında dönmek için ise <code>for i in range(1, 4):</code> yazarız. Dikkat: <code>range(1, 4)</code> son sayıyı dahil etmez, yani <code>1, 2, 3</code> üretir.",
      "theoryCode": "for i in range(1, 4):\n    print(i)",
      "task": "1. <code>for i in range(1, 4):</code> döngüsünü kurun.<br>2. Girinti içinde <code>print(i)</code> yazarak 1'den 3'e kadar sayıları alt alta yazdırın.",
      "expectedOutput": "1\n2\n3",
      "quiz": {
        "question": "Python'da range(1, 5) ifadesi hangi sayıları üretir?",
        "options": [
          "1, 2, 3, 4, 5",
          "1, 2, 3, 4",
          "0, 1, 2, 3, 4"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: range(1, 4) üzerinde for döngüsü kurup her sayıyı yazdırın.\n",
      "mustInclude": [
        "for",
        "range",
        "print"
      ],
      "errorMsg": "Belirli sayı aralığında dönen yineleme döngüsü içinde girintili yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 18,
      "lang": "Python",
      "unit": 2,
      "title": "18. while Döngüsü",
      "desc": "Koşul doğru olduğu sürece tekrarlama.",
      "theory": "Kaç tur döneceği baştan belli olmayan durumlarda (ör. kullanıcı doğru şifreyi girene kadar veya sayaç hedefe ulaşana kadar) <code>while kosul:</code> döngüsü kullanılır. Döngünün sonsuz döngüye girip programı kilitlememesi için koşul değişkenini (ör. <code>sayac += 1</code>) döngü içinde mutlaka güncellemelisiniz.",
      "theoryCode": "sayac = 0\nwhile sayac < 3:\n    print(sayac)\n    sayac += 1",
      "task": "1. <code>sayac = 0</code> başlatın.<br>2. <code>while sayac &lt; 3:</code> içinde önce <code>print(sayac)</code> yapın, ardından <code>sayac += 1</code> ile sayacı artırın.",
      "expectedOutput": "0\n1\n2",
      "quiz": {
        "question": "while döngüsünün sonsuz döngüye girmesini önlemek için ne yapılmalıdır?",
        "options": [
          "Şart değişkeni döngü içinde güncellenmelidir",
          "range() yazılmalıdır",
          "break kullanmak yasaktır"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: sayac = 0 başlatıp 3'ten küçükken yazdıran while döngüsünü kurun.\nsayac = 0\n",
      "mustInclude": [
        "while",
        "print"
      ],
      "errorMsg": "Koşula bağlı döngü içinde sayaç değişkenini güncellediğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 19,
      "lang": "Python",
      "unit": 2,
      "title": "19. break, continue & pass",
      "desc": "Döngü akışını durdurma ve atlama.",
      "theory": "Döngüler çalışırken akışı içeriden kontrol etmemiz gerekir: <code>break</code> aradığımız kaydı bulduğumuzda döngüyü tamamen durdurup çıkar, <code>continue</code> o turu atlayıp sonraki tura geçer, <code>pass</code> ise henüz doldurmadığımız boş bloklarda hata almamak için yer tutucu görevi görür.",
      "theoryCode": "for i in range(5):\n    if i == 3:\n        break\n    print(i)",
      "task": "1. <code>for i in range(5):</code> döngüsünü açın.<br>2. <code>if i == 3:</code> şartında <code>break</code> ile döngüyü kırın, diğer sayıları <code>print(i)</code> ile yazdırın.",
      "expectedOutput": "0\n1\n2",
      "quiz": {
        "question": "Çalışan bir döngüyü bulunduğu noktada tamamen kırıp sonlandıran komut nedir?",
        "options": [
          "stop",
          "break",
          "exit"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: 0..4 aralığında dönen for döngüsünü i == 3 olduğunda break ile durdurun.\n",
      "mustInclude": [
        "for",
        "break",
        "print"
      ],
      "errorMsg": "Döngü içinde şart sağlandığında akışı sonlandıran kontrol komutunu ekleyin.",
      "isMiniProject": false
    },
    {
      "id": 20,
      "lang": "Python",
      "unit": 2,
      "title": "20. MİNİ PROJE: Öğrenci Not & Performans Sistemi",
      "desc": "2. Bölüm liste & döngü entegrasyonu.",
      "theory": "Harika gidiyorsun! 2. Bölümü bitirdin. Şimdi liste, <code>for</code> döngüsü, <code>len()</code> ve Python bölmesini birleştirerek bir sınıfın not ortalamasını hesaplayan gerçek bir hesaplama modülü yazacaksın.",
      "theoryCode": "# İpucu: toplam = 0 başlatın, for döngüsüyle notlar listesindeki değerleri toplayın ve len(notlar) değerine bölün.",
      "quiz": {
        "question": "Python'da bir listenin toplam eleman sayısını öğrenmek için hangi fonksiyon kullanılır?",
        "options": [
          "count()",
          "size()",
          "len()"
        ],
        "correctIndex": 2
      },
      "initialCode": "# 📊 20. MİNİ PROJE: Öğrenci Not & Performans Sistemi\nnotlar = [85, 90, 78, 95]\n\n# GÖREV: for döngüsüyle tüm notları toplayın, ortalamayı hesaplayıp yazdırın:\n",
      "mustInclude": [
        "for",
        "print"
      ],
      "errorMsg": "Not listesini döngüyle toplayıp eleman sayısına bölerek ortalamayı ekrana yazdırın.",
      "isMiniProject": true,
      "task": "1. <code>notlar = [85, 90, 78, 95]</code> listesini kullanın.<br>2. <code>for n in notlar:</code> döngüsüyle tüm notları bir toplam değişkeninde biriktirin.<br>3. <code>ortalama = toplam / len(notlar)</code> hesaplayıp <code>print(f'Ortalama: {ortalama}')</code> yazdırın.",
      "expectedOutput": "Ortalama: 87.0"
    },
    {
      "id": 21,
      "lang": "Python",
      "unit": 3,
      "title": "21. def ile Fonksiyon Tanımlama & return",
      "desc": "Tekrar kullanılabilir kod blokları oluşturma.",
      "theory": "Büyük projelerde aynı kodu tekrar tekrar yazmak yerine <code>def fonksiyon_adi(parametreler):</code> ile kendi fonksiyonlarımızı tanımlarız. <code>print()</code> yalnızca ekrana yazı gösterir; <code>return</code> ise hesaplanan sonucu çağrıldığı yere gerçek veri olarak geri döndürür ve başka hesaplarda kullanılabilmesini sağlar.",
      "theoryCode": "def topla(a, b):\n    return a + b\n\nsonuc = topla(3, 5)\nprint(sonuc)",
      "task": "1. İki sayı alıp toplamını <code>return a + b</code> ile döndüren <code>def topla(a, b):</code> fonksiyonunu yazın.<br>2. Fonksiyonu <code>topla(3, 5)</code> ile çağırıp sonucu <code>print()</code> ile yazdırın.",
      "expectedOutput": "8",
      "quiz": {
        "question": "Python'da fonksiyon tanımlamak için satır başında hangi anahtar kelime kullanılır?",
        "options": [
          "function",
          "def",
          "func"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: İki sayıyı toplayıp return ile döndüren topla() fonksiyonunu yazın ve çağırın.\n",
      "mustInclude": [
        "def",
        "return",
        "print"
      ],
      "errorMsg": "Parametreli fonksiyon tanımlayıp hesaplanan değeri geri döndürerek ekrana yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 22,
      "lang": "Python",
      "unit": 3,
      "title": "22. Varsayılan Parametreler & *args",
      "desc": "Esnek ve opsiyonel parametreli fonksiyonlar.",
      "theory": "Fonksiyon çağrılırken her parametrenin gönderilmesi zorunlu olmayabilir: <code>def selamla(ad='Gezgin'):</code> yazdığımızda argüman verilmezse Python otomatik olarak <code>'Gezgin'</code> değerini kullanır. Kaç tane argüman geleceği belirsizse <code>*args</code> kullanarak sınırsız sayıyı tek demet olarak karşılayabilirsiniz.",
      "theoryCode": "def selamla(ad='Gezgin'):\n    return f'Merhaba {ad}'\n\nprint(selamla())",
      "task": "1. <code>def selamla(ad='Gezgin'):</code> fonksiyonunu <code>return f'Merhaba {ad}'</code> döndürecek şekilde yazın.<br>2. Parametresiz <code>print(selamla())</code> çağrısıyla varsayılan çıktıyı görün.",
      "expectedOutput": "Merhaba Gezgin",
      "quiz": {
        "question": "Fonksiyona değer gönderilmediğinde otomatik olarak kullanılan parametre değerine ne denir?",
        "options": [
          "Varsayılan (Default) Argüman",
          "Global Değişken",
          "Sabit Alan"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: ad='Gezgin' varsayılan parametreli selamla() fonksiyonunu tanımlayıp çağırın.\n",
      "mustInclude": [
        "def",
        "return",
        "print"
      ],
      "errorMsg": "Parametresiz çağrılarda varsayılan değer kullanabilen fonksiyon yazıp sonucunu yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 23,
      "lang": "Python",
      "unit": 3,
      "title": "23. Değişken Kapsamı (Local & Global Scope)",
      "desc": "Fonksiyon içi ve dışı değişkenlerin yaşam alanı.",
      "theory": "Bir fonksiyonun içinde tanımlanan değişken (<strong>Local Scope</strong>) yalnızca o fonksiyon çalışırken yaşar ve dışarıdan görülmez. Fonksiyon dışındaki ana alanda tanımlanan değişkenler ise <strong>Global Scope</strong>'tur; okunabilir ama içinden değiştirilmek istenirse <code>global</code> kelimesi gerekir. Projelerde temiz tasarım için değerleri <code>global</code> yerine <code>return</code> ile taşımak tercih edilir.",
      "theoryCode": "puan_global = 10\ndef artir(deger):\n    yeni_puan = deger + 10\n    return yeni_puan\n\nprint(artir(puan_global))",
      "task": "1. Dışarıda <code>puan_global = 10</code> tanımlayın.<br>2. Parametre olarak alıp <code>+ 10</code> ekleyen bir fonksiyon yazın ve dönen değeri <code>print()</code> ile yazdırın.",
      "expectedOutput": "20",
      "quiz": {
        "question": "Bir fonksiyonun içinde tanımlanan değişkene dışarıdan neden doğrudan erişilemez?",
        "options": [
          "Yerel kapsamda (Local Scope) olduğu için",
          "Python metinleri gizlediği için",
          "Yalnızca sayılar global olduğu için"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Global bir değişkeni fonksiyona parametre verip yeni değeri return ile yazdırın.\npuan_global = 10\n",
      "mustInclude": [
        "def",
        "return",
        "print"
      ],
      "errorMsg": "Dışarıdaki veriyi parametreyle fonksiyona taşıyıp dönen değeri ekrana yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 24,
      "lang": "Python",
      "unit": 3,
      "title": "24. Liste Üreteçleri (List Comprehension)",
      "desc": "Tek satırda yeni ve filtrelenmiş liste üretme.",
      "theory": "Gerçek Python projelerinde bir listeyi dönüştürmek veya filtrelemek için uzun <code>for</code> blokları yerine <strong>List Comprehension</strong> yazılır: <code>[x * 2 for x in sayilar]</code>. Sonuna <code>if x &gt; 2</code> ekleyerek tek satırda hem filtreleyip hem yeni bir liste üretebilirsiniz.",
      "theoryCode": "sayilar = [1, 2, 3, 4]\nikikat = [x * 2 for x in sayilar]\nprint(ikikat)",
      "task": "1. <code>sayilar = [1, 2, 3, 4]</code> listesini tanımlayın.<br>2. <code>[x * 2 for x in sayilar]</code> üreteci ile iki katları listesini oluşturup <code>print()</code> ile yazdırın.",
      "expectedOutput": "[2, 4, 6, 8]",
      "quiz": {
        "question": "[x * 2 for x in [1, 2, 3]] ifadesi çalıştırıldığında hangi listeyi üretir?",
        "options": [
          "[1, 2, 3]",
          "[2, 4, 6]",
          "[1, 4, 9]"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: List comprehension ile sayilar elemanlarının 2 katını içeren liste üretip yazdırın.\nsayilar = [1, 2, 3, 4]\n",
      "mustInclude": [
        "for",
        "[",
        "print"
      ],
      "errorMsg": "Tek satırda mevcut listeden yeni liste üreten kapsamlı yapı sözdizimini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 25,
      "lang": "Python",
      "unit": 3,
      "title": "25. Lambda, map & filter",
      "desc": "Tek satırlık anonim fonksiyonlar ve veri süzme.",
      "theory": "<code>def</code> ile isim vermeye gerek olmayan kısa tek satırlık işlemler için <code>lambda parametre: ifade</code> kullanılır. <code>filter(lambda x: x % 2 == 0, liste)</code> şartı sağlayan elemanları süzerken, <code>map()</code> her elemana aynı dönüşümü uygular. Sonucu liste olarak görmek için <code>list(...)</code> içine alırız.",
      "theoryCode": "ciftler = list(filter(lambda x: x % 2 == 0, [1, 2, 3, 4]))\nprint(ciftler)",
      "task": "1. <code>filter(lambda x: x % 2 == 0, [1, 2, 3, 4])</code> ile çift sayıları süzüp <code>list()</code> içine alın.<br>2. Sonucu <code>print(ciftler)</code> ile yazdırın.",
      "expectedOutput": "[2, 4]",
      "quiz": {
        "question": "Python'da tek satırlık isimsiz (anonim) fonksiyon tanımlamak için hangi anahtar kelime kullanılır?",
        "options": [
          "anon",
          "lambda",
          "inline"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: filter ve lambda kullanarak [1, 2, 3, 4] içindeki çift sayıları yazdırın.\n",
      "mustInclude": [
        "lambda",
        "filter",
        "print"
      ],
      "errorMsg": "İsimsiz tek satırlık fonksiyon ile liste süzme işlevini birlikte uygulayıp yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 26,
      "lang": "Python",
      "unit": 3,
      "title": "26. Sözlük Listeleri ile Veri Modelleme",
      "desc": "API ve veritabanı kayıtlarını (JSON benzeri) işleme.",
      "theory": "Gerçek uygulamalarda kullanıcılar, ürünler veya siparişler <strong>sözlüklerden oluşan listeler</strong> (<code>[{'ad': 'Kalem', 'fiyat': 25}, ...]</code>) olarak gelir. Bir <code>for u in urunler:</code> döngüsü içinde <code>u['ad']</code> ve <code>u['fiyat']</code> alanlarına ulaşarak raporlar üretebilirsiniz.",
      "theoryCode": "urunler = [{'ad': 'Kalem', 'fiyat': 25}, {'ad': 'Defter', 'fiyat': 60}]\nfor u in urunler:\n    print(f\"{u['ad']}: {u['fiyat']} TL\")",
      "task": "1. <code>urunler</code> listesinde <code>Kalem</code> (25) ve <code>Defter</code> (60) sözlüklerini tanımlayın.<br>2. <code>for</code> döngüsü ile her ürünü <code>Ad: Fiyat TL</code> biçiminde yazdırın.",
      "expectedOutput": "Kalem: 25 TL\nDefter: 60 TL",
      "quiz": {
        "question": "urunler = [{'ad': 'Kalem', 'fiyat': 25}] listesinde ilk ürünün fiyatına nasıl ulaşılır?",
        "options": [
          "urunler[0]['fiyat']",
          "urunler['fiyat'][0]",
          "urunler.0.fiyat"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Sözlük listesi üzerinde for döngüsüyle ürünleri 'Ad: Fiyat TL' olarak yazdırın.\nurunler = [{'ad': 'Kalem', 'fiyat': 25}, {'ad': 'Defter', 'fiyat': 60}]\n",
      "mustInclude": [
        "for",
        "print"
      ],
      "errorMsg": "Sözlükler içeren liste üzerinde döngü kurup her kaydın değerlerini yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 27,
      "lang": "Python",
      "unit": 3,
      "title": "27. try / except / finally Hata Yönetimi",
      "desc": "Programın çökmesini engelleyen güvenli bloklar.",
      "theory": "Kullanıcının hatalı veri girmesi veya sıfıra bölme gibi beklenmedik durumlarda programın çökmemesi için riskli kodu <code>try:</code> bloğuna yazarız. Hata oluştuğunda akış <code>except:</code> bloğuna atlar ve kullanıcıya anlamlı bir mesaj gösterir; <code>finally:</code> bloğu ise her durumda çalışır.",
      "theoryCode": "try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print('Sıfıra bölünemez')",
      "task": "1. <code>try:</code> bloğu içine <code>x = 10 / 0</code> işlemini yazın.<br>2. <code>except ZeroDivisionError:</code> bloğunda <code>'Sıfıra bölünemez'</code> mesajını yazdırın.",
      "expectedOutput": "Sıfıra bölünemez",
      "quiz": {
        "question": "Python'da try bloğunda oluşan çalışma zamanı hatasını yakalayan anahtar kelime nedir?",
        "options": [
          "catch",
          "except",
          "handle"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: try / except ZeroDivisionError ile sıfıra bölme hatasını yakalayıp mesaj yazdırın.\n",
      "mustInclude": [
        "try:",
        "except",
        "print"
      ],
      "errorMsg": "Olası hatayı yakalayıp uygulamanın çökmesini önleyen hata koruma bloklarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 28,
      "lang": "Python",
      "unit": 3,
      "title": "28. Dosya İşlemleri: with open()",
      "desc": "Kalıcı dosya yazma ve güvenli kapatma.",
      "theory": "Program kapansa bile verilerin saklanması için dosyalara okuma/yazma yaparız. <code>with open('log.txt', 'w') as f:</code> yapısı, blok bittiğinde dosyayı unutulsa bile otomatik olarak güvenli şekilde kapatır (<code>'w'</code> yazma, <code>'r'</code> okuma, <code>'a'</code> ekleme modudur).",
      "theoryCode": "with open('log.txt', 'w') as f:\n    f.write('Sistem aktif')\nprint('Dosya yazıldı')",
      "task": "1. <code>with open('log.txt', 'w') as f:</code> bloğunda <code>f.write('Sistem aktif')</code> çalıştırın.<br>2. Alt satırda <code>print('Dosya yazıldı')</code> ile işlemi onaylayın.",
      "expectedOutput": "Dosya yazıldı",
      "quiz": {
        "question": "Dosya ile işlem bittiğinde bellek sızıntısı olmaması için dosyayı otomatik kapatan yapı hangisidir?",
        "options": [
          "with open()",
          "file.autoClose()",
          "safe_open()"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: with open() kullanarak log.txt dosyasına 'Sistem aktif' yazın ve onay mesajı basın.\n",
      "mustInclude": [
        "with open",
        "print"
      ],
      "errorMsg": "Dosyayı güvenli açıp otomatik kapatan bağlam bloğuyla yazma ve okuma işlemini tamamlayın.",
      "isMiniProject": false
    },
    {
      "id": 29,
      "lang": "Python",
      "unit": 3,
      "title": "29. Modüller & import",
      "desc": "Python standart kütüphanesini kullanma.",
      "theory": "Her matematiksel veya teknik fonksiyonu sıfırdan yazmamıza gerek yoktur. Python'ın hazır kütüphanelerini <code>import math</code> komutuyla projemize dahil eder ve <code>math.sqrt(16)</code> gibi fonksiyonları doğrudan çağırabiliriz. Tek bir fonksiyon için <code>from math import sqrt</code> da kullanılabilir.",
      "theoryCode": "import math\nprint(math.sqrt(16))",
      "task": "1. <code>import math</code> komutuyla matematik modülünü projeye dahil edin.<br>2. <code>print(math.sqrt(16))</code> ile 16'nın karekökünü ekrana yazdırın.",
      "expectedOutput": "4.0",
      "quiz": {
        "question": "Python'da harici veya standart bir modülü projeye dahil etmek için hangi komut kullanılır?",
        "options": [
          "include",
          "import",
          "using"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: math modülünü import edin ve math.sqrt(16) sonucunu yazdırın.\n",
      "mustInclude": [
        "import",
        "print"
      ],
      "errorMsg": "İlgili kütüphane modülünü içe aktarıp fonksiyonunu çağırarak sonucu yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 30,
      "lang": "Python",
      "unit": 3,
      "title": "30. MİNİ PROJE: Kafe Sipariş & Fatura Hesaplayıcı",
      "desc": "3. Bölüm sözlük listesi, fonksiyon & indirim entegrasyonu.",
      "theory": "Tebrikler! 3. Bölümü bitirdin. Artık fonksiyonlar, sözlük listeleri ve döngülerle gerçek bir işletme problemi çözebilirsin: Sepetteki ürünlerin toplam tutarını hesaplayıp kasa faturası oluşturan bir fonksiyon yazacaksın.",
      "theoryCode": "# İpucu: def fatura_hesapla(sepet): içinde toplam = 0 başlatın, for ile adet * fiyat ekleyin.",
      "quiz": {
        "question": "Bir sözlük listesinde (sepet) her ürünün fiyatını adet ile çarpıp toplam almak için en temiz yapı hangisidir?",
        "options": [
          "def fonksiyonu içinde for döngüsüyle biriktirmek",
          "Her satırı tek tek elle yazmak",
          "Yalnızca set kullanmak"
        ],
        "correctIndex": 0
      },
      "initialCode": "# ☕ 30. MİNİ PROJE: Kafe Sipariş & Fatura Hesaplayıcı\nsepet = [\n    {'ad': 'Kahve', 'fiyat': 65, 'adet': 2},\n    {'ad': 'Sandviç', 'fiyat': 60, 'adet': 1}\n]\n\n# GÖREV: fatura_hesapla(sepet) fonksiyonunu yazıp toplam tutarı ekrana yazdırın:\n",
      "mustInclude": [
        "def",
        "for",
        "return",
        "print"
      ],
      "errorMsg": "Sepet öğelerini döngüyle toplayıp sonucu geri döndüren hesaplama fonksiyonunu yazıp çıktısını alın.",
      "isMiniProject": true,
      "task": "1. Verilen <code>sepet</code> sözlük listesini alan <code>def fatura_hesapla(sepet):</code> fonksiyonunu tanımlayın.<br>2. <code>for</code> döngüsü ile her kalemin <code>fiyat * adet</code> değerini toplayıp <code>return</code> ile döndürün.<br>3. <code>print(f'Toplam Tutar: {fatura_hesapla(sepet)} TL')</code> çıktısını üretin.",
      "expectedOutput": "Toplam Tutar: 190 TL"
    },
    {
      "id": 31,
      "lang": "Python",
      "unit": 4,
      "title": "31. Sınıflar (Class) & Nesneler (Object)",
      "desc": "Nesne Yönelimli Programlamanın (OOP) temeli.",
      "theory": "Büyük yazılım projelerinde gerçek dünyadaki varlıkları (kullanıcı, araç, sipariş) modellemek için <strong>Sınıf (class)</strong> adı verilen şablonlar oluştururuz. <code>class Araba:</code> taslağını tanımladıktan sonra <code>a1 = Araba()</code> diyerek bu taslaktan bağımsız nesneler üretebilirsiniz (Python'da <code>new</code> kelimesi gerekmez).",
      "theoryCode": "class Araba:\n    marka = 'Tesla'\n\na1 = Araba()\nprint(a1.marka)",
      "task": "1. İçinde <code>marka = 'Tesla'</code> özelliği bulunan <code>class Araba:</code> sınıfını yazın.<br>2. <code>a1 = Araba()</code> nesnesini üretip <code>print(a1.marka)</code> ile yazdırın.",
      "expectedOutput": "Tesla",
      "quiz": {
        "question": "Python'da yeni bir sınıf şablonu tanımlamak için hangi anahtar kelime kullanılır?",
        "options": [
          "object",
          "class",
          "struct"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Araba sınıfı tanımlayın, a1 nesnesi üretip markasını yazdırın.\n",
      "mustInclude": [
        "class",
        "print"
      ],
      "errorMsg": "Nesne şablonunu temsil eden sınıf tanımlayıp ondan ürettiğiniz nesnenin özelliğini yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 32,
      "lang": "Python",
      "unit": 4,
      "title": "32. __init__() Kurucu Metodu & self",
      "desc": "Her nesneye özel başlangıç verisi verme.",
      "theory": "Her öğrencinin veya kullanıcının adı birbirinden farklıdır. Nesne üretildiği anda çalışan özel kurucu metoda <code>__init__(self, ...)</code> denir. İlk parametre olan <code>self</code>, o anda oluşturulan nesnenin kendisini temsil eder ve <code>self.ad = ad</code> satırıyla veriyi o nesneye bağlar.",
      "theoryCode": "class Kisi:\n    def __init__(self, ad):\n        self.ad = ad\n\nk = Kisi('Deniz')\nprint(k.ad)",
      "task": "1. <code>class Kisi:</code> içine <code>def __init__(self, ad):</code> kurucusunu yazıp <code>self.ad = ad</code> atayın.<br>2. <code>k = Kisi('Deniz')</code> nesnesi oluşturup <code>print(k.ad)</code> çıktısını alın.",
      "expectedOutput": "Deniz",
      "quiz": {
        "question": "Python sınıf metodlarında nesnenin kendisini temsil eden ilk parametre hangisidir?",
        "options": [
          "this",
          "self",
          "me"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Kisi sınıfında __init__ kurucu metodu tanımlayıp 'Deniz' nesnesi oluşturun.\n",
      "mustInclude": [
        "class",
        "def __init__",
        "self",
        "print"
      ],
      "errorMsg": "Sınıf içinde nesne yaratılırken çalışan kurucu metodu ve nesne referansını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 33,
      "lang": "Python",
      "unit": 4,
      "title": "33. Nesne Metotları & Durum Güncelleme",
      "desc": "Sınıf içine davranış (metot) ekleme.",
      "theory": "Nesneler yalnızca veri taşımaz, kendi verilerini güncelleyen <strong>metotlara</strong> da sahiptir. Sınıf içindeki metotlar da ilk parametre olarak <code>self</code> alır; böylece <code>self.puan += bonus</code> diyerek o nesnenin durumunu güvenle değiştirebilirler.",
      "theoryCode": "class Oyuncu:\n    def __init__(self, puan):\n        self.puan = puan\n    def puan_ekle(self, miktar):\n        self.puan += miktar\n\no = Oyuncu(100)\no.puan_ekle(50)\nprint(f'Puan: {o.puan}')",
      "task": "1. <code>Oyuncu</code> sınıfında <code>puan_ekle(self, miktar)</code> metodu yazıp <code>self.puan += miktar</code> yapın.<br>2. 100 puanla başlatıp 50 ekledikten sonra <code>Puan: 150</code> yazdırın.",
      "expectedOutput": "Puan: 150",
      "quiz": {
        "question": "Bir sınıf içindeki metodun nesnenin kendi niteliğini değiştirebilmesi için ne kullanılır?",
        "options": [
          "self.nitelik",
          "global.nitelik",
          "var.nitelik"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Oyuncu sınıfı ve puan_ekle() metodu yazarak puanı 100'den 150'ye çıkarın.\n",
      "mustInclude": [
        "class",
        "def __init__",
        "self",
        "print"
      ],
      "errorMsg": "Sınıf içinde kurucu metot ve nesne durumunu güncelleyen metot tanımlayıp sonucu yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 34,
      "lang": "Python",
      "unit": 4,
      "title": "34. Kalıtım (Inheritance) & super()",
      "desc": "Ata sınıftan özellik ve kurucu miras alma.",
      "theory": "Ortak özellikleri tekrar yazmamak için bir sınıfı başka bir sınıftan türetebiliriz: <code>class Kus(Hayvan):</code>. Alt sınıfın kurucusu içinden ata sınıfın kurucusunu çalıştırmak için <code>super().__init__(...)</code> çağrısı yapılır; böylece ortak alanlar tek merkezden yönetilir.",
      "theoryCode": "class Hayvan:\n    def __init__(self, ad):\n        self.ad = ad\nclass Kus(Hayvan):\n    def __init__(self, ad):\n        super().__init__(ad)\n    def uc(self):\n        print(f'{self.ad} uçuyor')\n\nk = Kus('Martı')\nk.uc()",
      "task": "1. <code>Hayvan</code> ata sınıfını ve ondan miras alan <code>Kus(Hayvan)</code> sınıfını kurun.<br>2. <code>super().__init__(ad)</code> ile adı atayıp <code>uc()</code> metodunu çağırarak <code>Martı uçuyor</code> yazdırın.",
      "expectedOutput": "Martı uçuyor",
      "quiz": {
        "question": "Alt sınıf içinden ata (üst) sınıfın kurucusunu çağırmak için hangi fonksiyon kullanılır?",
        "options": [
          "parent()",
          "super()",
          "base()"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Hayvan ata sınıfı, Kus(Hayvan) alt sınıfı ve super().__init__ kullanarak çıktı üretin.\n",
      "mustInclude": [
        "class",
        "super()",
        "print"
      ],
      "errorMsg": "Üst sınıftan kalıtım alan alt sınıf ve üst kurucu çağrısı yapısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 35,
      "lang": "Python",
      "unit": 4,
      "title": "35. Kapsülleme (Encapsulation) & Private",
      "desc": "Hassas sınıf verilerini koruma altına alma.",
      "theory": "Banka bakiyesi veya kullanıcı şifresi gibi kritik alanların sınıf dışından rastgele değiştirilmesini istemeyiz. Python'da niteliğin başına çift alt tire konduğunda (<code>self.__bakiye</code>) alan <strong>gizli (private)</strong> kabul edilir ve yalnızca sınıfın kendi güvenli metotları üzerinden okunup güncellenir.",
      "theoryCode": "class Hesap:\n    def __init__(self):\n        self.__bakiye = 100\n    def bakiye_goster(self):\n        print(f'Bakiye: {self.__bakiye}')\n\nh = Hesap()\nh.bakiye_goster()",
      "task": "1. <code>Hesap</code> sınıfında gizli <code>self.__bakiye = 100</code> alanını tanımlayın.<br>2. <code>bakiye_goster(self)</code> metodu üzerinden <code>Bakiye: 100</code> yazdırın.",
      "expectedOutput": "Bakiye: 100",
      "quiz": {
        "question": "Python'da bir sınıf niteliğini private (özel) olarak işaretlemek için başına ne konur?",
        "options": [
          "__ (çift alt tire)",
          "private",
          "#"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Hesap sınıfı içinde self.__bakiye gizli alanı ve bakiye_goster() metodu tanımlayın.\n",
      "mustInclude": [
        "class",
        "__",
        "print"
      ],
      "errorMsg": "Dışarıdan doğrudan erişimi kısıtlanan gizli nitelik tanımlayıp güvenli metotla yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 36,
      "lang": "Python",
      "unit": 4,
      "title": "36. Polimorfizm (Çok Biçimlilik)",
      "desc": "Aynı metot adıyla sınıfa özel davranış.",
      "theory": "Farklı sınıfların aynı isimde bir metoda (ör. <code>ses_cikar()</code>) sahip olup kendi doğasına göre farklı sonuç vermesine <strong>Polimorfizm</strong> denir. Bu sayede kodumuz nesnenin türüne bakmadan hepsini tek bir ortak arayüz üzerinden çalıştırabilir.",
      "theoryCode": "class Kedi:\n    def ses_cikar(self):\n        print('Miyav')\nclass Kopek:\n    def ses_cikar(self):\n        print('Hav')\n\nKedi().ses_cikar()\nKopek().ses_cikar()",
      "task": "1. Her ikisinde de <code>ses_cikar(self)</code> metodu olan <code>Kedi</code> ve <code>Kopek</code> sınıflarını yazın.<br>2. İki nesne için de <code>ses_cikar()</code> metodunu çağırıp çıktıları görün.",
      "expectedOutput": "Miyav\nHav",
      "quiz": {
        "question": "Farklı sınıfların aynı isimli metodu kendi sınıfına özel farklı biçimde uygulamasına ne denir?",
        "options": [
          "Kalıtım",
          "Polimorfizm (Çok Biçimlilik)",
          "Kapsülleme"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Kedi ve Kopek sınıflarında ses_cikar(self) metodu tanımlayıp çağırın.\n",
      "mustInclude": [
        "class",
        "def ses",
        "print"
      ],
      "errorMsg": "Farklı sınıflarda aynı ortak arayüz adına sahip kendi davranış metotlarını tanımlayıp çağırın.",
      "isMiniProject": false
    },
    {
      "id": 37,
      "lang": "Python",
      "unit": 4,
      "title": "37. Kompozisyon: Nesne Listesi Yönetimi",
      "desc": "Bir sınıfın başka nesneleri veya kayıtları yönetmesi.",
      "theory": "Gerçek projelerde bir yönetici sınıf (ör. <code>Proje</code>, <code>Sepet</code>) içinde başka kayıtların veya görevlerin listesini tutar. <code>self.gorevler = []</code> listesi oluşturup <code>gorev_ekle()</code> metoduyla içine eleman ekleyerek kurumsal veri yapıları kurabilirsiniz.",
      "theoryCode": "class Proje:\n    def __init__(self, ad):\n        self.ad = ad\n        self.gorevler = []\n    def gorev_ekle(self, baslik):\n        self.gorevler.append(baslik)\n\np = Proje('COD+')\np.gorev_ekle('Giriş Ekranı')\np.gorev_ekle('API Bağlantısı')\nprint(f'Toplam Görev: {len(p.gorevler)}')",
      "task": "1. <code>Proje</code> sınıfında <code>self.gorevler = []</code> listesi ve <code>gorev_ekle(self, baslik)</code> metodu yazın.<br>2. İki görev ekleyip <code>Toplam Görev: 2</code> yazdırın.",
      "expectedOutput": "Toplam Görev: 2",
      "quiz": {
        "question": "Bir nesnenin kendi içinde başka nesneleri veya liste kayıtlarını barındırıp yönetmesi mimaride ne olarak adlandırılır?",
        "options": [
          "Kompozisyon (Composition)",
          "Döngü Kırma",
          "Tip Dönüşümü"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Proje sınıfında self.gorevler listesi tutup iki görev ekledikten sonra sayısını yazdırın.\n",
      "mustInclude": [
        "class",
        "append",
        "print"
      ],
      "errorMsg": "Yönetici sınıf içinde liste tutup yeni eleman ekleyerek toplam sayıyı ekrana yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 38,
      "lang": "Python",
      "unit": 4,
      "title": "38. Proje İçi Veri Doğrulama & raise",
      "desc": "Geçersiz veriyi kuralla reddedip güvenli hata üretme.",
      "theory": "Bir bankacılık veya e-ticaret uygulamasında eksi tutarla para yatırılamaz. Kural ihlali yakalandığında <code>raise ValueError('Tutar pozitif olmalıdır')</code> ile bilinçli olarak hata fırlatır, çağıran tarafta da <code>try / except ValueError as hata:</code> ile bu hatayı kontrollü şekilde yönetiriz.",
      "theoryCode": "def kontrol_et(tutar):\n    if tutar <= 0:\n        raise ValueError('Tutar pozitif olmalıdır')\n    return tutar\n\ntry:\n    kontrol_et(-50)\nexcept ValueError as hata:\n    print(f'Hata: {hata}')",
      "task": "1. <code>tutar &lt;= 0</code> olduğunda <code>raise ValueError('Tutar pozitif olmalıdır')</code> fırlatan fonksiyon yazın.<br>2. <code>-50</code> değeriyle çağırıp <code>except ValueError as hata:</code> içinde hatayı yazdırın.",
      "expectedOutput": "Hata: Tutar pozitif olmalıdır",
      "quiz": {
        "question": "Python'da belirli bir iş kuralı ihlal edildiğinde programcının kendi eliyle hata fırlatmasını sağlayan komut nedir?",
        "options": [
          "throw",
          "raise",
          "error"
        ],
        "correctIndex": 1
      },
      "initialCode": "# GÖREV: Negatif tutarda raise ValueError fırlatıp try/except ile yakalayarak yazdırın.\n",
      "mustInclude": [
        "raise",
        "try:",
        "except",
        "print"
      ],
      "errorMsg": "Kural dışı durumda bilinçli hata fırlatıp bunu hata koruma bloğunda yakalayarak yazdırın.",
      "isMiniProject": false
    },
    {
      "id": 39,
      "lang": "Python",
      "unit": 4,
      "title": "39. Nesneyi Sözlüğe Dönüştürme (to_dict)",
      "desc": "OOP nesnesini API / veritabanı formatına hazırlama.",
      "theory": "Web sunucuları ve API'ler veriyi JSON / sözlük formatında gönderir. Bu yüzden profesyonel Python projelerinde sınıflara <code>to_dict(self)</code> metodu eklenir; böylece nesnenin alanları tek bir çağrıyla veritabanına veya frontend'e gönderilmeye hazır sözlüğe dönüşür.",
      "theoryCode": "class Kullanici:\n    def __init__(self, ad, rol):\n        self.ad = ad\n        self.rol = rol\n    def to_dict(self):\n        return {'ad': self.ad, 'rol': self.rol}\n\nk = Kullanici('Ada', 'Geliştirici')\nprint(k.to_dict())",
      "task": "1. <code>Kullanici</code> sınıfında <code>ad</code> ve <code>rol</code> alanlarını sözlük olarak döndüren <code>to_dict(self)</code> metodunu yazın.<br>2. <code>Kullanici('Ada', 'Geliştirici').to_dict()</code> sonucunu yazdırın.",
      "expectedOutput": "{\"ad\":\"Ada\",\"rol\":\"Geliştirici\"}",
      "quiz": {
        "question": "Backend projelerinde bir sınıf nesnesini JSON/API yanıtına dönüştürmek için yaygın olarak hangi yöntem kullanılır?",
        "options": [
          "Nesne içinde sözlük döndüren to_dict() metodu yazmak",
          "Nesneyi sadece int'e çevirmek",
          "Nesneyi tuple'a kilitlemek"
        ],
        "correctIndex": 0
      },
      "initialCode": "# GÖREV: Kullanici sınıfına {'ad': self.ad, 'rol': self.rol} döndüren to_dict(self) metodu ekleyin.\n",
      "mustInclude": [
        "class",
        "return",
        "print"
      ],
      "errorMsg": "Nesne alanlarını anahtar-değer sözlüğüne çevirip döndüren metodu yazıp sonucu ekrana basın.",
      "isMiniProject": false
    },
    {
      "id": 40,
      "lang": "Python",
      "unit": 4,
      "title": "40. BİTİRME PROJESİ: Banka Hesap & İşlem Sistemi (OOP)",
      "desc": "Tüm Python & OOP becerilerini birleştiren final proje.",
      "theory": "Tebrikler! Python sıfırdan ileri seviye müfredatını tamamladın. Final projende kurucu metot (<code>__init__</code>), nesne durumu güncelleme ve formatlı çıktı özelliklerini bir arada kullanarak çalışan bir <code>BankaHesabi</code> sınıfı yazacaksın.",
      "theoryCode": "# İpucu: class BankaHesabi içinde __init__(self, sahip, bakiye) ve para_yatir(self, miktar) metotlarını yazın.",
      "quiz": {
        "question": "Python nesne yönelimli programlamada bir nesne oluşturulduğunda otomatik çalışan kurucu metodun adı nedir?",
        "options": [
          "__init__",
          "constructor",
          "main"
        ],
        "correctIndex": 0
      },
      "initialCode": "# 🏦 40. BİTİRME PROJESİ: Banka Hesap & İşlem Sistemi (OOP)\n# GÖREV: BankaHesabi sınıfını kurun, __init__ ve para_yatir(self, miktar) metodunu yazıp test edin:\n",
      "mustInclude": [
        "class",
        "def __init__",
        "self",
        "print"
      ],
      "errorMsg": "Sınıf kurucusu, nesne referansı ve bakiyeyi artırıp güncel bilgiyi yazdıran işlem metodunu tamamlayın.",
      "isMiniProject": true,
      "task": "1. <code>class BankaHesabi:</code> sınıfı ve <code>def __init__(self, sahip, bakiye):</code> kurucusu yazın.<br>2. <code>para_yatir(self, miktar)</code> metodunda bakiyeyi artırıp formatlı bilgiyi yazdırın.<br>3. <code>BankaHesabi('Ahmet', 1000)</code> üzerinden <code>para_yatir(200)</code> çağırın.",
      "expectedOutput": "Ahmet hesabına 200 TL yatırıldı. Güncel Bakiye: 1200 TL"
    }
  ],
  "csharp": [
    {
      "id": 1,
      "lang": "CSharp",
      "unit": 1,
      "title": "1. İlk Program & Console.WriteLine",
      "desc": "Modern .NET 9 ile ekrana ilk mesajını yazdır.",
      "theory": "Bir programın dış dünyayla ilk konuşma yolu ekrana yazı yazdırmaktır. Bunu tıpkı bir yazıcıdan tek satırlık fiş çıkarmaya benzetebilirsin.<br><br>Modern C# (.NET 9), <strong>Top-Level Statements</strong> özelliği sayesinde eskiden zorunlu olan uzun <code>class Program</code> ve <code>Main</code> kalıplarını yazmadan doğrudan komut vermeni sağlar. Ekrana yazı basmak için <code>Console.WriteLine(\"Merhaba!\");</code> kullanılır; burada <code>Console</code> terminal ekranını, <code>WriteLine</code> ise yazıp alt satıra inmeyi temsil eder.<br><br><strong>Dikkat:</strong> C# dilinde her komut cümlesinin sonuna noktalı virgül (<code>;</code>) konur ve yazılar mutlaka çift tırnak (<code>\"...\"</code>) içine alınır.",
      "theoryCode": "Console.WriteLine(\"Merhaba C# .NET 9!\");",
      "task": "1. Ekrana satır sonuyla yazı yazdıran komutu kullanarak kendi karşılama mesajınızı çift tırnak içinde yazın.<br>2. Satır sonuna noktalı virgül (<code>;</code>) koyup çalıştırın.",
      "expectedOutput": "Merhaba C# .NET 9!",
      "quiz": {
        "question": "Aşağıdaki C# ifadelerinden hangisi derleme hatası vermeden ekrana merhaba yazar?",
        "options": [
          "Console.WriteLine('Merhaba');",
          "Console.WriteLine(\"Merhaba\")",
          "Console.WriteLine(\"Merhaba\");",
          "Console.PrintLine(\"Merhaba\");"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Konsola kendi C# karşılama mesajınızı yazdırın.\n",
      "mustInclude": [
        "Console.WriteLine"
      ],
      "errorMsg": "Konsol çıktısı üreten satır sonu yazdırma çağrısını, çift tırnakları ve sonundaki noktalı virgülü kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 2,
      "lang": "CSharp",
      "unit": 1,
      "title": "2. Değişkenler, Değer Tipleri & var",
      "desc": "int, double, string, bool ve var ile akıllı tip çıkarımı.",
      "theory": "Değişkenleri bilgisayarın hafızasındaki etiketli saklama kutuları gibi düşünebilirsin. C# <strong>tip güvenli</strong> bir dildir; yani her kutunun içine hangi türde bilgi gireceği baştan bellidir.<br><br>Tam sayılar için <code>int</code> (ör. <code>21</code>), ondalıklı sayılar için nokta ile ayrılan <code>double</code> (ör. <code>89.5</code>), metinler için çift tırnaklı <code>string</code>, doğru/yanlış mantığı için <code>bool</code> (<code>true</code>/<code>false</code>) kullanılır. Türü tekrar yazmak istemezsen <code>var ad = \"Ada\";</code> diyebilirsin; <code>var</code> sağdaki değere bakıp kutunun türünü derleme anında otomatik kilitler.<br><br><strong>Dikkat:</strong> <code>bool</code> yazdırıldığında C# bunu baş harfi büyük olarak <code>True</code> veya <code>False</code> basar.",
      "theoryCode": "int yas = 21;\ndouble ortalama = 89.5;\nbool aktif = true;\nConsole.WriteLine(yas);\nConsole.WriteLine(ortalama);\nConsole.WriteLine(aktif);",
      "task": "1. Farklı türlerde (tam sayı, ondalıklı, mantıksal) değişkenler tanımlayın.<br>2. Değerleri sırayla konsola yazdırıp çıktıyı gözlemleyin.",
      "expectedOutput": "21\n89.5\nTrue",
      "quiz": {
        "question": "var sayi = 10; sonrasında sayi = \"On\"; yazıldığında C# derleyicisi ne yapar?",
        "options": [
          "Değişkenin türünü otomatik string yapar",
          "Derleme hatası verir (var ilk değerde int kilitlenir)",
          "Metni ASCII koduna çevirip 10 yerine atar",
          "Çalışma anında null değere dönüştürür"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Tam sayı, ondalıklı sayı ve mantıksal türlerde değişkenler tanımlayıp konsola yazdırın.\n",
      "mustInclude": [
        "int",
        "Console.WriteLine"
      ],
      "errorMsg": "Değişken türü bildirimini, atanan değerleri ve sonucu konsola basan yazdırma çağrısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 3,
      "lang": "CSharp",
      "unit": 1,
      "title": "3. Sabitler (const) & Bileşik Atama (+=, -=)",
      "desc": "Değişmeyen kurallar tanımlama ve sayaç değerini pratik güncelleme.",
      "theory": "Programda KDV oranı veya pi sayısı gibi asla değişmemesi gereken değerler vardır. Bunları sıradan bir değişkene koyarsan yanlışlıkla değiştirebilirsin; bunun önüne geçmek için başına <code>const</code> ekleyerek mühürlersin: <code>const int kdvOrani = 20;</code>.<br><br>Normal bir değişkeni artırırken uzun uzun <code>puan = puan + 25;</code> yazmak yerine bileşik atama operatörleri kullanılır: <code>puan += 25;</code> mevcut değere 25 ekler, <code>puan -= 10;</code> 10 çıkarır.<br><br><strong>Dikkat:</strong> <code>const</code> ile tanımlanan bir sabite sonradan <code>+=</code> veya <code>=</code> ile yeni değer atarsan derleyici hata verir.",
      "theoryCode": "const int kdvOrani = 20;\nint puan = 50;\npuan += 25;\nConsole.WriteLine(kdvOrani);\nConsole.WriteLine(puan);",
      "task": "1. Değiştirilemeyen sabit (<code>const</code>) bir tam sayı tanımlayın.<br>2. Başka bir tam sayı değişkenini bileşik atama (<code>+=</code>) ile artırıp ikisini de yazdırın.",
      "expectedOutput": "20\n75",
      "quiz": {
        "question": "int skor = 40; skor -= 15; skor += 5; Console.WriteLine(skor); kodu ne yazdırır?",
        "options": [
          "25",
          "45",
          "20",
          "30"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: Değişmeyen bir sabit ile bileşik atama (+=) kullanarak güncellediğiniz bir puanı yazdırın.\n",
      "mustInclude": [
        "const",
        "+=",
        "Console.WriteLine"
      ],
      "errorMsg": "Değişmeyen sabit tanımını, değeri artıran bileşik atama işlemini ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 4,
      "lang": "CSharp",
      "unit": 1,
      "title": "4. String İnterpolasyon ($\"...\") & Metin Metotları",
      "desc": "Metin içine değişken yerleştirme ve hazır yazı metotları.",
      "theory": "Ekrana sabit kelimelerle değişkenleri birleştirip yazarken <code>\"Merhaba \" + ad + \"!\"</code> yazmak hem yorucudur hem de boşluk hatalarına yol açar. Bunun yerine çift tırnağın başına <code>$</code> işareti koyarak <strong>String İnterpolasyonu</strong> kullanırız: <code>$\"Hoş geldin {ogrenci}!\"</code>.<br><br>Süslü parantezlerin (<code>{...}</code>) içine doğrudan değişkeni yazabileceğin gibi metin metotlarını da çağırabilirsin: <code>.ToUpper()</code> tüm harfleri büyütür, <code>.ToLower()</code> küçültür, <code>.Trim()</code> baştaki/sondaki boşlukları siler.<br><br><strong>Dikkat:</strong> Başına <code>$</code> koymayı unutursan C#, <code>{ogrenci}</code> kısmını değer değil düz metin sanır.",
      "theoryCode": "string ogrenci = \"ada\";\nConsole.WriteLine($\"Hoş geldin {ogrenci.ToUpper()}!\");",
      "task": "1. Verilen metin değişkenini kullanın.<br>2. Başında <code>$</code> bulunan metin içinde <code>.ToUpper()</code> çağrısıyla büyük harfli selamlamayı konsola yazdırın.",
      "expectedOutput": "Hoş geldin ADA!",
      "quiz": {
        "question": "string ad = \"  c# \"; Console.WriteLine($\"[{ad.Trim().ToUpper()}]\"); kodu ne yazdırır?",
        "options": [
          "[C#]",
          "[  C# ]",
          "{C#}",
          "[$C#]"
        ],
        "correctIndex": 0
      },
      "initialCode": "string ogrenci = \"ada\";\n// GÖREV: Metin interpolasyonu kullanarak öğrenci adını büyük harfle selamlayarak yazdırın.\n",
      "mustInclude": [
        "$\"",
        "Console.WriteLine"
      ],
      "errorMsg": "Süslü parantezli metin yerleştirme sözdizimini, metot çağrısını ve yazdırma komutunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 5,
      "lang": "CSharp",
      "unit": 1,
      "title": "5. Aritmetik Operatörler & Tamsayı Bölmesi",
      "desc": "C#'ta int/int bölme farkı, mod alma (%) ve artış operatörleri.",
      "theory": "C#'ta toplama (<code>+</code>), çıkarma (<code>-</code>) ve çarpma (<code>*</code>) bildiğin matematik gibi çalışır; ancak bölme işleminde yeni başlayanların en çok şaşırdığı bir kural vardır.<br><br>İki <code>int</code> tam sayıyı bölersen (örneğin <code>5 / 2</code>), C# ondalık kısmı yuvarlamaz ve doğrudan kesip atar; sonuç <code>2</code> çıkar! Gerçek ondalıklı sonuç almak için sayılardan en az birini ondalıklı yazmalısın: <code>5.0 / 2</code> sonucu <code>2.5</code> verir. Bölümden kalanı bulmak içinse yüzde işareti (<code>10 % 3</code> = <code>1</code>) kullanılır.<br><br><strong>Dikkat:</strong> <code>10 / 0</code> gibi sıfıra bölme yapılırsa program <code>DivideByZeroException</code> hatası vererek durur.",
      "theoryCode": "int tamBolum = 5 / 2;\ndouble ondalikBolum = 5.0 / 2;\nint kalan = 10 % 3;\nConsole.WriteLine(tamBolum);\nConsole.WriteLine(ondalikBolum);\nConsole.WriteLine(kalan);",
      "task": "1. Tamsayı bölmesi (<code>5 / 2</code>), ondalıklı bölme (<code>5.0 / 2</code>) ve mod (<code>10 % 3</code>) hesaplamalarını yapın.<br>2. Üç sonucu alt alta konsola yazdırın.",
      "expectedOutput": "2\n2.5\n1",
      "quiz": {
        "question": "int a = 9; int b = 4; Console.WriteLine($\"{a / b} ve {a % b}\"); kodu ne yazdırır?",
        "options": [
          "2.25 ve 1",
          "2 ve 2",
          "2 ve 1",
          "3 ve 1"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: 5/2 tamsayı bölmesini, 5.0/2 ondalıklı bölmesini ve 10%3 kalanını hesaplayıp konsola yazdırın.\n",
      "mustInclude": [
        "double",
        "%",
        "Console.WriteLine"
      ],
      "errorMsg": "Tamsayı bölmesi, ondalıklı bölme türü ve mod (kalan) hesaplamalarının çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 6,
      "lang": "CSharp",
      "unit": 1,
      "title": "6. Tür Dönüşümleri: Casting & Convert",
      "desc": "Farklı veri tipleri arasında güvenli geçiş yapma.",
      "theory": "Az önce <code>int / int</code> bölmesinin ondalığı attığını gördün. Peki elimizde zaten bir <code>double</code> (<code>9.8</code>) varsa veya kullanıcıdan gelen <code>\"42\"</code> metniyle matematik yapacaksak tipleri nasıl çeviririz?<br><br>Sayısal tipler arasında küçültme yaparken değerin önüne parantez içinde hedef türü yazarız: <code>(int)9.8</code> ifadesine <strong>Explicit Casting</strong> denir ve virgülden sonrasını atarak <code>9</code> üretir. Bir metni sayıya çevirmek için ise <code>Convert.ToInt32(\"42\")</code> veya <code>int.Parse(\"42\")</code> kullanılır.<br><br><strong>Dikkat:</strong> <code>Convert.ToInt32(\"abc\")</code> gibi sayı olmayan bir metin verilirse <code>FormatException</code> oluşur (bunu önlemeyi döngü ve metotlardan sonra öğreneceğiz).",
      "theoryCode": "double fiyat = 9.8;\nint tamFiyat = (int)fiyat;\nstring girdi = \"42\";\nint sayi = Convert.ToInt32(girdi);\nConsole.WriteLine(tamFiyat);\nConsole.WriteLine(sayi + 8);",
      "task": "1. Ondalıklı <code>fiyat</code> değerini <code>(int)</code> ile tam sayıya, <code>girdi</code> metnini ise dönüştürme sınıfıyla tam sayıya çevirin.<br>2. İki sonucu (ikincisine 8 ekleyerek) yazdırın.",
      "expectedOutput": "9\n50",
      "quiz": {
        "question": "double d = 7.9; int n = (int)d; Console.WriteLine(n + 1); kodu ne yazdırır?",
        "options": [
          "9",
          "8",
          "8.9",
          "FormatException fırlatır"
        ],
        "correctIndex": 1
      },
      "initialCode": "double fiyat = 9.8;\nstring girdi = \"42\";\n// GÖREV: Ondalıklı sayıyı açık dönüşümle tam sayıya, metni ise dönüştürme sınıfıyla tam sayıya çevirip (+8 ekleyerek) yazdırın.\n",
      "mustInclude": [
        "(int)",
        "Convert",
        "Console.WriteLine"
      ],
      "errorMsg": "Ondalıklı sayının açık tam sayı dönüşümünü, metin dönüştürme çağrısını ve yazdırma satırlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 7,
      "lang": "CSharp",
      "unit": 1,
      "title": "7. Koşul Yapıları: if, else if & else",
      "desc": "Şartlara göre farklı yollar seçen karar mekanizması.",
      "theory": "Günlük hayatta hava yağmurluysa şemsiye alır, değilse güneş gözlüğü takarız. Programlarda bu karar ağacını kurmak için <code>if (kosul) { ... }</code> kullanılır.<br><br>İlk şart doğru değilse yeni bir şart test etmek için <code>else if (ikinciKosul)</code> eklenir. Hiçbir şart tutmazsa son çare olarak <code>else { ... }</code> bloğu çalışır. Eşitlik karşılaştırırken tek <code>=</code> değil çift <code>==</code> kullanılır (tek <code>=</code> değer atar, çift <code>==</code> eşit mi diye sorar); diğerleri <code>!=</code>, <code>&gt;=</code>, <code>&lt;=</code> biçimindedir.<br><br><strong>Dikkat:</strong> C# katı tipli olduğu için <code>if (x = 5)</code> yazımına derlemede <code>CS0029</code> hatası verir; koşul parantezi mutlaka <code>bool</code> (doğru/yanlış) üretmelidir.",
      "theoryCode": "int notPuan = 78;\nif (notPuan >= 85) {\n    Console.WriteLine(\"Pekiyi\");\n} else if (notPuan >= 50) {\n    Console.WriteLine(\"Geçti\");\n} else {\n    Console.WriteLine(\"Kaldı\");\n}",
      "task": "1. Not değişkeni için çoklu karar dalları (<code>if</code> / <code>else if</code> / <code>else</code>) kurun.<br>2. Uygun sonucu konsola yazdırın.",
      "expectedOutput": "Geçti",
      "quiz": {
        "question": "int x = 10; if (x = 10) { Console.WriteLine(\"OK\"); } kodu çalıştırılmak istendiğinde ne olur?",
        "options": [
          "Ekrana OK yazdırır ve x'i sabitler",
          "Koşul false kabul edilir ve çıktı üretmez",
          "Çalışma anında DivideByZeroException oluşur",
          "CS0029 derleme hatası verir (= yerine == gerekir)"
        ],
        "correctIndex": 3
      },
      "initialCode": "int notPuan = 78;\n// GÖREV: 85 ve üstüne 'Pekiyi', 50 ve üstüne 'Geçti', altına 'Kaldı' yazdıran koşul bloklarını yazın.\n",
      "mustInclude": [
        "if",
        "else",
        "Console.WriteLine"
      ],
      "errorMsg": "Karar akışını kuran koşul ve alternatif dallanma blokları ile konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 8,
      "lang": "CSharp",
      "unit": 1,
      "title": "8. Mantıksal Operatörler (&&, ||, !)",
      "desc": "Birden fazla koşulu aynı anda kontrol etme sanatı.",
      "theory": "Çoğu gerçek hayat kararı tek şarta bağlı değildir: Sinema salonuna girmek için hem yaşının tutması hem de biletinin olması gerekir. Bu tür birleşik kurallar için mantıksal operatörler kullanılır.<br><br><code>&&</code> (<strong>VE</strong>) her iki şart da doğruysa <code>true</code> üretir. <code>||</code> (<strong>VEYA</strong>) iki şarttan en az biri doğruysa yeterlidir. <code>!</code> (<strong>DEĞİL</strong>) ise sonucu tersine çevirir (<code>!true</code> sonucu <code>false</code> olur). Kısa devre kuralıyla <code>&&</code> ilk tarafta <code>false</code> görürse sağ tarafa hiç bakmaz.<br><br><strong>Dikkat:</strong> C#'ta İngilizce <code>and</code>/<code>or</code> kelimeleri koşul ifadelerinde çalışmaz; sembol olarak <code>&&</code> ve <code>||</code> yazılmalıdır.",
      "theoryCode": "int yas = 22;\nbool biletVar = true;\nif (yas >= 18 && biletVar) {\n    Console.WriteLine(\"Giriş Onaylandı\");\n}",
      "task": "1. Yaş ve bilet durumunu mantıksal VE (<code>&&</code>) operatörüyle aynı koşulda birleştirin.<br>2. Onay mesajını konsola yazdırın.",
      "expectedOutput": "Giriş Onaylandı",
      "quiz": {
        "question": "bool a = false; bool b = true; Console.WriteLine(a || !b); kodu ne yazdırır?",
        "options": [
          "False",
          "True",
          "0",
          "CS0029 hatası verir"
        ],
        "correctIndex": 0
      },
      "initialCode": "int yas = 22;\nbool biletVar = true;\n// GÖREV: Yaş 18 ve üzeriyse VE bileti varsa 'Giriş Onaylandı' yazdırın.\n",
      "mustInclude": [
        "if",
        "&&",
        "Console.WriteLine"
      ],
      "errorMsg": "İki koşulu aynı anda doğrulayan mantıksal VE operatörünü ve karar bloğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 9,
      "lang": "CSharp",
      "unit": 1,
      "title": "9. switch-case & Modern switch Expressions",
      "desc": "Çoklu seçenekleri okunaklı tek ifadede toplama.",
      "theory": "Bir notu harfe veya bir gün numarasını gün adına çevirirken onlarca <code>else if</code> yazmak kodu okunmaz hâle getirir. Bunun için sabit eşleştirmelerde <code>switch</code> kullanılır.<br><br>Modern C# 8+ ile gelen <strong>switch expression</strong> çok daha sadedir: <code>string derece = puan switch { &gt;= 85 =&gt; \"Pekiyi\", &gt;= 50 =&gt; \"Orta\", _ =&gt; \"Tekrar\" };</code>. Burada <code>=&gt;</code> eşleşme varsa üretilecek sonucu, en sondaki alt çizgi (<code>_</code>) ise hiçbiri tutmazsa geçerli olacak varsayılan (<code>default</code>) durumu gösterir.<br><br><strong>Dikkat:</strong> Klasik <code>switch / case</code> bloğu kullanıyorsan her <code>case</code> sonunda <code>break;</code> yazmayı unutma; modern <code>switch</code> ifadesinin sonu ise <code>};</code> ile biter.",
      "theoryCode": "int puan = 88;\nstring derece = puan switch {\n    >= 85 => \"Pekiyi\",\n    >= 50 => \"Orta\",\n    _ => \"Tekrar\"\n};\nConsole.WriteLine(derece);",
      "task": "1. Modern <code>switch</code> ifadesi (veya klasik <code>switch</code> bloğu) ile puanı dereceye çevirin.<br>2. Dereceyi konsola yazdırın.",
      "expectedOutput": "Pekiyi",
      "quiz": {
        "question": "int n = 2; string r = n switch { 1 => \"A\", >= 2 => \"B\", _ => \"C\" }; Console.WriteLine(r); ne yazdırır?",
        "options": [
          "C",
          "B",
          "A",
          "Derleme hatası verir"
        ],
        "correctIndex": 1
      },
      "initialCode": "int puan = 88;\n// GÖREV: switch yapısıyla 85+'ya 'Pekiyi', 50+'ya 'Orta', diğerlerine 'Tekrar' atayıp yazdırın.\n",
      "mustInclude": [
        "switch",
        "Console.WriteLine"
      ],
      "errorMsg": "Çoklu eşleşme bloğunu, varsayılan dalı ve yazdırma çağrısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 10,
      "lang": "CSharp",
      "unit": 1,
      "title": "10. MİNİ PROJE: Çok Adımlı Konsol ATM Sistemi",
      "desc": "Günlük limit, iki ardışık çekim denemesi ve bakiye koruması.",
      "theory": "Tebrikler! 1. Bölümü tamamladın ve artık değişkenleri, sabitleri, aritmetiği, interpolasyonu ve karar dallarını kullanabiliyorsun.<br><br>Şimdi gerçekçi çok adımlı bir ATM akışı kuralım: Hesapta başlangıç bakiyesi 1500 TL ve sabit günlük limit 1000 TL var. İlk işlemde 400 TL çekmek istiyoruz — tutar hem günlük limitin hem bakiyenin içinde olduğu için tutarı bakiyeden düş ve kalan tutarı <code>Çekim Onaylandı | Kalan: 1100 TL</code> olarak yazdır. İkinci işlemde 1200 TL çekilmek istendiğinde yetersiz kaldığı için alternatif blokta <code>Yetersiz Bakiye</code> uyarısını bas.<br><br><strong>Dikkat:</strong> İki satır çıktı da beklenen metinle birebir eşleşmelidir.",
      "theoryCode": "// İpucu: Verilen bakiye ve sabit limit kurallarını ardışık karar dallarıyla denetleyip ilk adımda düşüm yaparak güncel bakiyeyi, ikinci adımda yetersizlik uyarısını yazdırın.",
      "quiz": {
        "question": "int bakiye = 500; int cekim = 600; if (cekim <= bakiye) { bakiye -= cekim; } Console.WriteLine(bakiye); ne yazdırır?",
        "options": [
          "-100",
          "600",
          "500",
          "0"
        ],
        "correctIndex": 2
      },
      "initialCode": "const int gunlukLimit = 1000;\nint bakiye = 1500;\nint cekim1 = 400;\nint cekim2 = 1200;\n// GÖREV: İlk çekim için limit ve bakiye yeterliliğini denetleyip düşüm yaparak 'Çekim Onaylandı | Kalan: 1100 TL', ikinci çekimde ise 'Yetersiz Bakiye' yazdırın.\n",
      "mustInclude": [
        "const",
        "if",
        "else",
        "$\"",
        "Console.WriteLine"
      ],
      "errorMsg": "ATM projenizde değişmez limit kuralını, koşullu düşüm ve yetersizlik dallarını, biçimli metin çıktısını kontrol edin.",
      "isMiniProject": true,
      "task": "1. İlk çekimin hem bakiye hem sabit limit altında kaldığını denetleyip tutarı bakiyeden düşerek <code>Çekim Onaylandı | Kalan: 1100 TL</code> yazdırın.<br>2. İkinci çekim denemesinde koşul sağlanmadığı için karşıt durumda <code>Yetersiz Bakiye</code> yazdırın.",
      "expectedOutput": "Çekim Onaylandı | Kalan: 1100 TL\nYetersiz Bakiye"
    },
    {
      "id": 11,
      "lang": "CSharp",
      "unit": 2,
      "title": "11. for Döngüsü & Akış Kontrolü",
      "desc": "Sayaçlı tekrarlar, continue ile adım atlama ve break ile durma.",
      "theory": "Bilgisayarları güçlü kılan şey aynı işi sıkılmadan milyonlarca kez yapabilmeleridir. Kaç kez döneceğimiz belliyse <code>for</code> döngüsü kurarız: <code>for (int i = 1; i &lt;= 4; i++)</code> satırında 3 bölüm vardır — başlangıç sayacı (<code>int i = 1</code>), devam şartı (<code>i &lt;= 4</code>) ve adım artışı (<code>i++</code>).<br><br>Döngü içinde sadece o turu es geçip sonraki tura atlamak için <code>continue;</code>, döngüyü tamamen kırıp dışarı çıkmak içinse <code>break;</code> yazılır.<br><br><strong>Dikkat:</strong> Bu iki komutu döngü dışına yazarsan derleyici <code>CS0139</code> hatası verir; koşulun sonunda ise noktalı virgül değil <code>{ ... }</code> bloğu gelir.",
      "theoryCode": "for (int i = 1; i <= 4; i++) {\n    if (i == 3) continue;\n    Console.WriteLine(i);\n}",
      "task": "1. 1'den 4'e kadar dönen bir <code>for</code> döngüsü açın.<br>2. 3'ü <code>continue</code> ile atlayıp diğer sayıları yazdırın.",
      "expectedOutput": "1\n2\n4",
      "quiz": {
        "question": "for (int i = 1; i <= 5; i++) { if (i == 2) continue; if (i == 4) break; Console.Write(i); } ne yazdırır?",
        "options": [
          "13",
          "1234",
          "134",
          "123"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: 1'den 4'e kadar sayıları for ile gezip 3 sayısını atlayarak diğerlerini yazdırın.\n",
      "mustInclude": [
        "for",
        "continue",
        "Console.WriteLine"
      ],
      "errorMsg": "Sayaçlı döngü başlığını, adım atlama komutunu ve yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 12,
      "lang": "CSharp",
      "unit": 2,
      "title": "12. while & do-while Döngüleri",
      "desc": "Koşula bağlı tekrar ve en az bir kez çalışan do-while.",
      "theory": "Bazen bir işlemin kaç kez tekrar edeceğini baştan bilmeyiz; örneğin kullanıcı doğru şifreyi girene kadar sormak isteriz. Bu durumda <code>while (kosul)</code> kullanılır: Her tur başlamadan önce şart kontrol edilir, baştan yanlışsa hiç çalışmaz.<br><br>Buna karşılık <code>do { ... } while (kosul);</code> yapısında kontrol blok <strong>bittikten sonra</strong> yapılır. Bu yüzden ATM menüsü göstermek gibi işlemlerde şart yanlış olsa bile gövde en az <strong>bir kez</strong> mutlaka çalışır.<br><br><strong>Dikkat:</strong> <code>do-while</code> sonunda kapanan parantezden sonra noktalı virgül (<code>;</code>) zorunludur ve sayacı artırmazsan sonsuz döngüye girersin.",
      "theoryCode": "int deneme = 0;\ndo {\n    deneme++;\n    Console.WriteLine(deneme);\n} while (deneme < 2);",
      "task": "1. <code>do-while</code> (veya <code>while</code>) döngüsü kurun.<br>2. Sayacı artırıp 1 ve 2 değerlerini konsola yazdırın.",
      "expectedOutput": "1\n2",
      "quiz": {
        "question": "int sayac = 5; do { sayac++; } while (sayac < 3); Console.WriteLine(sayac); kodu ne yazdırır?",
        "options": [
          "5",
          "3",
          "Sonsuz döngüye girer",
          "6"
        ],
        "correctIndex": 3
      },
      "initialCode": "int deneme = 0;\n// GÖREV: deneme < 2 olduğu sürece sayacı artırıp yazdıran do-while döngüsü yazın.\n",
      "mustInclude": [
        "while",
        "Console.WriteLine"
      ],
      "errorMsg": "Koşul temelli döngü yapısını, sayaç artışını ve yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 13,
      "lang": "CSharp",
      "unit": 2,
      "title": "13. Sabit Boyutlu Diziler (Arrays)",
      "desc": "Aynı türde verileri ardışık bellekte saklama.",
      "theory": "Yüzlerce öğrenci notunu tek tek <code>not1</code>, <code>not2</code> diye tutmak imkânsızdır. Aynı türden sabit sayıda veriyi sırayla saklamak için <strong>Dizi (Array)</strong> kullanılır: <code>string[] diller = { \"C#\", \"SQL\" };</code>.<br><br>Boş ama 5 bölmeli bir sayı rafı ayırmak istersen <code>new int[5]</code> yazarsın; C# içindeki tüm bölmeleri otomatik olarak <code>0</code> ile doldurur. İlk eleman her zaman <code>0</code> numaralı indekstedir (<code>diller[0]</code>), toplam bölme sayısıysa <code>.Length</code> özelliğiyle alınır.<br><br><strong>Dikkat:</strong> 2 elemanlı bir dizide <code>diller[5]</code> istemek sınır dışına taşmaktır ve çalışma zamanında <code>IndexOutOfRangeException</code> üretir.",
      "theoryCode": "int[] bos = new int[5];\nstring[] diller = { \"C#\", \"SQL\" };\nConsole.WriteLine(bos[0]);\nConsole.WriteLine(diller.Length);",
      "task": "1. Sabit boyutlu bir boş tam sayı dizisi ve bir metin dizisi oluşturun.<br>2. Varsayılan ilk değeri ve metin dizisinin uzunluğunu konsola yazdırın.",
      "expectedOutput": "0\n2",
      "quiz": {
        "question": "int[] a = new int[3]; Console.WriteLine(a[3]); çalıştırıldığında ne olur?",
        "options": [
          "Ekrana 0 yazdırır",
          "IndexOutOfRangeException fırlatır",
          "Diziyi otomatik 4 elemanlı yapar",
          "Ekrana null yazdırır"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: 5 elemanlı boş int dizisi ve 2 elemanlı string dizisi tanımlayıp bos[0] ile diller.Length yazdırın.\n",
      "mustInclude": [
        "[]",
        ".Length",
        "Console.WriteLine"
      ],
      "errorMsg": "Dizi köşeli parantez tanımlamasını, uzunluk özelliğini ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 14,
      "lang": "CSharp",
      "unit": 2,
      "title": "14. foreach Döngüsü ile Koleksiyon Gezinme",
      "desc": "İndeks hatası yapmadan tüm öğeleri sırayla okuma.",
      "theory": "Bir diziyi <code>for</code> ile gezerken yanlışlıkla son sınırı aşıp programın çökmesine yol açabilirsin. Sadece tüm elemanları tek tek okumak istiyorsan <code>foreach (var sehir in sehirler)</code> döngüsü çok daha temiz ve güvenlidir.<br><br>Burada <code>in</code> anahtar kelimesi \"koleksiyonun içinden sıradaki öğeyi al\" anlamına gelir; her turda sıradaki eleman <code>sehir</code> kutusuna otomatik koyulur.<br><br><strong>Dikkat:</strong> <code>foreach</code> salt okunur gezinme içindir; döngü dönerken koleksiyonun kendisinden doğrudan eleman eklemeye veya silmeye çalışırsan hata alırsın.",
      "theoryCode": "string[] sehirler = { \"Ankara\", \"İzmir\" };\nforeach (var s in sehirler) {\n    Console.WriteLine(s);\n}",
      "task": "1. Verilen dizinin her elemanını <code>foreach</code> döngüsüyle gezin.<br>2. Her şehri konsola yazdırın.",
      "expectedOutput": "Ankara\nİzmir",
      "quiz": {
        "question": "foreach döngüsü içindeyken gezilen List<string> koleksiyonuna doğrudan .Add() çağrısı yapılırsa ne önerilir/olur?",
        "options": [
          "Eklenen öğe de aynı döngünün sonunda otomatik gezilir",
          "Önceki elemanlar otomatik olarak silinir",
          "Koleksiyon değişti hatası oluşur (for/yardımcı liste gerekir)",
          "Sadece ilk öğe iki kez okunur"
        ],
        "correctIndex": 2
      },
      "initialCode": "string[] sehirler = { \"Ankara\", \"İzmir\" };\n// GÖREV: Tüm şehirleri foreach döngüsüyle sırayla konsola yazdırın.\n",
      "mustInclude": [
        "foreach",
        "Console.WriteLine"
      ],
      "errorMsg": "Koleksiyon elemanlarını tek tek gezen yineleme döngüsünü ve çıktı satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 15,
      "lang": "CSharp",
      "unit": 2,
      "title": "15. Dinamik Generic Listeler (List<T>)",
      "desc": "Çalışma zamanında büyüyüp küçülen tip güvenli listeler.",
      "theory": "Sabit dizilerin boyutu sonradan büyütülemez; oysa gerçek uygulamalarda kullanıcı sepete ürün ekledikçe listenin esnemesi gerekir. Bunun için köşeli okların (<code>&lt;T&gt;</code>) içine saklanacak türü yazarak dinamik liste açarız: <code>var gorevler = new List&lt;string&gt;();</code>.<br><br>Bu yapıya <strong>Generic Liste</strong> denir; <code>List&lt;string&gt;</code> içine yanlışlıkla sayı eklemene derleyici izin vermez (tip güvenliği). Eleman eklemek için <code>.Add(...)</code>, silmek için <code>.Remove(...)</code>, hepsini boşaltmak için <code>.Clear()</code>, mevcut eleman sayısını görmek için <code>.Count</code> kullanılır.<br><br><strong>Dikkat:</strong> Dizilerde eleman sayısı <code>.Length</code> iken, dinamik <code>List</code> içinde <code>.Count</code> özelliği kullanılır!",
      "theoryCode": "var gorevler = new List<string>();\ngorevler.Add(\"API\");\ngorevler.Add(\"Test\");\nConsole.WriteLine(gorevler.Count);",
      "task": "1. Dinamik bir <code>List&lt;string&gt;</code> oluşturup içine 2 görev ekleyin.<br>2. Toplam eleman sayısını <code>.Count</code> ile konsola yazdırın.",
      "expectedOutput": "2",
      "quiz": {
        "question": "var k = new List<string> { \"A\", \"B\", \"C\" }; k.Remove(\"B\"); Console.WriteLine(k[1]); kodu ne yazdırır?",
        "options": [
          "B",
          "null",
          "IndexOutOfRangeException fırlatır",
          "C"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: Dinamik bir metin listesi oluşturup iki öğe ekleyin ve eleman sayısını konsola yazdırın.\n",
      "mustInclude": [
        "List<",
        "Add",
        "Console.WriteLine"
      ],
      "errorMsg": "Dinamik genel liste tanımlamasını, ekleme çağrısını ve eleman sayısını yazdıran satırı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 16,
      "lang": "CSharp",
      "unit": 2,
      "title": "16. Dictionary<K,V> & HashSet<T>",
      "desc": "Anahtar-değer sözlüğü ve tekrarsız eleman kümesi.",
      "theory": "Listelerde bir veriyi bulmak için baştan sona aramak gerekir. Tıpkı sözlükte kelimenin baş harfine gidip anlamını hemen bulmak gibi çalışan <code>Dictionary&lt;string, int&gt;</code> yapısında her verinin bir anahtarı vardır: <code>puanlar[\"Ada\"] = 95;</code>. İkinci koleksiyonumuz <code>HashSet&lt;int&gt;</code> ise matematikteki küme gibidir: aynı değeri ikinci kez eklemeye çalışırsan sessizce yok sayar, tekrar izin vermez.<br><br>Bir anahtarın sözlükte olup olmadığını güvenle sormak için <code>.ContainsKey(\"Ada\")</code> çağrılır.<br><br><strong>Dikkat:</strong> Sözlük tanımında açısal parantez içinde iki tür (anahtar, değer) virgülle ayrılır; tek tür yazarsan derleme hatası alırsın.",
      "theoryCode": "var puanlar = new Dictionary<string, int>();\npuanlar[\"Ada\"] = 95;\nvar kume = new HashSet<int>();\nkume.Add(10);\nkume.Add(10);\nConsole.WriteLine(puanlar[\"Ada\"]);\nConsole.WriteLine(kume.Count);",
      "task": "1. Bir <code>Dictionary</code> ile bir <code>HashSet</code> oluşturup değer ekleyin.<br>2. Kümede aynı sayı eklemenin engellendiğini <code>Count</code> ile yazdırın.",
      "expectedOutput": "95\n1",
      "quiz": {
        "question": "var hs = new HashSet<int>(); hs.Add(4); hs.Add(4); hs.Add(7); Console.WriteLine(hs.Count); ne yazdırır?",
        "options": [
          "2",
          "3",
          "1",
          "ArgumentException fırlatır"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Sözlükte Ada'ya 95 puan atayın, kümeye iki kez 10 ekleyin ve puan ile küme boyutunu yazdırın.\n",
      "mustInclude": [
        "Dictionary<",
        "HashSet<",
        "Console.WriteLine"
      ],
      "errorMsg": "Anahtar-değer sözlüğünü, tekrarsız küme koleksiyonunu ve yazdırma adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 17,
      "lang": "CSharp",
      "unit": 2,
      "title": "17. Metot Tanımlama, void & return",
      "desc": "Tekrar kullanılabilir küçük iş makineleri (fonksiyonlar) kurma.",
      "theory": "Aynı hesaplamayı programın 10 farklı yerinde yeniden yazmak yerine onu paketleyip isim veririz; buna <strong>Metot</strong> denir. Metot dışarıdan girdi (parametre) alabilir ve işini bitirdiğinde sonuç üretebilir.<br><br>Eğer metot geriye bir değer döndürmeyecek, sadece ekrana yazı basmak gibi bir iş yapacaksa dönüş tipi <code>void</code> yazılır. Eğer hesapladığı bir sayıyı çağıran yere geri gönderecekse dönüş tipi (ör. <code>int</code>) yazılır ve sonuç <code>return</code> ile dışarı iletilir.<br><br><strong>Dikkat:</strong> Top-Level Statements dosyasında yazılan bağımsız metotların başına <code>static</code> eklenir ve <code>return</code> satırından sonra yazılan komutlar asla çalışmaz.",
      "theoryCode": "static int KareAl(int x) {\n    return x * x;\n}\nConsole.WriteLine(KareAl(6));",
      "task": "1. Tam sayı alıp karesini <code>return</code> ile döndüren bir <code>static</code> metot tanımlayın.<br>2. Metodu <code>6</code> ile çağırıp sonucu konsola yazdırın.",
      "expectedOutput": "36",
      "quiz": {
        "question": "static int Hesapla(int x) { return x * 2; return x * 3; } Console.WriteLine(Hesapla(4)); kodu ne yazdırır?",
        "options": [
          "12",
          "20",
          "8",
          "İki değer birden döndürür"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: int parametre alıp karesini döndüren KareAl metodunu yazıp KareAl(6) sonucunu konsola basın.\n",
      "mustInclude": [
        "return",
        "Console.WriteLine"
      ],
      "errorMsg": "Değer döndüren metot tanımını, dönüş ifadesini ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 18,
      "lang": "CSharp",
      "unit": 2,
      "title": "18. ref, out, TryParse & Metot Overloading",
      "desc": "Değişkeni referansla güncelleme ve çökmeden sayı ayrıştırma.",
      "theory": "Aynı metot adıyla farklı parametre sayıları tanımlamaya <strong>Overloading</strong> denir (ör. 2 veya 3 sayı toplayan <code>Topla</code>). Normalde metotlara gönderilen sayıların kopyası gider; orijinal değişkeni değiştirmek için parametreye <code>ref</code> eklenir.<br><br>Bir de <code>out</code> vardır: metodun normal <code>bool</code> dönüşü yanında dışarı ikinci bir sonuç çıkarmasını sağlar! İşte gerçek projelerde <code>Convert.ToInt32(\"abc\")</code> gibi programı çökertmek yerine kullandığımız <code>int.TryParse(\"42\", out int sayi)</code> tam olarak bunu yapar: dönüşüm başarılıysa <code>true</code> döner ve sayıyı <code>out</code> kutusuna koyar, başarısızsa çökmeden <code>false</code> döner.<br><br><strong>Dikkat:</strong> <code>ref</code> veya <code>out</code> kullanırken hem metot tanımında hem çağrı yerinde bu kelimeleri yazmak zorunludur.",
      "theoryCode": "static int Topla(int a, int b) { return a + b; }\nstatic int Topla(int a, int b, int c) { return a + b + c; }\nstatic void IkiKat(ref int n) { n *= 2; }\nint s = 5;\nIkiKat(ref s);\nbool ok = int.TryParse(\"42\", out int cevrilen);\nConsole.WriteLine(Topla(2, 3));\nConsole.WriteLine(s);\nConsole.WriteLine(ok);\nConsole.WriteLine(cevrilen);",
      "task": "1. İki farklı parametreli <code>Topla</code> metodu ile <code>ref</code> parametreli <code>IkiKat</code> metodunu yazıp çağırın.<br>2. \"42\" metnini <code>out</code> parametreli güvenli ayrıştırma metoduyla çevirip dört sonucu yazdırın.",
      "expectedOutput": "5\n10\nTrue\n42",
      "quiz": {
        "question": "bool ok = int.TryParse(\"12a\", out int n); Console.WriteLine($\"{ok}:{n}\"); kodu ne yazdırır?",
        "options": [
          "True:12",
          "False:0",
          "FormatException fırlatır",
          "False:12a"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Aşırı yüklenmiş Topla metotları, ref parametreli IkiKat ve \"42\" için güvenli ayrıştırma (out) çıktısını yazdırın.\n",
      "mustInclude": [
        "ref",
        "out",
        "TryParse",
        "Console.WriteLine"
      ],
      "errorMsg": "Aşırı yüklenmiş metotları, referans aktarımını, dışarı değer çıkaran güvenli ayrıştırma çağrısını ve çıktıları kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 19,
      "lang": "CSharp",
      "unit": 2,
      "title": "19. Nullable Tipler (?), ?? Operatörü & string.Join",
      "desc": "Boş (null) verilerle güvenli çalışma ve koleksiyonu metne çevirme.",
      "theory": "Veritabanından veya kullanıcı formundan bazen hiçbir değer gelmez; bu \"hiçlik\" durumuna <code>null</code> denir. C#'ta bir değişkenin boş olabileceğini açıkça söylemek için tipin sonuna soru işareti konur: <code>string? takmaAd = null;</code>. Değer gerçekten boşsa otomatik yedek atamak içinse iki soru işareti (<strong>Null-Coalescing</strong>) kullanılır: <code>takmaAd ?? \"Misafir\"</code>.<br><br>Ek olarak elindeki bir dizi veya listedeki elemanları tek satırda ayraçla birleştirip yazdırmak için <code>string.Join(\" | \", dizi)</code> yardımcısı çok sık kullanılır.<br><br><strong>Dikkat:</strong> Null olan bir değişken üzerinde doğrudan <code>.ToUpper()</code> çağırırsan program çöker; önce <code>??</code> ile güvenli bir yedek değere çekmelisin.",
      "theoryCode": "string? takmaAd = null;\nstring gorunen = takmaAd ?? \"Misafir\";\nstring[] moduller = { \"Core\", \"LINQ\", \"EF\" };\nConsole.WriteLine(gorunen);\nConsole.WriteLine(string.Join(\" | \", moduller));",
      "task": "1. Null olabilen <code>takmaAd</code> için <code>??</code> ile \"Misafir\" yedeğini atayın.<br>2. Diziyi <code>string.Join</code> ile \" | \" kullanarak birleştirip ikisini de yazdırın.",
      "expectedOutput": "Misafir\nCore | LINQ | EF",
      "quiz": {
        "question": "string? ad = null; string sonuc = ad ?? \"Misafir\"; Console.WriteLine(sonuc.Length); kodu ne yazdırır?",
        "options": [
          "0",
          "NullReferenceException fırlatır",
          "4",
          "7"
        ],
        "correctIndex": 3
      },
      "initialCode": "string? takmaAd = null;\nstring[] moduller = { \"Core\", \"LINQ\", \"EF\" };\n// GÖREV: Boş durum için yedek metin atayın ve diziyi \" | \" ayracıyla birleştirip ikisini de yazdırın.\n",
      "mustInclude": [
        "??",
        "string.Join",
        "Console.WriteLine"
      ],
      "errorMsg": "Boş değer için yedek atama operatörünü, dizi elemanlarını tek metne birleştiren çağrıyı ve çıktıları kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 20,
      "lang": "CSharp",
      "unit": 2,
      "title": "20. MİNİ PROJE: Personel Maaş, Prim & Bütçe Analizi",
      "desc": "Metot tanımlama, koleksiyon yineleme ve eşik sayacı bir arada.",
      "theory": "Harika ilerliyorsun! Döngüler, listeler ve kendi yardımcı metotlarını yazma becerisiyle 2. Bölümü bitirdin.<br><br>Şimdi bir İK bordro modülü kuracağız: Önce verilen maaş değerine %10 prim ekleyen kendi yardımcı <code>static</code> metodunu yaz. Ardından verilen maaş listesi üzerinde koleksiyon yineleme döngüsü kur; hem metodunu çağırarak tüm ödemeleri topla hem de primi eklenmiş maaşı 30000 TL ve üstü olan yüksek gelirli kişi sayısını say. Sonuçta iki satır özet yazdır.<br><br><strong>Dikkat:</strong> Toplam ödeme ve kişi sayacı değişkenlerini döngü dışında 0 ile başlatmayı unutma.",
      "theoryCode": "// İpucu: Yüzde on prim ekleyen yardımcı metot tanımlayın; liste üzerinde döngü kurup toplam ödemeyi ve yüksek gelirli personel sayısını biriktirip yazdırın.",
      "quiz": {
        "question": "int toplam = 0; var d = new int[] { 100, 200 }; foreach (var x in d) { int t = 0; t += x; } Console.WriteLine(toplam); ne yazdırır?",
        "options": [
          "0",
          "300",
          "200",
          "100"
        ],
        "correctIndex": 0
      },
      "initialCode": "var maaslar = new List<int> { 20000, 30000 };\n// GÖREV: %10 prim hesaplayan static bir metot tanımlayın; maaşları gezip toplam bordroyu ve net >= 30000 kişi sayısını yazdırın.\n",
      "mustInclude": [
        "return",
        "foreach",
        "$\"",
        "Console.WriteLine"
      ],
      "errorMsg": "Bordro modülünde yardımcı hesaplama metodunu, yineleme döngüsünü ve iki satırlık biçimli çıktıyı kontrol edin.",
      "isMiniProject": true,
      "task": "1. Maaş değerine %10 prim ekleyip sonucu döndüren yardımcı metot yazın.<br>2. Listedeki tüm maaşları yineleme döngüsüyle gezip toplam ödemeyi ve primli maaşı en az 30000 olan kişi adedini hesaplayın.<br>3. İki satır olarak <code>Toplam Bordro: 55000 TL</code> ve <code>Yüksek Gelirli: 1</code> yazdırın.",
      "expectedOutput": "Toplam Bordro: 55000 TL\nYüksek Gelirli: 1"
    },
    {
      "id": 21,
      "lang": "CSharp",
      "unit": 3,
      "title": "21. Sınıflar (class) & Nesne Üretimi (new)",
      "desc": "Kendi veri türlerini (mavi kopya / taslak) tasarlama.",
      "theory": "Şimdiye kadar sadece <code>int</code> veya <code>string</code> gibi tekil veriler tuttuk. Oysa gerçek dünyada bir Araba'nın hem markası hem hızı hem de davranışı vardır. İşte bu gerçek varlıkları modellemek için kurulan taslağa <strong>Sınıf (<code>class</code>)</strong> denir; bu tıpkı bir mimari ev projesidir.<br><br>Taslak tek başına yaşanabilir bir ev değildir; ondan bellekte somut bir araba ya da ev üretmek için <code>var a1 = new Araba();</code> yazarız. Buradaki <code>new</code> anahtar kelimesi taslaktan gerçek bir nesne (instance) yaratır ve özelliklerine nokta (<code>a1.Marka</code>) ile erişilir.<br><br><strong>Dikkat:</strong> Sınıf içindeki özelliklere dışarıdan ulaşabilmek için başına <code>public</code> erişim belirteci konmalıdır.",
      "theoryCode": "class Araba {\n    public string Marka = \"TOGG\";\n}\nvar a1 = new Araba();\nConsole.WriteLine(a1.Marka);",
      "task": "1. İçinde genel (<code>public</code>) bir alan bulunduran <code>Araba</code> sınıfı tanımlayın.<br>2. <code>new</code> ile nesne üretip alan değerini yazdırın.",
      "expectedOutput": "TOGG",
      "quiz": {
        "question": "class Kutu { int x = 5; } var k = new Kutu(); Console.WriteLine(k.x); kodu derlenirken ne olur?",
        "options": [
          "Ekrana nesnenin başlangıç değeri olan 5'i yazdırır",
          "Sınıf içi alanı varsayılan 0 alıp 0 yazdırır",
          "var yerine Kutu türü yazılırsa çıktı 5 olur",
          "Derleme hatası verir; alan varsayılan private'tır"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: Bir Araba sınıfı tanımlayın, ondan yeni nesne üretip markasını konsola yazdırın.\n",
      "mustInclude": [
        "class",
        "new",
        "Console.WriteLine"
      ],
      "errorMsg": "Sınıf şablonunu, nesne türetme işlemini ve özellik yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 22,
      "lang": "CSharp",
      "unit": 3,
      "title": "22. Yapıcı Metot (Constructor) & this",
      "desc": "Nesne doğduğu anda zorunlu başlangıç verisi alma.",
      "theory": "Bir <code>Kisi</code> nesnesi üretirken adını sonradan atamayı unutursak eksik veri oluşabilir. Nesne <code>new Kisi(\"Deniz\")</code> diye yaratıldığı saniye otomatik çalışan özel kurulum metoduna <strong>Constructor (Yapıcı Metot)</strong> denir.<br><br>Constructor'ın iki kesin kuralı vardır: adı <strong>sınıf adıyla birebir aynı</strong> olmalı ve <code>void</code> dahil hiçbir dönüş tipi yazılmamalıdır! Parametre adıyla (<code>ad</code>) sınıf alanının adı çakıştığında \"bu nesnenin alanı\" demek için <code>this.Ad = ad;</code> yazılır.<br><br><strong>Dikkat:</strong> Kurucu metoda yanlışlıkla <code>public void Kisi(...)</code> yazarsan o artık yapıcı metot değil sıradan bir metot olur ve otomatik çalışmaz.",
      "theoryCode": "class Kisi {\n    public string Ad;\n    public Kisi(string ad) { this.Ad = ad; }\n}\nvar k = new Kisi(\"Deniz\");\nConsole.WriteLine(k.Ad);",
      "task": "1. Sınıf adıyla birebir aynı olan ve parametre alan bir yapıcı metot tanımlayın.<br>2. Nesne üretip atanan adı konsola yazdırın.",
      "expectedOutput": "Deniz",
      "quiz": {
        "question": "class Uye { public void Uye() { } } şeklinde tanımlanan metot hakkında hangisi doğrudur?",
        "options": [
          "new Uye() anında otomatik çalışan geçerli bir yapıcıdır",
          "Yapıcı metot değildir; void yazdığı için normal metot sayılır",
          "Sadece static sınıflarda geçerli olan yıkıcı metottur",
          "Her zaman sınıfın ilk alanını null değerle başlatır"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Kisi sınıfında parametre alan constructor yazın; 'Deniz' ile örnekleyip Ad değerini yazdırın.\n",
      "mustInclude": [
        "class",
        "this",
        "Console.WriteLine"
      ],
      "errorMsg": "Sınıf yapısını, mevcut nesne referansı atamasını ve yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 23,
      "lang": "CSharp",
      "unit": 3,
      "title": "23. Özellikler (Properties: get/set) & Encapsulation",
      "desc": "Veriyi koruma altına alarak kontrollü okuma ve yazma sağlama.",
      "theory": "Alanları doğrudan <code>public</code> yapmak, banka bakiyesine dışarıdan kontrolsüzce <code>-9999</code> yazılmasına kapı aralar. Bunu önlemek ve veriyi sarmalamak (<strong>Encapsulation</strong>) için C# <strong>Özellikleri (Properties)</strong> kullanılır: <code>public string Sahip { get; set; }</code>.<br><br>Burada <code>get</code> okuma iznini, <code>set</code> ise yazma iznini temsil eder. Değerin sadece sınıf içinden değiştirilip dışarıdan yalnızca okunmasını istersen <code>private set;</code> yazabilirsin. Ayrıca nesne üretirken <code>new Hesap { Sahip = \"Ada\" }</code> biçiminde süslü parantezli <strong>Object Initializer</strong> sözdizimi kullanılabilir.<br><br><strong>Dikkat:</strong> Property adları C# geleneğinde büyük harfle (PascalCase, ör. <code>Sahip</code>) başlatılır.",
      "theoryCode": "class Hesap {\n    public string Sahip { get; set; }\n}\nvar h = new Hesap { Sahip = \"Ada\" };\nConsole.WriteLine(h.Sahip);",
      "task": "1. <code>{ get; set; }</code> yapısında bir özelliğe sahip sınıf yazın.<br>2. Nesne başlatıcıyla değer atayıp konsola yazdırın.",
      "expectedOutput": "Ada",
      "quiz": {
        "question": "public decimal Bakiye { get; private set; } özelliği için dış bir sınıftan hangi işlem yapılabilir?",
        "options": [
          "Okunabilir ancak sınıf dışından doğrudan yeni değer atanamaz",
          "Hem sınıf dışından okunur hem yeni değer atanabilir",
          "Sadece sınıf dışından değiştirilebilir fakat okunamaz",
          "Her çağrıda değeri otomatik olarak 0'a sıfırlanır"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Sahip özelliğine (get/set) sahip bir Hesap sınıfı kurup { Sahip = \"Ada\" } ile nesne üreterek yazdırın.\n",
      "mustInclude": [
        "class",
        "get",
        "set",
        "Console.WriteLine"
      ],
      "errorMsg": "Sınıf özelliğinin okuma/yazma erişim bloklarını ve yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 24,
      "lang": "CSharp",
      "unit": 3,
      "title": "24. Kalıtım (Inheritance: : base)",
      "desc": "Ortak özellikleri üst sınıfta toplayıp kod tekrarını bitirme.",
      "theory": "Bir hayvanat bahçesi uygulamasında Kedi, Köpek ve Kuş sınıflarının hepsinin ortak <code>Ad</code> alanı varsa bunu 3 ayrı sınıfa kopyalamayız. Ortak şablonu tek bir ata sınıfta (<code>Hayvan</code>) toplar ve alt sınıfları ondan türetiriz: <code>class Kus : Hayvan</code>.<br><br>Buradaki iki nokta üst üste (<code>:</code>) \"...sınıfından miras alır\" demektir. Alt sınıf üretilirken aldığı veriyi üst sınıfın kurucusuna devretmek için kurucu imzasının yanına <code>: base(ad)</code> eklenir.<br><br><strong>Dikkat:</strong> C#'ta bir sınıf aynı anda yalnızca <strong>bir</strong> ata sınıftan miras alabilir; üst sınıftaki <code>private</code> üyeler alt sınıfa geçmez.",
      "theoryCode": "class Hayvan {\n    public string Ad;\n    public Hayvan(string ad) { Ad = ad; }\n}\nclass Kus : Hayvan {\n    public Kus(string ad) : base(ad) {}\n}\nvar k = new Kus(\"Martı\");\nConsole.WriteLine(k.Ad);",
      "task": "1. Ata sınıf (<code>Hayvan</code>) ve ondan <code>:</code> ile miras alan alt sınıf (<code>Kus</code>) tanımlayın.<br>2. Üst kurucuyu <code>: base(...)</code> ile besleyip adı yazdırın.",
      "expectedOutput": "Martı",
      "quiz": {
        "question": "class A { public A(string s) { Console.WriteLine(s); } } class B : A { public B() : base(\"Merhaba\") {} } new B(); ne yazdırır?",
        "options": [
          "Hiçbir şey yazdırmaz",
          "Derleme hatası verir",
          "Merhaba",
          "B"
        ],
        "correctIndex": 2
      },
      "initialCode": "class Hayvan { public string Ad; public Hayvan(string ad) { Ad = ad; } }\n// GÖREV: Hayvan'dan türeyen ve : base(ad) kullanan Kus sınıfını yazıp 'Martı' adını konsola yazdırın.\n",
      "mustInclude": [
        "class",
        "base",
        "Console.WriteLine"
      ],
      "errorMsg": "Kalıtım sözdizimini, üst sınıf kurucu aktarımını ve yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 25,
      "lang": "CSharp",
      "unit": 3,
      "title": "25. Polimorfizm: virtual & override",
      "desc": "Aynı komuta farklı alt sınıfların kendi tarzıyla yanıt vermesi.",
      "theory": "Her şekil çizilir ama Daire yuvarlak, Kare köşeli çizilir. Alt sınıfların ata sınıftan aldığı bir davranışı kendine göre özelleştirebilmesine <strong>Polimorfizm (Çok Biçimlilik)</strong> denir.<br><br>C# burada güvenlik ister: ata sınıftaki metodun üzerine \"alt sınıflar bunu değiştirebilir\" izni vermek için <code>virtual</code> yazılır. Alt sınıf ise \"bu davranışı kendi kuralımla eziyorum\" demek için imzasına <code>override</code> ekler.<br><br><strong>Dikkat:</strong> Ata sınıfta <code>virtual</code> (veya <code>abstract</code>) olmayan normal bir metodu alt sınıfta <code>override</code> etmeye çalışırsan derleyici hata verir.",
      "theoryCode": "class Sekil {\n    public virtual void Ciz() { Console.WriteLine(\"Şekil\"); }\n}\nclass Daire : Sekil {\n    public override void Ciz() { Console.WriteLine(\"Daire Çizildi\"); }\n}\nvar d = new Daire();\nd.Ciz();",
      "task": "1. Üst sınıfta <code>virtual</code> bir metot tanımlayın.<br>2. Alt sınıfta <code>override</code> ile ezerek nesne üzerinden çağırın.",
      "expectedOutput": "Daire Çizildi",
      "quiz": {
        "question": "Ata sınıftaki 'public void Yaz()' metodu üzerinde 'virtual' yokken alt sınıfta 'public override void Yaz()' yazılırsa ne olur?",
        "options": [
          "Alt sınıf metodu ata metodu sorunsuz ezer",
          "Derleyici hata verir (override için virtual veya abstract gerekir)",
          "Her iki metot ardışık olarak birlikte çalışır",
          "Çalışma anında otomatik olarak en alttaki seçilir"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: virtual Ciz metoduna sahip Sekil sınıfı ve onu override eden Daire sınıfı yazıp 'Daire Çizildi' çıktısını üretin.\n",
      "mustInclude": [
        "virtual",
        "override",
        "Console.WriteLine"
      ],
      "errorMsg": "Üst sınıfta esneklik izni veren belirteci, alt sınıfta ezme belirtecini ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 26,
      "lang": "CSharp",
      "unit": 3,
      "title": "26. Abstract & Sealed Sınıflar",
      "desc": "Soyut temel şablon oluşturma ve miras almayı mühürleme.",
      "theory": "Gerçek dünyada soyut bir \"Ödeme\" kavramından tek başına işlem yapılmaz; mutlaka Kredi Kartı veya Havale gibi somut bir türü seçersin. Doğrudan <code>new Odeme()</code> ile üretilmesini istemediğimiz, yalnızca alt sınıflara ortak gövde sunan şablonlara <code>abstract class</code> denir.<br><br>Tam tersi durumda ise güvenlik veya tasarım gereği bir sınıfın daha fazla miras alınarak değiştirilmesini yasaklamak isteriz; bunun için başına <code>sealed class</code> yazarak sınıfı mühürleriz.<br><br><strong>Dikkat:</strong> <code>abstract</code> sınıftan doğrudan <code>new</code> ile nesne türetirsen derleme hatası (<code>CS0144</code>) alırsın; ancak ondan türeyen <code>sealed</code> alt sınıftan nesne üretebilirsin.",
      "theoryCode": "abstract class Odeme {\n    public string ParaBirimi = \"TL\";\n}\nsealed class KartOdeme : Odeme {\n    public void Bilgi() { Console.WriteLine(ParaBirimi); }\n}\nnew KartOdeme().Bilgi();",
      "task": "1. Bir soyut temel sınıf (<code>abstract</code>) ve ondan türeyen mühürlü sınıf (<code>sealed</code>) tanımlayın.<br>2. Alt sınıf üzerinden metodu çağırıp yazdırın.",
      "expectedOutput": "TL",
      "quiz": {
        "question": "abstract class Arac {} var a = new Arac(); kodu çalıştırılmak istendiğinde ne gerçekleşir?",
        "options": [
          "Bellekte boş bir Arac nesnesi başarıyla oluşturulur",
          "Alt sınıf yoksa otomatik olarak sealed sınıfa dönüşür",
          "Çalışma zamanında boş değer (null) döndürür",
          "CS0144 derleme hatası verir (abstract sınıftan new ile nesne üretilemez)"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: abstract Odeme temel sınıfı ve ondan türeyen sealed KartOdeme sınıfı yazıp ParaBirimi'ni yazdırın.\n",
      "mustInclude": [
        "abstract",
        "sealed",
        "Console.WriteLine"
      ],
      "errorMsg": "Soyut temel sınıfı, miras almayı kapatan mühürlü sınıfı ve çıktı metodunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 27,
      "lang": "CSharp",
      "unit": 3,
      "title": "27. Arayüzler (Interface) & Sözleşmeler",
      "desc": "Farklı sınıflara ortak yetenek kazandıran katı sözleşmeler.",
      "theory": "Bir önceki derste C#'ın çoklu sınıf kalıtımına izin vermediğini öğrendik. Peki birbirinden tamamen ilgisiz <code>Sms</code>, <code>Eposta</code> ve <code>Bildirim</code> sınıflarının hepsinde kesinlikle <code>Bildir()</code> metodu olmasını nasıl garantileriz? İşte burada <strong>Arayüz (<code>interface</code>)</strong> devreye girer!<br><br>Interface gövdesiz bir iş sözleşmesidir (ör. <code>void Bildir();</code>). Bir sınıf <code>class Sms : IBildirilebilir</code> diyerek bu sözleşmeyi imzaladığında içindeki tüm metotları yazmak zorundadır. Geleneksel olarak arayüz isimleri büyük <code>I</code> harfiyle başlar.<br><br><strong>Dikkat:</strong> Bir sınıf tek sınıftan miras alabilir ama virgülle ayırarak istediği kadar <code>interface</code> sözleşmesini aynı anda uygulayabilir.",
      "theoryCode": "interface IBildirilebilir {\n    void Bildir();\n}\nclass Sms : IBildirilebilir {\n    public void Bildir() { Console.WriteLine(\"SMS Gönderildi\"); }\n}\nnew Sms().Bildir();",
      "task": "1. Bir <code>interface</code> sözleşmesi (<code>IBildirilebilir</code>) tanımlayın.<br>2. Sözleşmeyi uygulayan sınıftan nesne üretip metodunu çalıştırın.",
      "expectedOutput": "SMS Gönderildi",
      "quiz": {
        "question": "C# dilinde aynı anda birden fazla sözleşme/yetenek kazandırmak isteyen bir sınıf için hangisi geçerlidir?",
        "options": [
          "Birden fazla sınıftan miras alıp en fazla bir interface uygular",
          "Interface uygulayan sınıflar başka sınıfın kurucusunu çağıramaz",
          "Tek sınıftan miras alabilir ama birden fazla interface uygulayabilir",
          "Bir interface içinde yalnızca public alanlar tanımlanır"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Bildir() imzalı IBildirilebilir arayüzü tanımlayın; Sms sınıfında uygulayıp çalıştırın.\n",
      "mustInclude": [
        "interface",
        "class",
        "Console.WriteLine"
      ],
      "errorMsg": "Sözleşme arayüzünü, uygulayan sınıfı ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 28,
      "lang": "CSharp",
      "unit": 3,
      "title": "28. Modern Veri Modelleri: record & Değer Eşitliği",
      "desc": "Tek satırda DTO veri modeli ve değer bazlı eşitlik karşılaştırması.",
      "theory": "İki farklı <code>class</code> kutusunun içindeki ad ve rol tamamen aynı olsa bile C# <code>==</code> dediğinde bellekteki adreslere (referansa) bakar ve <code>False</code> döner. Oysa API veya veritabanı modellerinde biz verinin içeriği aynıysa eşit sayılmasını isteriz.<br><br>C# 9+ ile gelen <code>record Uye(string Ad, string Rol);</code> bu sorunu tek satırda çözer! Hem kurucuyu ve <code>init</code> özelliklerini otomatik üretir hem de <strong>Değer Tabanlı Eşitlik (Value Equality)</strong> uygular; yani içerik aynıysa <code>u1 == u2</code> sonucu <code>True</code> çıkar.<br><br><strong>Dikkat:</strong> Konum parametreli <code>record</code> tanımlarken sonuna süslü parantez yerine noktalı virgül (<code>;</code>) koyman yeterlidir.",
      "theoryCode": "record Uye(string Ad, string Rol);\nvar u1 = new Uye(\"Ada\", \"Dev\");\nvar u2 = new Uye(\"Ada\", \"Dev\");\nConsole.WriteLine(u1 == u2);",
      "task": "1. Tek satırda konum parametreli bir <code>record</code> tanımlayın.<br>2. Aynı veriye sahip iki örneğin eşitliğini (<code>==</code>) konsola yazdırın.",
      "expectedOutput": "True",
      "quiz": {
        "question": "record Nokta(int X, int Y); var a = new Nokta(3, 4); var b = new Nokta(3, 4); Console.WriteLine(a == b); ne yazdırır?",
        "options": [
          "True",
          "False",
          "3, 4",
          "Derleme hatası verir"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Ad ve Rol alanlarına sahip Uye record'unu tanımlayın; iki aynı verili örneği == ile kıyaslayıp yazdırın.\n",
      "mustInclude": [
        "record",
        "==",
        "Console.WriteLine"
      ],
      "errorMsg": "Tek satırlık kayıt modelini, eşitlik karşılaştırmasını ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 29,
      "lang": "CSharp",
      "unit": 3,
      "title": "29. Static Sınıflar & Yardımcı Metotlar",
      "desc": "Nesne üretmeden doğrudan sınıf adıyla çağrılan araç kutuları.",
      "theory": "Matematik hesabı yaparken hiç <code>new Math()</code> yazdık mı? Hayır, doğrudan <code>Math.Max(3, 5)</code> deriz! Kendi içinde duruma bağlı veri saklamayan, yalnızca dışarıdan gelen girdiyi işleyip çıktı üreten araç kutularını <code>static class</code> içinde toplarız.<br><br>Böyle bir sınıftan <code>new</code> ile nesne üretilemez; içindeki tüm yardımcı metotlar da <code>public static</code> olur ve doğrudan <code>SinifAdi.MetotAdi()</code> biçiminde çağrılır.<br><br><strong>Dikkat:</strong> <code>static class</code> içinde normal (örnek/instance) alan veya metot tanımlamaya çalışırsan derleyici hata verir; her üyesi <code>static</code> olmalıdır.",
      "theoryCode": "static class VergiYardimci {\n    public static int KdvEkle(int tutar) { return tutar + (tutar * 20 / 100); }\n}\nConsole.WriteLine(VergiYardimci.KdvEkle(100));",
      "task": "1. Nesne üretmeden çalışan bir <code>static class</code> ve içinde KDV ekleyen metot tanımlayın.<br>2. Sınıf adıyla <code>100</code> için çağırıp sonucu yazdırın.",
      "expectedOutput": "120",
      "quiz": {
        "question": "static class Hesap { public int Topla(int a, int b) => a + b; } tanımı neden derleme hatası verir?",
        "options": [
          "static class içindeki metotlar tek satırda yazıldığı için",
          "static class içinde örnek (static olmayan) metot tanımlanamaz",
          "static class sadece void metotlar barındırabileceği için",
          "Metot dönüş tipi yerine var yazılmadığı için"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: static class VergiYardimci ve KdvEkle(int tutar) metodunu yazıp 100 için sonucu yazdırın.\n",
      "mustInclude": [
        "static",
        "class",
        "Console.WriteLine"
      ],
      "errorMsg": "Statik sınıf yapısını, yardımcı metot bildirimini ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 30,
      "lang": "CSharp",
      "unit": 3,
      "title": "30. MİNİ PROJE: OOP Envanter & Stok Yönetim Servisi",
      "desc": "Sınıf içi davranış metodu, List<T> ve çoklu ürün stok özeti.",
      "theory": "Tebrikler! Nesne Yönelimli Programlama bölümünün tüm taşlarını yerine oturttun.<br><br>Şimdi gerçek bir depo servisi yazalım: İçinde ürün adı, stok miktarı ve stok düşme davranışı (metodu) barındıran bir ürün sınıfı kur. Dinamik tip güvenli koleksiyona 50 adet Kalem ile 25 adet Defter ekle; ardından Kalem üzerinden 10 adet satış düşümü yap. Son adımda tüm envanteri gezerek her kalemin güncel stokunu ve en altta tüm deponun toplam stok adetini yazdır.<br><br><strong>Dikkat:</strong> Stok düşme işlemi nesne içindeki veriyi doğrudan güncellediği için özet döngüsünde Kalem 40 görünmelidir.",
      "theoryCode": "// İpucu: Ürün modeli içinde stok azaltma davranışı tanımlayın; iki farklı ürünü genel koleksiyona ekleyip ilk kalemden düşüm yaparak satır satır özet ile toplamı yazdırın.",
      "quiz": {
        "question": "var stok = new List<Urun>(); stok.Add(new Urun { Ad = \"Kalem\", Stok = 50 }); yapısında stok.Add(\"Silgi\"); yazılırsa ne olur?",
        "options": [
          "\"Silgi\" metnini otomatik olarak yeni bir Urun adına dönüştürür",
          "Stok değerini varsayılan 0 yapıp listeye ekler",
          "Çalışma anında sessizce görmezden gelir",
          "Derleme anında tip hatası verir (yalnızca Urun nesnesi kabul edilir)"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: Ad, Stok ve StokDus(int adet) metoduna sahip Urun sınıfı kurun; Kalem(50) ve Defter(25) ekleyip Kalem'den 10 düşerek stok özetini ve toplamı yazdırın.\n",
      "mustInclude": [
        "class",
        "List<",
        "foreach",
        "Console.WriteLine"
      ],
      "errorMsg": "Depo servisinde ürün model şablonunu, dinamik koleksiyon kullanımını, yineleme akışını ve çıktı biçimini kontrol edin.",
      "isMiniProject": true,
      "task": "1. Ad, Stok özellikleri ve adet kadar stok azaltan bir metot içeren ürün şablonu tanımlayın.<br>2. Tip güvenli dinamik listeye Kalem (50) ve Defter (25) ekleyip Kalem nesnesinden 10 adet düşüm yapın.<br>3. Sırayla <code>Kalem: 40</code>, <code>Defter: 25</code> ve <code>Toplam Stok: 65</code> çıktılarını üretin.",
      "expectedOutput": "Kalem: 40\nDefter: 25\nToplam Stok: 65"
    },
    {
      "id": 31,
      "lang": "CSharp",
      "unit": 4,
      "title": "31. Hata Yönetimi: try, catch & finally",
      "desc": "Beklenmeyen hatalarda programı çökertmeden güvenli kapanış sağlama.",
      "theory": "Gerçek uygulamalarda ağ kopabilir, kullanıcı yanlış formatta metin girebilir veya dosya silinmiş olabilir. Riskli kodu doğrudan çalıştırırsak program aniden çöker. Bu yüzden riskli satırları <code>try { ... }</code> güvenlik ağına alırız.<br><br>İçeride hata oluştuğunda akış atlayıp <code>catch (Exception ex) { ... }</code> bloğuna geçer. En sondaki <code>finally { ... }</code> bloğu ise hata çıksa da çıkmasa da temizlik işleri için <strong>her durumda mutlaka</strong> çalışır.<br><br><strong>Dikkat:</strong> Yakaladığın hatanın detay mesajını kullanıcıya veya loga aktarmak için <code>ex.Message</code> özelliğini okuyabilirsin.",
      "theoryCode": "try {\n    int x = int.Parse(\"abc\");\n} catch (Exception ex) {\n    Console.WriteLine(\"Hata yakalandı\");\n} finally {\n    Console.WriteLine(\"İşlem bitti\");\n}",
      "task": "1. Riskli kod için <code>try / catch / finally</code> bloklarını eksiksiz kurun.<br>2. Hata yakalama ve son kapanış mesajlarını konsola yazdırın.",
      "expectedOutput": "Hata yakalandı\nİşlem bitti",
      "quiz": {
        "question": "try { int x = int.Parse(\"abc\"); Console.WriteLine(\"A\"); } catch { Console.WriteLine(\"B\"); } finally { Console.WriteLine(\"C\"); } ne yazdırır?",
        "options": [
          "A ardından C",
          "B ardından C",
          "Sadece B",
          "A, B ve C"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: try içinde int.Parse(\"abc\") çalıştırın; catch ile 'Hata yakalandı', finally ile 'İşlem bitti' yazdırın.\n",
      "mustInclude": [
        "try",
        "catch",
        "finally",
        "Console.WriteLine"
      ],
      "errorMsg": "Koruma bloğu, hata yakalama dalı, her durumda çalışan son temizlik bloğu ve çıktıları kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 32,
      "lang": "CSharp",
      "unit": 4,
      "title": "32. İş Kuralı Doğrulama & throw",
      "desc": "Geçersiz iş mantığında kontrollü biçimde hata fırlatma.",
      "theory": "Bazen kod sözdizimi olarak kusursuzdur ama iş kuralına aykırıdır; örneğin bir banka hesabına <code>-10 TL</code> yatırmak gibi! Bunu sessizce geçiştirmek yerine <code>throw new Exception(\"Geçersiz tutar\");</code> diyerek alarmı kendimiz çalarız.<br><br><code>throw</code> çalıştığı anda metot orada kesilir ve kontrol, çağıran taraftaki <code>catch (Exception ex)</code> bloğuna fırlatılır; orada <code>ex.Message</code> üzerinden gönderdiğimiz uyarı metnini yakalarız.<br><br><strong>Dikkat:</strong> Bilinçli fırlatacağın hatayı mutlaka anlamlı bir mesajla üret ve çağıran katmanda yakalamayı unutma.",
      "theoryCode": "static void Yatir(int tutar) {\n    if (tutar <= 0) throw new Exception(\"Geçersiz tutar\");\n}\ntry {\n    Yatir(-10);\n} catch (Exception ex) {\n    Console.WriteLine(ex.Message);\n}",
      "task": "1. Tutar sıfır veya altındaysa <code>throw</code> ile özel mesajlı hata fırlatan metot yazın.<br>2. Eksi tutarla çağırıp hatayı yakalayarak <code>ex.Message</code> bilgisini yazdırın.",
      "expectedOutput": "Geçersiz tutar",
      "quiz": {
        "question": "static void Test(int n) { if (n < 0) throw new Exception(\"Eksi\"); Console.Write(\"OK\"); } Test(-1); catch bloğunda ex.Message nedir?",
        "options": [
          "Eksi",
          "OK",
          "Eksi OK",
          "Null"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: tutar <= 0 ise 'Geçersiz tutar' hatası fırlatan Yatir metodunu yazıp -10 için ex.Message'ı yakalayarak yazdırın.\n",
      "mustInclude": [
        "throw",
        "try",
        "catch",
        "Console.WriteLine"
      ],
      "errorMsg": "Bilinçli hata fırlatma komutunu, koruma yakalama bloğunu ve mesaj çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 33,
      "lang": "CSharp",
      "unit": 4,
      "title": "33. Lambda İfadeleri (=>) & Func<T> Delegeleri",
      "desc": "Tek satırlık anonim fonksiyonlar yazma ve bir değişkende saklama.",
      "theory": "LINQ sorgularına geçmeden önce o meşhur <code>x =&gt; x * x</code> yazımının sırrını çözelim! Normal metot yazmak uzun sürdüğünde tek satırlık adsız (anonim) bir fonksiyon yazarız; buna <strong>Lambda İfadesi</strong> denir.<br><br>Okun (<code>=&gt;</code>) sol tarafı giren parametreyi (<code>x</code> veya <code>(a, b)</code>), sağ tarafıysa dönecek formülü belirtir. Böyle bir fonksiyonu değişkende saklamak için C# hazır <code>Func&lt;Girdi, Cikti&gt;</code> temsilcisini sunar; örneğin <code>Func&lt;int, int&gt; kare = x =&gt; x * x;</code> satırındaki son tür her zaman dönüş tipidir.<br><br><strong>Dikkat:</strong> Değer döndürmeyen lambdalar için <code>Action</code>, değer döndürenler için son parametresi dönüş tipi olan <code>Func&lt;...&gt;</code> kullanılır.",
      "theoryCode": "Func<int, int> kare = x => x * x;\nFunc<int, int, int> topla = (a, b) => a + b;\nConsole.WriteLine(kare(6));\nConsole.WriteLine(topla(10, 15));",
      "task": "1. Bir <code>Func&lt;int, int&gt;</code> ile karesini alan, bir <code>Func&lt;int, int, int&gt;</code> ile toplama yapan iki lambda tanımlayın.<br>2. <code>6</code>'nın karesini ve <code>10 + 15</code> sonucunu yazdırın.",
      "expectedOutput": "36\n25",
      "quiz": {
        "question": "Func<int, int, int> islem = (a, b) => a * b; Console.WriteLine(islem(4, 5)); kodu ne yazdırır?",
        "options": [
          "9",
          "Func<int>",
          "20",
          "Derleme hatası verir"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Tek parametreli kare alan ve iki parametreli toplama yapan iki lambda (Func) tanımlayıp 6'nın karesi ile 10+15 sonucunu yazdırın.\n",
      "mustInclude": [
        "Func<",
        "=>",
        "Console.WriteLine"
      ],
      "errorMsg": "Değer döndüren delege tipini, ok operatörlü kısa anonim fonksiyon ifadesini ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 34,
      "lang": "CSharp",
      "unit": 4,
      "title": "34. LINQ Giriş: Where ile Filtreleme",
      "desc": "Az önce öğrendiğin lambda oklarıyla koleksiyonları tek cümlede süzme.",
      "theory": "Artık lambda oklarının (<code>x =&gt; ...</code>) ne yaptığını bildiğine göre C#'ın en sevilen gücü olan <strong>LINQ</strong> (Language Integrated Query) ile tanışabilirsin.<br><br>Eskiden bir listeden 10'dan büyük sayıları ayıklamak için boş liste açar, <code>foreach</code> kurar ve içine <code>if</code> yazardık. LINQ ile tek satır yeterlidir: <code>sayilar.Where(x =&gt; x &gt; 10).ToList()</code>! Buradaki <code>.Where(...)</code> içine her eleman için <code>true</code>/<code>false</code> üreten bir lambda alır ve sadece şartı geçenleri tutar.<br><br><strong>Dikkat:</strong> <code>.Where(...)</code> tembel bir sorgu döndürür; sonuçları hemen gerçek listeye çevirip <code>.Count</code> okumak için sonuna <code>.ToList()</code> eklemek iyi bir alışkanlıktır.",
      "theoryCode": "var sayilar = new List<int> { 5, 18, 8, 25 };\nvar buyukler = sayilar.Where(x => x > 10).ToList();\nConsole.WriteLine(buyukler.Count);",
      "task": "1. Verilen listeden 10'dan büyük sayıları <code>.Where(...)</code> ile filtreleyip listeye çevirin.<br>2. Filtrelenen listenin eleman sayısını konsola yazdırın.",
      "expectedOutput": "2",
      "quiz": {
        "question": "var sayilar = new List<int> { 3, 12, 7, 15 }; Console.WriteLine(sayilar.Where(x => x > 10).Count()); ne yazdırır?",
        "options": [
          "4",
          "27",
          "12, 15",
          "2"
        ],
        "correctIndex": 3
      },
      "initialCode": "var sayilar = new List<int> { 5, 18, 8, 25 };\n// GÖREV: 10'dan büyük elemanları LINQ Where ile süzüp ToList() sonrası eleman sayısını yazdırın.\n",
      "mustInclude": [
        "Where",
        "=>",
        "Console.WriteLine"
      ],
      "errorMsg": "Sorgu filtreleme metodunu, lambda koşul okunu ve çıktı satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 35,
      "lang": "CSharp",
      "unit": 4,
      "title": "35. LINQ Dönüştürme & Sıralama: Select & OrderBy",
      "desc": "Koleksiyon öğelerini sıraya dizme ve yeni biçime dönüştürme.",
      "theory": "LINQ metotlarının en güçlü yanı tıpkı fabrikadaki bir üretim bandı gibi art arda zincirlenebilmesidir: birinin çıkardığı veri doğrudan sonrakine girer.<br><br><code>.OrderBy(x =&gt; x)</code> elemanları küçükten büyüğe sıralar (büyükten küçüğe için <code>.OrderByDescending(...)</code>). Ardından gelen <code>.Select(x =&gt; x * 2)</code> ise süzmeden farklı olarak her bir elemanın formunu değiştirir ve dönüştürülmüş yeni bir seri üretir.<br><br><strong>Dikkat:</strong> Sıra önemlidir: önce dönüştürüp sonra sıralamak ile önce sıralayıp sonra dönüştürmek farklı sonuçlar veya maliyetler doğurabilir.",
      "theoryCode": "var notlar = new List<int> { 30, 10, 20 };\nvar sonuc = notlar.OrderBy(x => x).Select(x => x * 2).ToList();\nConsole.WriteLine(string.Join(\", \", sonuc));",
      "task": "1. Listeyi <code>OrderBy</code> ile sıralayıp <code>Select</code> ile her sayıyı 2 ile çarpın.<br>2. Sonucu <code>string.Join</code> ile birleştirip konsola yazdırın.",
      "expectedOutput": "20, 40, 60",
      "quiz": {
        "question": "var d = new List<int> { 5, 2, 8 }; var s = d.OrderByDescending(x => x).Select(x => x + 1).ToList(); Console.WriteLine(s[0]); ne yazdırır?",
        "options": [
          "9",
          "3",
          "6",
          "8"
        ],
        "correctIndex": 0
      },
      "initialCode": "var notlar = new List<int> { 30, 10, 20 };\n// GÖREV: Önce sıralayıp sonra her elemanı 2 ile çarparak ', ' ile birleştirip yazdırın.\n",
      "mustInclude": [
        "OrderBy",
        "Select",
        "Console.WriteLine"
      ],
      "errorMsg": "Sıralama ve dönüştürme LINQ zincirini ile birleştirilmiş çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 36,
      "lang": "CSharp",
      "unit": 4,
      "title": "36. LINQ Özetleme & Arama: FirstOrDefault, Any & Sum",
      "desc": "Tek bir boolean cevap, ilk eşleşme veya toplam hesaplama.",
      "theory": "Her zaman yeni bir liste üretmeyiz; bazen tek bir özet cevap ararız: \"Hiç 90 üstü alan var mı?\", \"50'den büyük ilk not kaç?\", \"Toplam puan nedir?\"<br><br><code>.Any(p =&gt; ...)</code> şartı sağlayan en az bir öğe varsa <code>True</code> döner. <code>.FirstOrDefault(p =&gt; ...)</code> aranan ilk elemanı getirir, yoksa programın çökmesini engelleyip varsayılan değer (<code>null</code> veya <code>0</code>) döner. <code>.Sum()</code> ise tüm sayıları tek komutla toplar.<br><br><strong>Dikkat:</strong> Klasik <code>First()</code> metodu eleman bulamazsa hata fırlatır; güvenli projelerde daima <code>FirstOrDefault()</code> tercih edilir.",
      "theoryCode": "var puanlar = new List<int> { 40, 75, 95 };\nConsole.WriteLine(puanlar.Any(p => p >= 90));\nConsole.WriteLine(puanlar.FirstOrDefault(p => p > 50));\nConsole.WriteLine(puanlar.Sum());",
      "task": "1. 90 üstü puan olup olmadığını <code>Any</code> ile kontrol edin.<br>2. <code>FirstOrDefault</code> (50 üstü) ve <code>Sum</code> sonuçlarını alt alta yazdırın.",
      "expectedOutput": "True\n75\n210",
      "quiz": {
        "question": "var notlar = new List<int> { 10, 20 }; Console.WriteLine(notlar.FirstOrDefault(n => n > 50)); kodu ne yazdırır?",
        "options": [
          "InvalidOperationException fırlatır",
          "null",
          "0",
          "False"
        ],
        "correctIndex": 2
      },
      "initialCode": "var puanlar = new List<int> { 40, 75, 95 };\n// GÖREV: LINQ varlık testi, ilk eşleşme ve toplam hesaplamalarını konsola yazdırın.\n",
      "mustInclude": [
        "Any",
        "FirstOrDefault",
        "Sum",
        "Console.WriteLine"
      ],
      "errorMsg": "Varlık kontrolü, ilk eşleşme ve toplam LINQ metotlarının tümünü kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 37,
      "lang": "CSharp",
      "unit": 4,
      "title": "37. Nesne Listeleri Üzerinde LINQ Sorguları",
      "desc": "Gerçek uygulamalarda sınıf ve record listelerini alanlara göre sorgulama.",
      "theory": "Sadece sayı listelerinde değil, asıl kurumsal uygulamalarda LINQ nesne listeleri üzerinde parlar! E-ticaret veritabanından gelen <code>List&lt;Urun&gt;</code> içinde fiyatı 100 TL üzeri olanların yalnızca adını seçmek istediğimizi düşün.<br><br>Lambda değişkeni <code>u</code> bu kez bir sayı değil bütün bir <code>Urun</code> nesnesini temsil eder; dolayısıyla nokta koyarak özelliklerine ulaşırız: <code>urunler.Where(u =&gt; u.Fiyat &gt;= 100).Select(u =&gt; u.Ad).ToList()</code>. Tek bir okunaklı cümleyle hem filtreledik hem alan seçtik!<br><br><strong>Dikkat:</strong> <code>Select</code> sonrası artık elinde <code>Urun</code> listesi değil <code>string</code> (sadece adlardan oluşan) listesi vardır.",
      "theoryCode": "record Urun(string Ad, int Fiyat);\nvar urunler = new List<Urun> { new Urun(\"Kalem\", 25), new Urun(\"Kulaklık\", 450), new Urun(\"Klavye\", 700) };\nvar pahalilar = urunler.Where(u => u.Fiyat >= 100).Select(u => u.Ad).ToList();\nConsole.WriteLine(string.Join(\", \", pahalilar));",
      "task": "1. Verilen <code>record Urun</code> listesinde fiyatı 100 ve üzeri olanların yalnızca adlarını LINQ ile seçin.<br>2. Virgülle birleştirip konsola yazdırın.",
      "expectedOutput": "Kulaklık, Klavye",
      "quiz": {
        "question": "record Kisi(string Ad, int Yas); var k = new List<Kisi> { new Kisi(\"Ali\", 20) }; k.Select(x => x.Ad).ToList() hangi tür liste üretir?",
        "options": [
          "List<Kisi>",
          "List<string>",
          "List<int>",
          "Dictionary<string, int>"
        ],
        "correctIndex": 1
      },
      "initialCode": "record Urun(string Ad, int Fiyat);\nvar urunler = new List<Urun> { new Urun(\"Kalem\", 25), new Urun(\"Kulaklık\", 450), new Urun(\"Klavye\", 700) };\n// GÖREV: Fiyatı >= 100 olan ürünlerin adlarını LINQ ile filtreleyip seçerek yazdırın.\n",
      "mustInclude": [
        "Where",
        "Select",
        "Console.WriteLine"
      ],
      "errorMsg": "Nesne listesi üzerinde filtreleme ve alan seçme LINQ sorgularını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 38,
      "lang": "CSharp",
      "unit": 4,
      "title": "38. Kaynak Yönetimi & using Bildirimi",
      "desc": "Dosya ve veritabanı bağlantılarını bellek sızıntısı olmadan kapatma.",
      "theory": "Bir dosya açtığında veya veritabanına bağlandığında işletim sistemi sana geçici bir kaynak verir; işin bitince kapatmazsan program bellek sızıntısı yaşar ve dosya kilitli kalır.<br><br>C# 8+ ile <code>using var f = new DosyaAkisi();</code> yazdığında kapsam (metot veya blok) sona erdiği anda C# o nesnenin <code>Dispose()</code> temizlik metodunu arka planda <strong>otomatik</strong> çağırır.<br><br><strong>Dikkat:</strong> Kod dosyasının en tepesindeki kütüphane çağıran <code>using System;</code> ile buradaki bellek temizleyen <code>using var ...</code> bildirimi birbirinden farklıdır; karıştırma!",
      "theoryCode": "class DosyaAkisi {\n    public string Ad = \"rapor.txt\";\n    public void Dispose() {}\n}\nusing var f = new DosyaAkisi();\nConsole.WriteLine(f.Ad);",
      "task": "1. Verilen kaynak nesnesini <code>using var</code> bildirimiyle tanımlayın.<br>2. Kaynağın dosya adını konsola yazdırın.",
      "expectedOutput": "rapor.txt",
      "quiz": {
        "question": "using var a = new DosyaAkisi(); bildirimi tanımlandığı bloktan çıkıldığı anda neyi otomatik çağırır?",
        "options": [
          "a.CloseAll()",
          "a.Finalize()",
          "a.Delete()",
          "a.Dispose()"
        ],
        "correctIndex": 3
      },
      "initialCode": "class DosyaAkisi { public string Ad = \"rapor.txt\"; public void Dispose() {} }\n// GÖREV: Kaynak güvenliği için using bildirimiyle nesne oluşturup adını konsola yazdırın.\n",
      "mustInclude": [
        "using",
        "Console.WriteLine"
      ],
      "errorMsg": "Otomatik kaynak temizleme sağlayan bildirim sözcüğünü ve yazdırma satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 39,
      "lang": "CSharp",
      "unit": 4,
      "title": "39. Asenkron Programlama: async, await, Task & Task<T>",
      "desc": "Uygulamayı kilitlemeden veri bekleyen modern .NET servisleri.",
      "theory": "İnternetten veri indirirken veya veritabanı sorgusu beklerken tüm uygulamanın donmasını istemeyiz. Restoranda yemek pişerken garsonun diğer masalara da bakabilmesi gibi çalışan yapıya <strong>Asenkron Programlama</strong> denir.<br><br>Asenkron bir metodun başına <code>async</code> konur. Değer döndürmüyorsa dönüş tipi <code>Task</code> olur; geriye örneğin tam sayı döndürecekse <code>Task&lt;int&gt;</code> yazılır. İçeride bekleme yapılacak satırların başına <code>await</code> eklenir ve çağıran kod da <code>await</code> ile cevabı alır.<br><br><strong>Dikkat:</strong> Asenkron metot adlarının sonuna <code>Async</code> eki koymak (<code>BaglanAsync</code>) .NET topluluk standardıdır; zorunlu olmadıkça <code>async void</code> yazılmaz.",
      "theoryCode": "static async Task BaglanAsync() {\n    await Task.Delay(10);\n    Console.WriteLine(\"Bağlantı Hazır\");\n}\nstatic async Task<int> PuanGetirAsync() {\n    var puan = await Task.FromResult(980);\n    return puan;\n}\nawait BaglanAsync();\nint sonuc = await PuanGetirAsync();\nConsole.WriteLine(sonuc);",
      "task": "1. İşlem bekleyen bir <code>async Task</code> metodu ve tam sayı döndüren bir <code>async Task&lt;int&gt;</code> servisi tanımlayın.<br>2. İkisini de <code>await</code> ile çağırıp çıktıları konsola yazdırın.",
      "expectedOutput": "Bağlantı Hazır\n980",
      "quiz": {
        "question": "static async Task<string> VeriAsync() { return \"Hazır\"; } metodundan \"Hazır\" değerini almak için çağrı nasıl yazılır?",
        "options": [
          "string s = await VeriAsync();",
          "Task<string> s = await VeriAsync();",
          "string s = VeriAsync();",
          "async string s = VeriAsync();"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: 'Bağlantı Hazır' yazdıran async Task ve 980 döndüren async Task<int> metotlarını yazıp await ile çalıştırın.\n",
      "mustInclude": [
        "async",
        "await",
        "Task<",
        "Console.WriteLine"
      ],
      "errorMsg": "Asenkron görev metotlarını, bekleme ifadesini, değer döndüren görev tipini ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 40,
      "lang": "CSharp",
      "unit": 4,
      "title": "40. MİNİ PROJE: .NET 9 Sipariş Analiz & Doğrulama Motoru",
      "desc": "Record, List<T>, LINQ Count/Sum, hata koruma ve async/await akışı.",
      "theory": "Harikasın! Hata yönetimi, lambda okları, LINQ sorguları ve asenkron akışları tek merkezde birleştirme zamanı.<br><br>Verilen sipariş kayıt modeliyle içinde iki onaylı (500 ve 250 TL) ile bir onaysız (300 TL) kayıt bulunan dinamik liste kur. Asenkron bir görev içinde hata koruma bloğu altında yalnızca onaylı kayıtları süzerek hem onaylı sipariş adetini hem onaylı toplam tutarı hesapla ve iki satır hâlinde raporla.<br><br><strong>Dikkat:</strong> Adet ve tutar değerlerinin ikisi de yalnızca onaylı kayıtlar üzerinden gelmelidir.",
      "theoryCode": "// İpucu: Kayıt modelini ve dinamik koleksiyonu kurun; asenkron blok ile hata koruma altında süzme, adet sayma ve toplam sorgularını birleştirip iki satır rapor yazdırın.",
      "quiz": {
        "question": "var list = new List<Siparis> { new Siparis(\"A\", 400, true), new Siparis(\"B\", 300, false) }; list.Where(s => s.Onayli).Sum(s => s.Tutar) kaç döner?",
        "options": [
          "700",
          "300",
          "400",
          "1"
        ],
        "correctIndex": 2
      },
      "initialCode": "record Siparis(string Urun, int Tutar, bool Onayli);\n// GÖREV: Onaylı siparişleri süzüp asenkron + hata korumalı metot içinde 'Onaylı Adet: 2' ve 'Onaylı Toplam: 750 TL' yazdırın.\n",
      "mustInclude": [
        "record",
        "List<",
        "Where",
        "Sum",
        "try",
        "catch",
        "async",
        "Console.WriteLine"
      ],
      "errorMsg": "Analiz motorunda veri kaydı, genel liste, filtreleme ve toplama sorguları, hata koruma bloğu ve asenkron çıktıyı kontrol edin.",
      "isMiniProject": true,
      "task": "1. Verilen sipariş kaydıyla içinde onaylı (500 ve 250) ve onaysız (300) öğeler bulunan genel liste kurun.<br>2. Hata korumalı ve asenkron çalışan görev içinde yalnızca onaylı kayıtları süzüp adet ve toplam tutarı hesaplayın.<br>3. İki satır hâlinde <code>Onaylı Adet: 2</code> ve <code>Onaylı Toplam: 750 TL</code> yazdırın.",
      "expectedOutput": "Onaylı Adet: 2\nOnaylı Toplam: 750 TL"
    },
    {
      "id": 41,
      "lang": "CSharp",
      "unit": 5,
      "title": "41. Kullanıcı Girdisi (Console.ReadLine) & Doğrulama",
      "desc": "Sabit veri yerine kullanıcıdan çalışma anında dinamik girdi okuma.",
      "theory": "Şimdiye kadar tüm değerleri kodun içine sabit yazdık; oysa gerçek konsol programları kullanıcıyla etkileşir. Klavyeden bir satır metin okumak için <code>Console.ReadLine()</code> çağrılır ve kullanıcı Enter'a basana kadar program bekler.<br><br>Okunan değer daima <code>string?</code> (metin) olarak gelir; yaş veya fiyat gibi sayı lazımsa daha önce öğrendiğimiz <code>int.TryParse(girdi, out int yas)</code> ile çökmeden sayıya çeviririz. Bu sandbox'ta girdileri kodun başındaki <code>// INPUT: ...</code> satırlarıyla otomatik besleyebilirsin.<br><br><strong>Dikkat:</strong> <code>Console.ReadLine()</code> boş gelebileceği için <code>??</code> yedeği veya <code>TryParse</code> doğrulaması kurmak iyi bir mühendislik alışkanlığıdır.",
      "theoryCode": "// INPUT: Ada\n// INPUT: 25\nstring ad = Console.ReadLine() ?? \"Misafir\";\nstring yasGirdi = Console.ReadLine() ?? \"0\";\nint.TryParse(yasGirdi, out int yas);\nConsole.WriteLine($\"{ad}: {yas}\");",
      "task": "1. Verilen girdi akışından önce ad metnini, ardından yaş metnini <code>Console.ReadLine()</code> ile okuyun.<br>2. Yaşı güvenli sayıya çevirip <code>Ada: 25</code> biçiminde konsola yazdırın.",
      "expectedOutput": "Ada: 25",
      "quiz": {
        "question": "// INPUT: 15\nstring s = Console.ReadLine() ?? \"0\"; int.TryParse(s, out int n); Console.WriteLine(n + 5); ne yazdırır?",
        "options": [
          "155",
          "20",
          "5",
          "Derleme hatası verir"
        ],
        "correctIndex": 1
      },
      "initialCode": "// INPUT: Ada\n// INPUT: 25\n// GÖREV: Sırayla ad ve yaş satırlarını okuyup güvenli dönüştürme sonrası 'Ada: 25' yazdırın.\n",
      "mustInclude": [
        "ReadLine",
        "TryParse",
        "Console.WriteLine"
      ],
      "errorMsg": "Kullanıcı satır girdisi okuma çağrısını, güvenli sayı ayrıştırmasını ve yazdırma adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 42,
      "lang": "CSharp",
      "unit": 5,
      "title": "42. Etkileşimli Konsol Menü Döngüsü (while + switch)",
      "desc": "Çıkış seçilene kadar çalışan gerçek CLI uygulama döngüsü kurma.",
      "theory": "ATM veya rehber gibi konsol uygulamaları tek soru sorup kapanmaz; kullanıcı çıkış seçeneğini girene kadar menüyü tekrar tekrar döndürür.<br><br>Bunu kurmak için <code>bool calisiyor = true;</code> bayrağı açılır ve <code>while (calisiyor)</code> içinde <code>Console.ReadLine()</code> ile seçim okunur. Ardından <code>switch</code> veya <code>if</code> ile <code>\"1\"</code> gelirse ilgili işlem yapılır, <code>\"0\"</code> gelirse <code>calisiyor = false;</code> yapılıp döngüden temizce çıkılır.<br><br><strong>Dikkat:</strong> Çıkış koşulunu güncellemezsen menü döngüsü sonsuza dek devam eder!",
      "theoryCode": "// INPUT: 1\n// INPUT: 0\nbool aktif = true;\nwhile (aktif) {\n    string secim = Console.ReadLine() ?? \"0\";\n    if (secim == \"1\") Console.WriteLine(\"Liste Açıldı\");\n    else if (secim == \"0\") { Console.WriteLine(\"Çıkış Yapıldı\"); aktif = false; }\n}",
      "task": "1. <code>aktif</code> bayrağına bağlı bir <code>while</code> döngüsü içinde <code>Console.ReadLine()</code> ile seçim okuyun.<br>2. Seçim <code>\"1\"</code> ise <code>Liste Açıldı</code>, <code>\"0\"</code> ise <code>Çıkış Yapıldı</code> yazdırıp döngüyü sonlandırın.",
      "expectedOutput": "Liste Açıldı\nÇıkış Yapıldı",
      "quiz": {
        "question": "Menü döngüsünde çıkış komutu geldiğinde sonsuz döngüden çıkmanın en temiz yolu hangisidir?",
        "options": [
          "Menü döngüsünün içine her zaman continue; yazmak",
          "Program içindeki tüm değişkenleri tek tek null yapmak",
          "Yeni bir Console.ReadLine() çağrısı daha eklemek",
          "Kontrol bayrağını false yapıp döngü şartının doğal bitmesini sağlamak"
        ],
        "correctIndex": 3
      },
      "initialCode": "// INPUT: 1\n// INPUT: 0\nbool aktif = true;\n// GÖREV: while döngüsünde girdi okuyup '1' için 'Liste Açıldı', '0' için 'Çıkış Yapıldı' yazdırıp durdurun.\n",
      "mustInclude": [
        "while",
        "ReadLine",
        "Console.WriteLine"
      ],
      "errorMsg": "Menü döngüsünü, satır okuma adımını, seçim dallanmasını ve durdurma mantığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 43,
      "lang": "CSharp",
      "unit": 5,
      "title": "43. Sabit Seçenekler: enum ile Durum Modelleme",
      "desc": "Sihirli sayılar (1, 2) yerine okunabilir güvenli sabit kümeleri kurma.",
      "theory": "Bir siparişin durumunu kodda <code>int durum = 1;</code> şeklinde tutarsan 6 ay sonra <code>1</code>'in Onaylandı mı İptal mi olduğunu unutursun, hatta yanlışlıkla <code>99</code> atayabilirsin. Bunun yerine sınırlı ve belirli seçenek kümeleri için <code>enum</code> tanımlanır.<br><br>Örneğin <code>enum SiparisDurumu { Bekliyor, Onaylandi, Iptal }</code> yazdığında C# arkada sırayla 0, 1, 2 tam sayılarını bağlar. Hem <code>SiparisDurumu.Onaylandi</code> gibi okunaklı adlarla karşılaştırma yaparsın hem gerektiğinde <code>(int)durum</code> ile sayısal karşılığını alırsın.<br><br><strong>Dikkat:</strong> <code>enum</code> üyelerinin sonuna noktalı virgül konmaz; üyeler virgülle ayrılır.",
      "theoryCode": "enum SiparisDurumu { Bekliyor, Onaylandi, Iptal }\nSiparisDurumu d = SiparisDurumu.Onaylandi;\nConsole.WriteLine(d);\nConsole.WriteLine((int)d);",
      "task": "1. <code>Bekliyor</code>, <code>Onaylandi</code>, <code>Iptal</code> üyelerine sahip <code>SiparisDurumu</code> enum'u tanımlayın.<br>2. <code>Onaylandi</code> değerini ve <code>(int)</code> sayısal karşılığını alt alta yazdırın.",
      "expectedOutput": "Onaylandi\n1",
      "quiz": {
        "question": "enum Rol { Misafir, Uye = 5, Admin } tanımında (int)Rol.Admin değeri kaç olur?",
        "options": [
          "6",
          "2",
          "5",
          "0"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: SiparisDurumu enum'u tanımlayıp Onaylandi değerini ve (int) karşılığını yazdırın.\n",
      "mustInclude": [
        "enum",
        "Console.WriteLine"
      ],
      "errorMsg": "Sabit seçenek kümesi bildirimini, üye seçimini ve sayısal dönüştürme çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 44,
      "lang": "CSharp",
      "unit": 5,
      "title": "44. Kendi Generic Sınıflarını Yazma (class Depo<T>)",
      "desc": "Her veri türüyle çalışabilen yeniden kullanılabilir depo şablonu tasarlama.",
      "theory": "Listelerin <code>List&lt;string&gt;</code> veya <code>List&lt;Urun&gt;</code> şeklinde her türe uyum sağlaması gibi, kendi yazdığın sınıfları da <strong>Generic</strong> yapabilirsin!<br><br>Örneğin <code>class Depo&lt;T&gt;</code> yazdığında buradaki <code>T</code> yer tutucu bir türdür. Bu sınıfın içinde <code>private List&lt;T&gt; _ogeler = new List&lt;T&gt;();</code> tutup <code>public void Ekle(T oge)</code> metodunu yazdığında aynı sınıfı hem <code>new Depo&lt;string&gt;()</code> hem <code>new Depo&lt;Urun&gt;()</code> için kod tekrarı yapmadan kullanırsın.<br><br><strong>Dikkat:</strong> Sınıf imzasındaki <code>&lt;T&gt;</code> parametresini içindeki alan ve metot parametrelerinde tutarlı kullanmalısın.",
      "theoryCode": "class Depo<T> {\n    private List<T> _ogeler = new List<T>();\n    public void Ekle(T oge) { _ogeler.Add(oge); }\n    public int Sayi() { return _ogeler.Count; }\n}\nvar depo = new Depo<string>();\ndepo.Ekle(\"API\");\ndepo.Ekle(\"UI\");\nConsole.WriteLine(depo.Sayi());",
      "task": "1. <code>class Depo&lt;T&gt;</code> içinde <code>Ekle(T oge)</code> ve eleman sayısını dönen <code>Sayi()</code> metotlarını yazın.<br>2. <code>new Depo&lt;string&gt;()</code> ile nesne üretip 2 öğe ekleyerek eleman sayısını yazdırın.",
      "expectedOutput": "2",
      "quiz": {
        "question": "class Depo<T> taslağından 'var d1 = new Depo<string>();' ve 'var d2 = new Depo<int>();' üretmenin ana kazanımı nedir?",
        "options": [
          "Tüm elemanları aynı tek liste içinde otomatik birleştirmek",
          "Sınıf içindeki tüm metotları kendiliğinden static yapmak",
          "Tek sınıfla farklı tipler için derleme zamanında tip güvenliği sağlamak",
          "Bellekte nesne oluşturmadan doğrudan dosya yazabilmek"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Generic Depo<T> sınıfını Ekle ve Sayi metotlarıyla kurup string örneğine 2 öğe ekleyerek sayısını yazdırın.\n",
      "mustInclude": [
        "class",
        "List<",
        "Console.WriteLine"
      ],
      "errorMsg": "Genel sınıf şablonunu, dahili tip güvenli listeyi, ekleme/sayma metotlarını ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 45,
      "lang": "CSharp",
      "unit": 5,
      "title": "45. System.Text.Json: Nesneyi JSON'a Çevirme (Serialize)",
      "desc": "Bellekteki C# nesnelerini evrensel JSON metnine dönüştürme.",
      "theory": "Program kapandığında veya bir web API'ye veri gönderdiğinde bellekteki C# nesnelerini metin formatına çevirmemiz gerekir; bu ortak dile <strong>JSON</strong> denir ve işleme <strong>Serialization</strong> (Serileştirme) adı verilir.<br><br>Modern .NET projelerinde bunun standart aracı <code>System.Text.Json</code> içindeki <code>JsonSerializer.Serialize(nesne)</code> metodudur. Elindeki bir <code>record</code>, <code>class</code> veya <code>List&lt;T&gt;</code> nesnesini verdiğinde özellik adlarını koruyarak doğrudan <code>{\"Ad\":\"Kalem\",\"Fiyat\":25}</code> biçimli JSON metnini üretir.<br><br><strong>Dikkat:</strong> <code>JsonSerializer</code> yalnızca <code>public</code> özellikleri (ve <code>record</code> parametrelerini) JSON'a aktarır; <code>private</code> alanları dışarı sızdırmaz.",
      "theoryCode": "record Urun(string Ad, int Fiyat);\nvar u = new Urun(\"Kalem\", 25);\nstring json = JsonSerializer.Serialize(u);\nConsole.WriteLine(json);",
      "task": "1. Verilen <code>Urun</code> nesnesini <code>JsonSerializer.Serialize(...)</code> ile JSON metnine çevirin.<br>2. Üretilen JSON metnini konsola yazdırın.",
      "expectedOutput": "{\"Ad\":\"Kalem\",\"Fiyat\":25}",
      "quiz": {
        "question": "record Kisi(string Ad); var k = new Kisi(\"Ece\"); Console.WriteLine(JsonSerializer.Serialize(k)); ne yazdırır?",
        "options": [
          "{\"Ad\":\"Ece\"}",
          "Kisi { Ad = Ece }",
          "[{\"Ece\"}]",
          "Ad=Ece"
        ],
        "correctIndex": 0
      },
      "initialCode": "record Urun(string Ad, int Fiyat);\nvar u = new Urun(\"Kalem\", 25);\n// GÖREV: u nesnesini JSON metnine dönüştürüp konsola yazdırın.\n",
      "mustInclude": [
        "record",
        "JsonSerializer",
        "Console.WriteLine"
      ],
      "errorMsg": "Veri kaydını, JSON serileştirme çağrısını ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 46,
      "lang": "CSharp",
      "unit": 5,
      "title": "46. JSON Okuma & Nesneye Dönüştürme (Deserialize<T>)",
      "desc": "Dışarıdan gelen ham JSON metnini tekrar tip güvenli C# nesnesine açma.",
      "theory": "Az önce nesneyi JSON'a çevirdik; peki dosyadan veya API'den gelen bir JSON metnini programda nasıl tekrar <code>Urun</code> nesnesine dönüştürürüz? Bu ters işleme <strong>Deserialization</strong> denir.<br><br><code>var urun = JsonSerializer.Deserialize&lt;Urun&gt;(json);</code> yazdığında açısal parantezdeki hedef tipe göre metin çözümlenir ve artık <code>urun.Ad</code> ile <code>urun.Fiyat</code> alanlarına nokta koyarak güvenle erişirsin!<br><br><strong>Dikkat:</strong> Bozuk bir JSON metni verilirse <code>JsonException</code> oluşur; gerçek projelerde dışarıdan gelen JSON verisini <code>try-catch</code> ile korumak gerekir.",
      "theoryCode": "record Urun(string Ad, int Fiyat);\nstring json = \"{\\\"Ad\\\":\\\"Klavye\\\",\\\"Fiyat\\\":700}\";\nvar u = JsonSerializer.Deserialize<Urun>(json);\nConsole.WriteLine($\"{u.Ad}: {u.Fiyat} TL\");",
      "task": "1. Verilen JSON metnini <code>JsonSerializer.Deserialize&lt;Urun&gt;(json)</code> ile nesneye çözün.<br>2. <code>Klavye: 700 TL</code> çıktısını interpolasyonla yazdırın.",
      "expectedOutput": "Klavye: 700 TL",
      "quiz": {
        "question": "Aşağıdaki ifadelerden hangisi ham JSON metnini List<Urun> tipine geri dönüştürmek için doğru kullanılır?",
        "options": [
          "JsonSerializer.Serialize<List<Urun>>(json)",
          "Convert.ToList<Urun>(json)",
          "JsonSerializer.Deserialize<List<Urun>>(json)",
          "List<Urun>.TryParse(json)"
        ],
        "correctIndex": 2
      },
      "initialCode": "record Urun(string Ad, int Fiyat);\nstring json = \"{\\\"Ad\\\":\\\"Klavye\\\",\\\"Fiyat\\\":700}\";\n// GÖREV: JSON metnini Urun nesnesine çözüp 'Klavye: 700 TL' olarak yazdırın.\n",
      "mustInclude": [
        "JsonSerializer",
        "$\"",
        "Console.WriteLine"
      ],
      "errorMsg": "JSON metnini hedef modele çözen çağrıyı, biçimli metin çıktısını ve yazdırmayı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 47,
      "lang": "CSharp",
      "unit": 5,
      "title": "47. Kalıcı Veri: Dosya Yazma & Okuma (File I/O)",
      "desc": "System.IO.File ile uygulama kapansa da kaybolmayan ayar ve veri saklama.",
      "theory": "Bellekteki değişkenler program kapanır kapanmaz silinir. Veriyi diske kalıcı kaydetmek için C# <code>System.IO</code> altında çok pratik bir <code>File</code> sınıfı sunar.<br><br><code>File.WriteAllText(\"ayar.txt\", \"KoyuTema\");</code> tek satırda dosyayı oluşturup yazar; <code>File.Exists(\"ayar.txt\")</code> dosyanın diskte var olup olmadığını <code>bool</code> döndürür; <code>File.ReadAllText(\"ayar.txt\")</code> ise içeriği okur.<br><br><strong>Dikkat:</strong> Olmayan bir dosyayı doğrudan <code>File.ReadAllText</code> ile okumaya çalışırsan <code>FileNotFoundException</code> fırlatılır; okumadan önce daima <code>File.Exists</code> kontrolü yap.",
      "theoryCode": "File.WriteAllText(\"ayar.txt\", \"KoyuTema\");\nbool varMi = File.Exists(\"ayar.txt\");\nstring icerik = File.ReadAllText(\"ayar.txt\");\nConsole.WriteLine(varMi);\nConsole.WriteLine(icerik);",
      "task": "1. <code>ayar.txt</code> dosyasına <code>KoyuTema</code> metnini yazın ve varlığını kontrol edin.<br>2. Dosya varlık sonucunu ve okunan metni alt alta yazdırın.",
      "expectedOutput": "True\nKoyuTema",
      "quiz": {
        "question": "Diskte hiç oluşturulmamış \"yok.txt\" dosyası üzerinde doğrudan File.ReadAllText(\"yok.txt\") çağrılırsa ne olur?",
        "options": [
          "Boş string \"\" döndürüp devam eder",
          "Otomatik olarak yeni boş dosya oluşturur",
          "Çalışma zamanında null döndürür",
          "FileNotFoundException hatası fırlatır"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: File.WriteAllText ile 'ayar.txt'ye 'KoyuTema' yazın; File.Exists ve File.ReadAllText sonuçlarını yazdırın.\n",
      "mustInclude": [
        "File.",
        "Console.WriteLine"
      ],
      "errorMsg": "Dosya yazma, varlık sorma ve okuma çağrıları ile konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 48,
      "lang": "CSharp",
      "unit": 5,
      "title": "48. namespace, .csproj & Gerçek .NET Proje Mimarisi",
      "desc": "Çoklu dosya düzeni, ad alanları ve dotnet CLI proje iskeleti.",
      "theory": "Küçük egzersizler tek dosyaya sığar ama gerçek .NET projesi birden fazla dosyadan oluşur: Terminale <code>dotnet new console -n MagazaApp</code> yazdığında proje ayarlarını tutan <code>MagazaApp.csproj</code> ile başlangıç noktası <code>Program.cs</code> oluşur; biz de kodları <code>Models/</code> ve <code>Services/</code> klasörlerine ayırırız.<br><br>Bu dosyalardaki sınıf adlarının çakışmaması için tepelerine dosya kapsamlı ad alanı yazılır: <code>namespace Magaza.Modeller;</code>. Başka bir dosyadan bu sınıfları kullanmak için ise üste <code>using Magaza.Modeller;</code> eklenir.<br><br><strong>Dikkat:</strong> C# 10+ <strong>File-Scoped Namespace</strong> (<code>namespace X;</code>) gereksiz süslü parantez girintisini ortadan kaldırır.",
      "theoryCode": "namespace Magaza.Modeller;\nrecord Kategori(string Ad);\nvar k = new Kategori(\"Elektronik\");\nConsole.WriteLine(k.Ad);",
      "task": "1. Dosya başında <code>namespace Magaza.Modeller;</code> bildirimini ve <code>Kategori</code> kaydını tanımlayın.<br>2. <code>Elektronik</code> örneğini oluşturup adını konsola yazdırın.",
      "expectedOutput": "Elektronik",
      "quiz": {
        "question": "Bir .NET konsol projesinde hedef .NET sürümünü ve NuGet paket bağımlılıklarını hangi dosya tutar?",
        "options": [
          "appsettings.json",
          ".csproj proje dosyası",
          "Program.cs",
          "launchSettings.log"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Dosya kapsamlı 'namespace Magaza.Modeller;' altında Kategori(string Ad) record tanımlayıp 'Elektronik' yazdırın.\n",
      "mustInclude": [
        "namespace",
        "record",
        "Console.WriteLine"
      ],
      "errorMsg": "Ad alanı bildirimini, veri kaydı tanımını ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 49,
      "lang": "CSharp",
      "unit": 5,
      "title": "49. Katmanlı Mimari: Model, Repository & Service Deseni",
      "desc": "Sorumlulukları ayıran temiz kurumsal sınıf işbirliği (DI mantığı).",
      "theory": "Profesyonel projelerde tüm kod tek sınıfa yığılmaz; işler üç katmana bölünür:<br><br>1) <strong>Model</strong> (<code>record Gorev</code>): Veriyi taşır. 2) <strong>Repository</strong> (<code>GorevDeposu</code>): Kayıt ekleme/listeleme işini üstlenir. 3) <strong>Service</strong> (<code>GorevServisi</code>): Yapıcı metoduyla depoyu dışarıdan alır (<em>Dependency Injection</em> temel fikri) ve iş kurallarını/sorguları çalıştırır.<br><br>Böylece yarın veriyi listeden veritabanına taşısan bile servis kodunu bozmazsın.<br><br><strong>Dikkat:</strong> Servis içinde <code>new GorevDeposu()</code> demek yerine yapıcı parametreyle almak test edilebilirliği katlar.",
      "theoryCode": "record Gorev(string Baslik, bool Bitti);\nclass GorevDeposu {\n    private List<Gorev> _kayitlar = new List<Gorev>();\n    public void Ekle(Gorev g) { _kayitlar.Add(g); }\n    public List<Gorev> TumunuGetir() { return _kayitlar; }\n}\nclass GorevServisi {\n    private GorevDeposu _depo;\n    public GorevServisi(GorevDeposu depo) { _depo = depo; }\n    public int TamamlananSayisi() { return _depo.TumunuGetir().Count(g => g.Bitti); }\n}\nvar depo = new GorevDeposu();\ndepo.Ekle(new Gorev(\"API\", true));\ndepo.Ekle(new Gorev(\"Test\", false));\nvar servis = new GorevServisi(depo);\nConsole.WriteLine($\"Tamamlanan: {servis.TamamlananSayisi()}\");",
      "task": "1. <code>GorevDeposu</code> ile bu depoyu yapıcıdan alan <code>GorevServisi</code> sınıflarını kurun.<br>2. Biri tamamlanmış diğeri bekleyen iki görev ekleyip <code>Tamamlanan: 1</code> yazdırın.",
      "expectedOutput": "Tamamlanan: 1",
      "quiz": {
        "question": "GorevServisi'nin ihtiyaç duyduğu GorevDeposu nesnesini yapıcı metot (constructor) parametresi olarak almasının temel amacı nedir?",
        "options": [
          "Bağımlılıkları dışarıdan enjekte edip katmanları gevşek bağlı ve test edilebilir kılmak",
          "Tüm sınıf alanlarını otomatik olarak JSON dosyasına çevirmek",
          "Depo sınıfından kalıtım alarak birden çok ata sınıf eklemek",
          "Metotları derleme zamanında sabit değerlere dönüştürmek"
        ],
        "correctIndex": 0
      },
      "initialCode": "record Gorev(string Baslik, bool Bitti);\n// GÖREV: GorevDeposu ve constructor'dan depo alan GorevServisi sınıflarını yazıp 2 görev sonrası 'Tamamlanan: 1' yazdırın.\n",
      "mustInclude": [
        "record",
        "class",
        "$\"",
        "Console.WriteLine"
      ],
      "errorMsg": "Model, depo ve servis sınıflarının işbirliğini ve biçimli çıktı satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 50,
      "lang": "CSharp",
      "unit": 5,
      "title": "50. BİTİRME PROJESİ: Kalıcı JSON Destekli Sipariş Sistemi",
      "desc": "Enum, Record, Generic Liste, File I/O, JSON Serialize/Deserialize ve LINQ.",
      "theory": "Büyük finale ulaştın! Artık gerçek bir .NET masaüstü veya konsol uygulamasının kalıcı veri motorunu sıfırdan yazabilecek donanımdasın.<br><br>Son projende durum kümesi, sipariş kaydı modeli, dinamik koleksiyon, JSON dönüştürme ve kalıcı dosya işlemlerini tek akışta birleştir: Onaylı (500 + 250 TL) ve bekleyen (300 TL) siparişleri JSON metnine çevirip dosyaya kaydet; dosyadan geri okuyup nesne listesine aç ve yalnızca onaylıların toplam cirosunu raporla.<br><br><strong>Dikkat:</strong> Toplam ciro hesaplaması dosyadan geri yüklenen liste üzerinden yapılmalıdır.",
      "theoryCode": "// İpucu: Durum sabiti kümesi ve sipariş kaydı kurun; genel koleksiyonu JSON metnine çevirip diske kaydedin, ardından diskten okuyup geri dönüştürerek onaylı kayıtların toplamını raporlayın.",
      "quiz": {
        "question": "Bir konsol uygulamasında veriyi kalıcı kaydedip sonraki açılışta tekrar nesne listesi olarak geri yüklemek için hangi akış doğrudur?",
        "options": [
          "Deserialize ile kaydet; Serialize ile oku ve string olarak bırak",
          "Sadece int.TryParse ile dosyaya yaz; foreach ile diskten sil",
          "Serialize + WriteAllText ile kaydet; Exists + ReadAllText + Deserialize<List<T>> ile yükle",
          "enum değerlerini dosyaya düz metin olarak ekleyip static sınıfa ata"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: OdemeDurumu enum ve SiparisKayit(string Urun, int Tutar, OdemeDurumu Durum) kurun; 3 siparişi JSON olarak 'siparisler.json'a yazıp geri okuyarak 'Kayıt Başarılı' ve 'Onaylı Ciro: 750 TL' yazdırın.\n",
      "mustInclude": [
        "enum",
        "record",
        "List<",
        "JsonSerializer",
        "File.",
        "Where",
        "Sum",
        "Console.WriteLine"
      ],
      "errorMsg": "Final projenizde durum kümesi, veri kaydı, genel liste, JSON dönüştürme, kalıcı dosya akışı ve sorgu toplamını kontrol edin.",
      "isMiniProject": true,
      "task": "1. <code>Bekliyor</code> ve <code>Onaylandi</code> durumlarını içeren seçenek kümesi ile <code>SiparisKayit</code> modeli tanımlayıp 500/250 (onaylı) ve 300 (bekliyor) kayıtlı liste oluşturun.<br>2. Listeyi JSON'a çevirip <code>siparisler.json</code> dosyasına yazın ve <code>Kayıt Başarılı</code> yazdırın.<br>3. Dosyadan okuyup tekrar nesne listesine dönüştürün ve onaylı tutar toplamını <code>Onaylı Ciro: 750 TL</code> olarak yazdırın.",
      "expectedOutput": "Kayıt Başarılı\nOnaylı Ciro: 750 TL"
    }
  ],
  "cpp": [
    {
      "id": 1,
      "lang": "CPP",
      "unit": 1,
      "title": "1. İlk Program: #include, main() & std::cout",
      "desc": "C++20 dosya iskeleti ve standart çıktı akışını anlama.",
      "theory": "<strong>C++</strong>, işletim sistemlerinden oyun motorlarına kadar yüksek hız gereken her yerde kullanılan sistem dilidir. Her C++ programı işletim sisteminin giriş kapısı olan <code>int main()</code> fonksiyonundan başlar ve hatasız bittiğini bildirmek için <code>return 0;</code> döndürür.<br><br>Ekrana yazı basmak için en tepeye giriş-çıkış kütüphanesini ekleriz (<code>#include &lt;iostream&gt;</code>) ve standart çıktı akışı <code>std::cout &lt;&lt; \"Merhaba C++20!\" &lt;&lt; std::endl;</code> kullanırız.<br><br><strong>Dikkat:</strong> Akış oklarının yönü (<code>&lt;&lt;</code>) ekrana doğru akışı gösterir ve her komut sonuna noktalı virgül (<code>;</code>) konur.",
      "theoryCode": "#include <iostream>\nint main() {\n    std::cout << \"Merhaba C++20!\" << std::endl;\n    return 0;\n}",
      "task": "1. <code>#include &lt;iostream&gt;</code> ve <code>int main()</code> yapısını kurun.<br>2. Konsola akış yönlendirmesiyle <code>Merhaba C++20!</code> yazdırıp 0 döndürün.",
      "expectedOutput": "Merhaba C++20!",
      "quiz": {
        "question": "C++ programlarında std::cout kullanımıyla ilgili hangisi geçerlidir?",
        "options": [
          "Veri ekrana >> operatörü ile aktarılır ve satır sonu : ile biter",
          "Veri ekrana << operatörü ile aktarılır ve satır sonu ; ile biter",
          "#include <iostream> olmadan main fonksiyonu tanımlanamaz",
          "return 0 satırı ekrana her zaman sıfır rakamını yazdırır"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: Ekrana 'Merhaba C++20!' yazdırıp 0 döndürün.\n    return 0;\n}\n",
      "mustInclude": [
        "cout",
        "return"
      ],
      "errorMsg": "Standart çıktı akış komutunu, yönlendirme oklarını ve dönüş satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 2,
      "lang": "CPP",
      "unit": 1,
      "title": "2. Değişken Tipleri, auto & sizeof()",
      "desc": "Tam/ondalıklı tipler ve RAM bellek boyutlarını doğrudan ölçme.",
      "theory": "C++ belleği gramına kadar yönetmek ister; bu yüzden her değişkenin ne kadar RAM tuttuğu önemlidir. Tam sayılar <code>int</code> (genellikle 4 bayt), yüksek hassasiyetli ondalıklı sayılar <code>double</code> (8 bayt), tek karakter <code>char</code> (1 bayt) ve doğru/yanlış <code>bool</code> (1 bayt) tutar.<br><br>İstersen <code>auto hiz = 120;</code> yazarak türü derleyiciye de çıkarabilirsin. Herhangi bir türün RAM kaplama boyutunu bayt cinsinden görmek için <code>sizeof(int)</code> operatörü kullanılır.<br><br><strong>Dikkat:</strong> C++20'de tanımlanmamış yerel bir <code>int x;</code> içinde rastgele bellek çöpü bulunabilir; değişkenlere daima başlangıç değeri ver!",
      "theoryCode": "#include <iostream>\nint main() {\n    int s = 10;\n    double d = 3.14;\n    std::cout << sizeof(s) << std::endl;\n    std::cout << sizeof(d) << std::endl;\n    return 0;\n}",
      "task": "1. Bir <code>int</code> ve bir <code>double</code> değişkeni tanımlayın.<br>2. Bellek boyutlarını <code>sizeof(...)</code> ile ölçüp alt alta yazdırın.",
      "expectedOutput": "4\n8",
      "quiz": {
        "question": "C++'ta 'auto x = 4.5;' şeklinde tanımlanan değişkenin türü ve sizeof(x) değeri genelde nedir?",
        "options": [
          "int ve 4 bayt",
          "float ve 2 bayt",
          "string ve 1 bayt",
          "double ve 8 bayt"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\nint main() {\n    int s = 10;\n    double d = 3.14;\n    // GÖREV: s ve d değişkenlerinin bellek boyutlarını alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "sizeof",
        "cout"
      ],
      "errorMsg": "Bellek boyutu ölçüm operatörünü ve çıktı akışını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 3,
      "lang": "CPP",
      "unit": 1,
      "title": "3. std::cin & std::getline ile Girdi Alma",
      "desc": "Klavyeden veri okuma ve boşluklu satırları yakalama.",
      "theory": "Kullanıcıdan konsol üzerinden veri almak için çıktının tersi yönünde akan <code>std::cin &gt;&gt; yas;</code> kullanılır. Oklar bu sefer klavyeden değişkenin içine doğru gider!<br><br>Ancak dikkat: <code>std::cin &gt;&gt; ad;</code> ilk boşluğu gördüğü yerde okumayı keser. Ad-soyad gibi boşluklu tam bir satırı okumak için <code>#include &lt;string&gt;</code> ekleyip <code>std::getline(std::cin, ad);</code> çağrılır. Bu ortamda girdi akışını kodun en üstüne <code>// INPUT: ...</code> satırlarıyla besleyebilirsin.<br><br><strong>Dikkat:</strong> Çıkış akışı <code>&lt;&lt;</code>, giriş akışı ise <code>&gt;&gt;</code> operatörünü kullanır.",
      "theoryCode": "// INPUT: Ada\n// INPUT: 25\n#include <iostream>\n#include <string>\nint main() {\n    std::string ad;\n    int yas = 0;\n    std::cin >> ad >> yas;\n    std::cout << ad << \": \" << yas << std::endl;\n    return 0;\n}",
      "task": "1. Verilen giriş kuyruğundan <code>std::cin &gt;&gt;</code> ile <code>ad</code> ve <code>yas</code> değişkenlerini okuyun.<br>2. Konsola <code>Ada: 25</code> yazdırın.",
      "expectedOutput": "Ada: 25",
      "quiz": {
        "question": "C++'ta kullanıcı \"Ali Yılmaz\" girdiğinde boşluktan sonraki kısmı kaybetmemek için hangisi kullanılmalıdır?",
        "options": [
          "std::getline(std::cin, adSoyad);",
          "std::cin >> adSoyad;",
          "std::cin << adSoyad;",
          "std::cout >> adSoyad;"
        ],
        "correctIndex": 0
      },
      "initialCode": "// INPUT: Ada\n// INPUT: 25\n#include <iostream>\n#include <string>\nint main() {\n    std::string ad;\n    int yas = 0;\n    // GÖREV: ad ve yas girdilerini okuyup 'Ada: 25' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "cin",
        "cout"
      ],
      "errorMsg": "Konsol girdi okuma akışını ve çıktı biçimini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 4,
      "lang": "CPP",
      "unit": 1,
      "title": "4. Aritmetik, Tamsayı Bölmesi & static_cast",
      "desc": "C++'ta int bölme tuzağı, mod (%) ve güvenli tür dönüşümü.",
      "theory": "C++'ta iki tam sayı birbirine bölünürse (<code>5 / 2</code>) ondalık kısım tamamen kesilir ve sonuç <code>2</code> çıkar! Küsüratlı gerçek bölme istiyorsak değişkenlerden birini modern C++ dönüşümüyle <code>static_cast&lt;double&gt;(5) / 2</code> şeklinde dönüştürmeliyiz (eski C tarzı <code>(double)5</code> yerine güvenli <code>static_cast</code> tercih edilir).<br><br>Bölümden kalanı bulmak içinse <code>10 % 3</code> (= <code>1</code>) kullanılır.<br><br><strong>Dikkat:</strong> <code>static_cast</code> dönüşümünü bölemeden <strong>önce</strong> pay veya paydaya uygula; <code>static_cast&lt;double&gt;(5 / 2)</code> yazarsan önce tamsayı bölünür ve sonuç yine <code>2</code> kalır!",
      "theoryCode": "#include <iostream>\nint main() {\n    int tam = 5 / 2;\n    double gercek = static_cast<double>(5) / 2;\n    int kalan = 10 % 3;\n    std::cout << tam << std::endl;\n    std::cout << gercek << std::endl;\n    std::cout << kalan << std::endl;\n    return 0;\n}",
      "task": "1. Tamsayı bölmesi (<code>5 / 2</code>), güvenli dönüşümlü bölme (<code>static_cast&lt;double&gt;</code>) ve kalan (<code>10 % 3</code>) işlemlerini yapın.<br>2. Üç sonucu alt alta yazdırın.",
      "expectedOutput": "2\n2.5\n1",
      "quiz": {
        "question": "std::cout << 9 / 4 << \" \" << static_cast<double>(9) / 4; kodu ekrana ne basar?",
        "options": [
          "2.25 2.25",
          "2 2",
          "2 2.25",
          "3 2.25"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: 5/2, static_cast<double>(5)/2 ve 10%3 sonuçlarını alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "static_cast",
        "%",
        "cout"
      ],
      "errorMsg": "Güvenli tür dönüşümünü, mod kalan operatörünü ve çıktıları kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 5,
      "lang": "CPP",
      "unit": 1,
      "title": "5. Koşul Yapıları: if, else if & else",
      "desc": "Şartlara göre karar veren program dalları ve mantıksal operatörler.",
      "theory": "Bir oyun karakterinin canı 0'ın altına düştüğünde veya öğrenci puanı barajı geçtiğinde farklı yol izlemek için <code>if (kosul) { ... }</code> kullanılır. Ek şartlar <code>else if</code>, hiçbiri uymadığında devreye giren varsayılan akış <code>else</code> ile yazılır.<br><br>Birden fazla koşulu birleştirirken <code>&&</code> (<strong>VE</strong>), <code>||</code> (<strong>VEYA</strong>) ve <code>!</code> (<strong>DEĞİL</strong>) operatörleri kullanılır.<br><br><strong>Dikkat:</strong> C++'ta <code>if (puan = 50)</code> yazmak en tehlikeli hatalardan biridir; eşitlik sorusu için mutlaka çift eşittir (<code>==</code>) kullan!",
      "theoryCode": "#include <iostream>\nint main() {\n    int puan = 78;\n    if (puan >= 85) {\n        std::cout << \"Pekiyi\" << std::endl;\n    } else if (puan >= 50) {\n        std::cout << \"Geçti\" << std::endl;\n    } else {\n        std::cout << \"Kaldı\" << std::endl;\n    }\n    return 0;\n}",
      "task": "1. Verilen <code>puan</code> değeri için <code>if / else if / else</code> karar yapısını kurun.<br>2. Sonucu konsola yazdırın.",
      "expectedOutput": "Geçti",
      "quiz": {
        "question": "int a = 5; int b = 10; if (a < 3 || b >= 10) { std::cout << \"A\"; } else { std::cout << \"B\"; } ne basar?",
        "options": [
          "B",
          "A",
          "AB",
          "Derleme hatası verir"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\nint main() {\n    int puan = 78;\n    // GÖREV: 85+'ya 'Pekiyi', 50+'ya 'Geçti', altına 'Kaldı' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "if",
        "else",
        "cout"
      ],
      "errorMsg": "Karar dallarını ve akış yönlendirme çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 6,
      "lang": "CPP",
      "unit": 1,
      "title": "6. switch-case & Ternary (? :) Operatörü",
      "desc": "Çoklu sabit seçimler ve tek satırlık koşul ataması.",
      "theory": "Sabit tam sayı veya karakter seçeneklerini temizce dallandırmak için <code>switch (secim)</code> kullanılır. Eşleşen <code>case</code> çalıştıktan sonra alttaki dallara akmasını durdurmak için sonuna <code>break;</code> konur; hiçbiri tutmazsa <code>default:</code> devreye girer.<br><br>İki durumdan birini tek satırda seçmek içinse <strong>Ternary (? :)</strong> kullanılır: <code>std::string d = hiz > 0 ? \"Aktif\" : \"Durgun\";</code>.<br><br><strong>Dikkat:</strong> C++'ta klasik <code>switch</code> yalnızca tamsayı/<code>char</code>/<code>enum</code> üzerinde çalışır; <code>std::string</code> ile doğrudan <code>switch</code> kurulamaz!",
      "theoryCode": "#include <iostream>\n#include <string>\nint main() {\n    int mod = 2;\n    std::string durum = mod > 0 ? \"Aktif\" : \"Pasif\";\n    std::cout << durum << std::endl;\n    switch (mod) {\n        case 1: std::cout << \"Düşük\" << std::endl; break;\n        case 2: std::cout << \"Orta\" << std::endl; break;\n        default: std::cout << \"Kapalı\" << std::endl;\n    }\n    return 0;\n}",
      "task": "1. Üçlü operatör (<code>? :</code>) ile durum metnini belirleyip yazdırın.<br>2. <code>switch (mod)</code> içinde <code>2</code> için <code>Orta</code> yazdırın.",
      "expectedOutput": "Aktif\nOrta",
      "quiz": {
        "question": "int x = 1; switch (x) { case 1: std::cout << \"A\"; case 2: std::cout << \"B\"; break; } ne yazdırır?",
        "options": [
          "A",
          "B",
          "Derleme hatası verir",
          "AB"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <string>\nint main() {\n    int mod = 2;\n    // GÖREV: Ternary ile 'Aktif' ve switch ile 'Orta' çıktısını alt alta basın.\n    return 0;\n}\n",
      "mustInclude": [
        "switch",
        "cout"
      ],
      "errorMsg": "Çoklu seçim bloğunu, durum etiketlerini ve çıktı akışını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 7,
      "lang": "CPP",
      "unit": 1,
      "title": "7. while & do-while Döngüleri",
      "desc": "Koşula bağlı tekrarlar ve en az bir kez çalışan döngü bloğu.",
      "theory": "Bir sensör değeri normal seviyeye dönene kadar tekrar tekrar kontrol etmek için <code>while (kosul)</code> kurarız: şart en başta sınanır, baştan yanlışsa gövdeye hiç girmez.<br><br>Eğer menü ekranı gibi şartı sınamadan gövdeyi en az <strong>1 kez</strong> mutlaka çalıştırmamız gerekiyorsa <code>do { ... } while (kosul);</code> kullanılır.<br><br><strong>Dikkat:</strong> <code>do-while</code> sonunda kapanan parantezin arkasına noktalı virgül (<code>;</code>) koymayı unutma!",
      "theoryCode": "#include <iostream>\nint main() {\n    int deneme = 0;\n    do {\n        deneme++;\n        std::cout << deneme << std::endl;\n    } while (deneme < 2);\n    return 0;\n}",
      "task": "1. <code>do-while</code> (veya <code>while</code>) döngüsüyle sayacı artırın.<br>2. Adımları 1 ve 2 olarak alt alta yazdırın.",
      "expectedOutput": "1\n2",
      "quiz": {
        "question": "int n = 10; while (n < 5) { n++; } ile int m = 10; do { m++; } while (m < 5); sonrası n ve m kaç olur?",
        "options": [
          "n = 10, m = 11",
          "n = 10, m = 10",
          "n = 11, m = 11",
          "İkisi de sonsuz döngüye girer"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\nint main() {\n    int deneme = 0;\n    // GÖREV: 1 ve 2 yazdıran do-while döngüsünü kurun.\n    return 0;\n}\n",
      "mustInclude": [
        "while",
        "cout"
      ],
      "errorMsg": "Koşullu döngü yapısını, sayaç artışını ve noktalı virgülü kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 8,
      "lang": "CPP",
      "unit": 1,
      "title": "8. for Döngüsü, break & continue",
      "desc": "Sayaçlı tekrarlar, adım pas geçme ve erken çıkış kontrolü.",
      "theory": "Tekrar sayısı belliyse başlangıç, koşul ve artışı tek başlıkta toplayan <code>for (int i = 1; i &lt;= 4; i++)</code> kullanılır.<br><br>Döngü içinde sadece bulunduğumuz turu atlayıp sonraki sayıya geçmek için <code>continue;</code>, döngüyü tamamen durdurup dışarı çıkmak içinse <code>break;</code> komutu yazılır.<br><br><strong>Dikkat:</strong> Başlangıç değişkeni <code>int i</code> sadece <code>for</code> bloğunun içinde yaşar; döngü dışında okumaya çalışırsan kapsam hatası alırsın.",
      "theoryCode": "#include <iostream>\nint main() {\n    for (int i = 1; i <= 4; i++) {\n        if (i == 3) continue;\n        std::cout << i << std::endl;\n    }\n    return 0;\n}",
      "task": "1. 1'den 4'e kadar sayan bir <code>for</code> döngüsü açın.<br>2. 3 değerini <code>continue</code> ile atlayıp kalan sayıları alt alta yazdırın.",
      "expectedOutput": "1\n2\n4",
      "quiz": {
        "question": "for (int i = 1; i <= 5; i++) { if (i == 4) break; std::cout << i; } kodu ekrana ne yazdırır?",
        "options": [
          "1234",
          "1235",
          "123",
          "12345"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: 1..4 arası for döngüsü kurup 3'ü atlayarak diğerlerini alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "for",
        "continue",
        "cout"
      ],
      "errorMsg": "Sayaçlı döngü başlığını, adım atlama komutunu ve çıktı satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 9,
      "lang": "CPP",
      "unit": 1,
      "title": "9. const & constexpr Bellek Sabitleri",
      "desc": "Değiştirilemeyen değerler ve derleme anında çözülen yüksek hızlı sabitler.",
      "theory": "Sabit kalması gereken veriler için C++ iki güçlü araç sunar: <code>const</code> (çalışma zamanında veya derlemede değişmeyecek kilitli değer) ve <code>constexpr</code> (kesinlikle <strong>derleme anında</strong> hesaplanıp makine koduna gömülen sıfır maliyetli sabit!).<br><br>Örneğin <code>constexpr int limit = 60;</code> yazdığında program çalışırken CPU ekstra hesap veya okuma maliyeti ödemez.<br><br><strong>Dikkat:</strong> <code>constexpr</code> bir sabite kullanıcıdan <code>std::cin</code> ile sonradan gelen bir değeri atayamazsın; çünkü girdi ancak çalışma anında bilinir.",
      "theoryCode": "#include <iostream>\nint main() {\n    constexpr int maxHiz = 60;\n    std::cout << maxHiz << std::endl;\n    return 0;\n}",
      "task": "1. <code>constexpr</code> ile değeri <code>60</code> olan bir sabit tanımlayın.<br>2. Değerini konsola yazdırın.",
      "expectedOutput": "60",
      "quiz": {
        "question": "C++'ta 'constexpr' anahtar kelimesini klasik 'const'tan ayıran en kritik özellik nedir?",
        "options": [
          "Değişkenin değerinin döngülerde sonradan değiştirilebilmesini sağlar",
          "Değerin kesinlikle derleme zamanında (compile-time) hesaplanmasını zorunlu kılar",
          "Yalnızca dinamik heap belleğindeki pointerlar için kullanılabilir",
          "Kullanıcıdan cin ile okunan değerleri saklamak için zorunludur"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: constexpr ile 60 sabitini tanımlayıp konsola yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "constexpr",
        "cout"
      ],
      "errorMsg": "Derleme zamanı sabit belirtecini ve çıktı akışını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 10,
      "lang": "CPP",
      "unit": 1,
      "title": "10. MİNİ PROJE: Donanım Sıcaklık & Fan Kontrolcüsü",
      "desc": "Girdi okuma, sabit eşik ve karar bloklarını gerçek sensör senaryosunda birleştir.",
      "theory": "Tebrikler! 1. Bölümü tamamladın. Artık tip güvenliği, sabitler, girdi/çıktı ve karar dallarına hakimsin.<br><br>Şimdi bir donanım ısı kontrolcüsü kodlayalım: Eşik değeri <code>75</code> olan derleme zamanı sabiti kur, ardından gelen sıcaklık girdisini oku. Okunan sıcaklığı ilk satırda raporla; eşik üstündeyse <code>Fan Modu: Yüksek Devir</code>, değilse karşıt dalda normal mod mesajı ver.<br><br><strong>Dikkat:</strong> İki satır çıktı da beklenen metin biçimiyle birebir tutmalıdır.",
      "theoryCode": "// İpucu: Eşik için sabit belirteç kurup sensör girdisini okuyun; sıcaklığı raporladıktan sonra eşik karşılaştırmasıyla uygun devir mesajını yazdırın.",
      "quiz": {
        "question": "const int esik = 75; int sicaklik = 70; if (sicaklik > esik) { ... } else { std::cout << \"Normal\"; } ne yazdırır?",
        "options": [
          "Yüksek Devir",
          "70",
          "Derleme hatası verir",
          "Normal"
        ],
        "correctIndex": 3
      },
      "initialCode": "// INPUT: 82\n#include <iostream>\nint main() {\n    constexpr int esik = 75;\n    int sicaklik = 0;\n    // GÖREV: std::cin >> sicaklik; okuyup ilk satırda 'Sıcaklık: 82 C', esik üstündeyse ikinci satırda 'Fan Modu: Yüksek Devir' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "constexpr",
        "cin",
        "else",
        "cout"
      ],
      "errorMsg": "Sensör modülünde derleme sabiti, girdi okuma, karşılaştırma dalları ve iki satırlı çıktıyı kontrol edin.",
      "isMiniProject": true,
      "task": "1. Verilen derleme zamanı sabitini koruyup giriş akışından sıcaklık değerini okuyun.<br>2. İlk satırda <code>Sıcaklık: 82 C</code> çıktısını verin.<br>3. Sıcaklık eşikten büyükse <code>Fan Modu: Yüksek Devir</code>, aksi durumda karşıt dalda normal mod yazdırın.",
      "expectedOutput": "Sıcaklık: 82 C\nFan Modu: Yüksek Devir"
    },
    {
      "id": 11,
      "lang": "CPP",
      "unit": 2,
      "title": "11. Fonksiyon Prototipi, return & Overloading",
      "desc": "Derleyiciye ön bildirim verme ve aynı adla farklı imzalar yazma.",
      "theory": "C++ derleyicisi kodu yukarıdan aşağı tek geçişte okur! Bu yüzden <code>main()</code> fonksiyonundan altta yazdığın bir fonksiyonu yukarıda çağırabilmek için en üste imza kopyası olan <strong>Fonksiyon Prototipi</strong> konur: <code>int kare(int x);</code>.<br><br>Ayrıca C++, parametre sayıları veya tipleri farklı olduğu sürece aynı isimle birden fazla fonksiyon (<strong>Overloading</strong>) tanımlamaya izin verir.<br><br><strong>Dikkat:</strong> Değer döndüren fonksiyonda <code>return</code> yazmayı unutursan tanımsız davranış oluşur.",
      "theoryCode": "#include <iostream>\nint kare(int x);\nint topla(int a, int b) { return a + b; }\nint topla(int a, int b, int c) { return a + b + c; }\nint main() {\n    std::cout << kare(5) << std::endl;\n    std::cout << topla(2, 3, 4) << std::endl;\n    return 0;\n}\nint kare(int x) { return x * x; }",
      "task": "1. <code>main()</code> dışında <code>kare</code> ve aşırı yüklenmiş <code>topla</code> fonksiyonları yazın.<br>2. <code>kare(5)</code> ve <code>topla(2, 3, 4)</code> sonuçlarını alt alta yazdırın.",
      "expectedOutput": "25\n9",
      "quiz": {
        "question": "C++'ta main() fonksiyonunun altında tanımlı bir fonksiyonu main() içinde çağırabilmek için üst kısma ne eklenir?",
        "options": [
          "Fonksiyon prototipi (bildirimi)",
          "Destructor imzası",
          "nullptr ön bildirimi",
          "constexpr sınıf etiketi"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n// GÖREV: int kare(int x) ve topla(a, b, c) yazıp main içinde sırayla kare(5) ve topla(2, 3, 4) yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "return",
        "cout"
      ],
      "errorMsg": "Ana fonksiyon dışındaki tanımı, dönüş değerini ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 12,
      "lang": "CPP",
      "unit": 2,
      "title": "12. Değer ile vs Referans ile Çağırma (&)",
      "desc": "Kopyalama maliyetinden kaçınma ve orijinal değişkeni doğrudan güncelleme.",
      "theory": "Varsayılan olarak C++ bir fonksiyona değişkenin kopyasını gönderir (<strong>Pass by Value</strong>); bu yüzden fonksiyon içinde yapılan değişiklik dışarıdaki asıl değişkeni etkilemez.<br><br>Hem büyük verileri kopyalamadan hız kazanmak hem de asıl değişkeni doğrudan değiştirmek için parametre tipinin yanına ampersand (<strong><code>int&amp; n</code></strong>) ekleriz; buna <strong>Pass by Reference</strong> denir!<br><br><strong>Dikkat:</strong> Referans parametresine sabit sayı (ör. <code>ikiKat(5)</code>) değil mutlaka hafızada adresi olan gerçek bir değişken yollanmalıdır.",
      "theoryCode": "#include <iostream>\nvoid degerDeneme(int x) { x = 99; }\nvoid ikiKat(int& n) { n *= 2; }\nint main() {\n    int s = 5;\n    degerDeneme(s);\n    std::cout << s << std::endl;\n    ikiKat(s);\n    std::cout << s << std::endl;\n    return 0;\n}",
      "task": "1. Kopya alan <code>degerDeneme</code> ile <code>int&amp;</code> referans alan <code>ikiKat</code> fonksiyonlarını yazın.<br>2. <code>s = 5</code> değerini her iki çağrıdan sonra alt alta yazdırın.",
      "expectedOutput": "5\n10",
      "quiz": {
        "question": "void artir(int& x) { x += 4; } int a = 6; artir(a); std::cout << a; kodu ne yazdırır?",
        "options": [
          "6",
          "4",
          "10",
          "Derleme hatası verir"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n// GÖREV: void ikiKat(int& n) yazın; s=5 için kopya çağrı sonrası 5, ikiKat(s) sonrası 10 yazdırın.\nint main() {\n    int s = 5;\n    return 0;\n}\n",
      "mustInclude": [
        "&",
        "cout"
      ],
      "errorMsg": "Referans parametresini (&), fonksiyon çağrısını ve çıktı akışını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 13,
      "lang": "CPP",
      "unit": 2,
      "title": "13. Sabit Boyutlu Diziler & Bellek",
      "desc": "RAM üzerinde yan yana dizilmiş sabit uzunluklu C-stili diziler.",
      "theory": "Aynı türden belirli sayıda öğeyi RAM üzerinde hiç boşluk bırakmadan yan yana koymak için <code>int dizi[3] = { 10, 20, 30 };</code> yazılır. İlk öğe <code>dizi[0]</code>'dır.<br><br>C dizileri kendi uzunluğunu içinde taşımaz; dizideki eleman sayısını bulmak için tüm dizinin baytını tek elemanın baytına böleriz: <code>sizeof(dizi) / sizeof(dizi[0])</code>.<br><br><strong>Dikkat:</strong> 3 elemanlı dizide <code>dizi[3]</code> okumak C++'ta hata fırlatmayıp komşu belleği (Undefined Behavior) okur; bu yüzden sınırlara çok dikkat edilmelidir.",
      "theoryCode": "#include <iostream>\nint main() {\n    int dizi[3] = { 80, 90, 95 };\n    int adet = sizeof(dizi) / sizeof(dizi[0]);\n    std::cout << dizi[0] << std::endl;\n    std::cout << adet << std::endl;\n    return 0;\n}",
      "task": "1. <code>int dizi[3]</code> şeklinde 3 elemanlı sabit bir tam sayı dizisi tanımlayın.<br>2. İlk elemanı ve hesaplanan eleman sayısını alt alta yazdırın.",
      "expectedOutput": "80\n3",
      "quiz": {
        "question": "int a[4] = { 5, 10, 15, 20 }; dizisinde sizeof(a) / sizeof(a[0]) ifadesinin sonucu nedir?",
        "options": [
          "16",
          "4",
          "20",
          "1"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: int dizi[3] = { 80, 90, 95 }; tanımlayıp ilk elemanı (80) ve adetini (3) alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "int arr[",
        "sizeof",
        "cout"
      ],
      "errorMsg": "Sabit boyutlu tam sayı dizisini, boyut hesaplamasını ve çıktıları kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 14,
      "lang": "CPP",
      "unit": 2,
      "title": "14. std::string Metin İşleme Metotları",
      "desc": "C++'ta güvenli metin uzunluğu, alt parça kesme ve arama.",
      "theory": "C dilindeki karakter dizileri yerine modern C++ <code>&lt;string&gt;</code> kütüphanesiyle <code>std::string</code> sınıfını sunar: güvenli, büyüyüp küçülebilen ve <code>+</code> ile kolayca birleştirilebilen bir tiptir.<br><br>Uzunluk için <code>.length()</code>, belirli aralıktan parça almak için <code>.substr(baslangic, uzunluk)</code>, içinde kelime aramak içinse <code>.find(...)</code> çağrılır.<br><br><strong>Dikkat:</strong> İki metin karşılaştırmak için C'deki <code>strcmp</code> yerine doğrudan <code>a == b</code> yazabilirsin.",
      "theoryCode": "#include <iostream>\n#include <string>\nint main() {\n    std::string m = \"COD2026\";\n    std::cout << m.length() << std::endl;\n    std::cout << m.substr(0, 3) << std::endl;\n    return 0;\n}",
      "task": "1. <code>std::string</code> değişkeni üzerinden <code>.length()</code> ve <code>.substr(0, 3)</code> metotlarını çağırın.<br>2. Sonuçları alt alta konsola yazdırın.",
      "expectedOutput": "7\nCOD",
      "quiz": {
        "question": "std::string s = \"Sistem\"; std::cout << s.substr(0, 3); ifadesi ne yazdırır?",
        "options": [
          "tem",
          "Sist",
          "6",
          "Sis"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <string>\nint main() {\n    std::string m = \"COD2026\";\n    // GÖREV: m.length() ve m.substr(0, 3) sonuçlarını alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "substr",
        "length",
        "cout"
      ],
      "errorMsg": "Metin uzunluğu ve parça alma metotlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 15,
      "lang": "CPP",
      "unit": 2,
      "title": "15. Pointer (İşaretçi) Mantığı, & ve nullptr",
      "desc": "Bir değişkenin değerini değil RAM üzerindeki ev adresini saklama.",
      "theory": "Şimdi C++'ın en meşhur gücüne geldik: <strong>Pointer (İşaretçi)</strong>! Normal değişken <code>42</code> gibi bir veri taşırken, bir pointer sadece <em>başka bir değişkenin RAM üzerindeki ev adresini</em> tutar.<br><br>Bir değişkenin bellek adresini almak için önüne <code>&amp;x</code> konur; bu adresi saklayan değişken ise <code>int* p = &amp;x;</code> biçiminde yıldızla bildirilir. Hiçbir yeri göstermeyen boş ve güvenli pointer için daima eski <code>NULL</code> veya <code>0</code> yerine <strong><code>nullptr</code></strong> atanır.<br><br><strong>Dikkat:</strong> Boş bir <code>nullptr</code> işaretçinin değerini okumaya çalışmak programı anında çökertir (<code>SIGSEGV</code>)!",
      "theoryCode": "#include <iostream>\nint main() {\n    int x = 42;\n    int* p = &x;\n    std::cout << *p << std::endl;\n    return 0;\n}",
      "task": "1. <code>int x = 42;</code> tanımlayıp adresini <code>int* p = &amp;x;</code> ile pointer'a atayın.<br>2. İşaretçinin gösterdiği değeri <code>*p</code> ile yazdırın.",
      "expectedOutput": "42",
      "quiz": {
        "question": "Modern C++'ta hiçbir geçerli bellek adresini göstermeyen güvenli boş pointer sabiti hangisidir?",
        "options": [
          "nullptr",
          "voidptr",
          "empty",
          "nullptr_t*"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\nint main() {\n    int x = 42;\n    // GÖREV: x'in adresini int* p içine alıp *p ile değeri yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "*",
        "&",
        "cout"
      ],
      "errorMsg": "İşaretçi tanımını, adres alma operatörünü ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 16,
      "lang": "CPP",
      "unit": 2,
      "title": "16. * (Dereference) ile Bellekteki Değeri Güncelleme",
      "desc": "Pointer adresi üzerinden orijinal değişkene doğrudan yazma.",
      "theory": "Adres tutan pointer'ın önündeki <code>*</code> işaretinin iki farklı yeri vardır:<br><br>1) Bildirimde (<code>int* p</code>): \"Bu değişken bir adrestir\" der. 2) Kullanımda (<code>*p = 99;</code>): \"O adresteki eve git ve içindeki değeri 99 yap!\" emrini verir (buna <strong>Dereference</strong> denir). Böylece <code>x</code> adını anmadan doğrudan <code>x</code>'in değerini güncellemiş olursun.<br><br><strong>Dikkat:</strong> <code>int* p = nullptr;</code> gibi boş adrese <code>*p = 99;</code> yazarsan işletim sistemi programı bellek ihlaliyle kapatır.",
      "theoryCode": "#include <iostream>\nint main() {\n    int x = 10;\n    int* p = &x;\n    *p = 99;\n    std::cout << x << std::endl;\n    return 0;\n}",
      "task": "1. <code>x = 10</code> değişkeninin adresini <code>p</code> pointer'ına bağlayın.<br>2. <code>*p = 99;</code> ile belleği güncelleyip <code>x</code> değerini yazdırın.",
      "expectedOutput": "99",
      "quiz": {
        "question": "int x = 10; int* p = &x; *p = 25; std::cout << x; kodu çalıştırıldığında ekrana ne yazdırılır?",
        "options": [
          "10",
          "0x25",
          "25",
          "Derleme hatası verir"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\nint main() {\n    int x = 10;\n    int* p = &x;\n    // GÖREV: p üzerinden bellek adresindeki değeri 99 yapıp x'i yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "*p",
        "cout"
      ],
      "errorMsg": "Pointer üzerinden değer atama işlemini ve x çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 17,
      "lang": "CPP",
      "unit": 2,
      "title": "17. Dinamik Heap Bellek: new & delete",
      "desc": "Fonksiyon bitse bile yaşamaya devam eden manuel Heap bellek tahsisi.",
      "theory": "Normal değişkenler hızlı ama küçük olan <strong>Stack</strong> bellekte doğar ve blok bitince otomatik silinir. Boyutu çalışma anında belirlenen büyük verileri ise geniş <strong>Heap</strong> bölgesinde açarız: <code>int* ptr = new int(250);</code> işletim sisteminden dinamik bir kutu kiralar.<br><br>Ancak C++'ta çöp toplayıcı (Garbage Collector) yoktur! Kiraladığın her <code>new</code> belleğini işin bitince mutlaka <code>delete ptr; ptr = nullptr;</code> diyerek iade etmelisin.<br><br><strong>Dikkat:</strong> <code>delete</code> sonrası pointer'ı <code>nullptr</code> yapmazsan ölü adresi gösteren tehlikeli bir <em>Dangling Pointer</em> kalır.",
      "theoryCode": "#include <iostream>\nint main() {\n    int* ptr = new int(250);\n    std::cout << *ptr << std::endl;\n    delete ptr;\n    ptr = nullptr;\n    return 0;\n}",
      "task": "1. <code>new int(250)</code> ile dinamik Heap alanı ayırıp değerini yazdırın.<br>2. Belleği <code>delete</code> ile iade edip işaretçiyi <code>nullptr</code> yapın.",
      "expectedOutput": "250",
      "quiz": {
        "question": "C++'ta 'new' ile Heap bellekte ayrılan bir nesne işi bittiğinde nasıl serbest bırakılır?",
        "options": [
          "free(ptr) otomatik çalışır",
          "delete ptr;",
          "ptr = 0 tek başına belleği siler",
          "return ptr; ile işletim sistemi temizler"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: new int(250) tahsis edip *ptr yazdırın ve delete ile nullptr temizliği yapın.\n    return 0;\n}\n",
      "mustInclude": [
        "new",
        "delete",
        "nullptr",
        "cout"
      ],
      "errorMsg": "Dinamik tahsis, serbest bırakma, boş işaretçi ataması ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 18,
      "lang": "CPP",
      "unit": 2,
      "title": "18. Bellek Sızıntısı Önleme & Dinamik Diziler (new[] / delete[])",
      "desc": "Eşleşen delete[] kullanımı ile RAM sızıntılarını önleme.",
      "theory": "Tekil değişken yerine kullanıcı isteğine göre <code>n</code> elemanlı dinamik dizi ayıracağımız zaman <code>int* d = new int[3];</code> yazarız. Bu alan normal <code>delete d;</code> ile değil mutlaka köşeli parantezli <strong><code>delete[] d;</code></strong> ile silinmelidir!<br><br>Eğer <code>new[]</code> ile açıp silmeyi unutursan program kapansa bile çalıştığı süre boyunca RAM dolmaya devam eder; buna <strong>Memory Leak (Bellek Sızıntısı)</strong> denir.<br><br><strong>Dikkat:</strong> Tek nesne için <code>delete</code>, dizi tahsisi için daima eşleşen <code>delete[]</code> kullan.",
      "theoryCode": "#include <iostream>\nint main() {\n    int* d = new int[2];\n    d[0] = 15;\n    d[1] = 30;\n    std::cout << (d[0] + d[1]) << std::endl;\n    delete[] d;\n    d = nullptr;\n    return 0;\n}",
      "task": "1. <code>new int[2]</code> ile dinamik dizi oluşturup indekslerine 15 ve 30 atayın.<br>2. Toplamı yazdırdıktan sonra <code>delete[]</code> ile temizleyin.",
      "expectedOutput": "45",
      "quiz": {
        "question": "int* arr = new int[100]; ile ayrılan bir bellek bloğu hangi komutla sızıntı olmadan serbest bırakılmalıdır?",
        "options": [
          "delete arr;",
          "arr.clear();",
          "nullptr = arr;",
          "delete[] arr;"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: new int[2] ile 15 ve 30 saklayın, toplamı (45) yazdırın ve delete[] ile temizleyin.\n    return 0;\n}\n",
      "mustInclude": [
        "new",
        "delete[]",
        "cout"
      ],
      "errorMsg": "Dinamik dizi tahsisini, köşeli silme komutunu ve çıktı satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 19,
      "lang": "CPP",
      "unit": 2,
      "title": "19. std::vector & Range-Based for Döngüsü",
      "desc": "Belleği kendi yöneten modern C++ dinamik dizisi.",
      "theory": "Manuel <code>new[] / delete[]</code> yazmak hataya açıktır. Modern C++ bunun yerine kendi belleğini otomatik büyüten ve blok bitince otomatik temizleyen <strong><code>std::vector&lt;int&gt;</code></strong> sunar!<br><br>Sonuna eklemek için <code>v.push_back(30)</code>, eleman sayısı için <code>v.size()</code>, sınır denetimli güvenli okuma için <code>v.at(0)</code> (aşarsa <code>std::out_of_range</code> fırlatır) kullanılır. Tüm öğeleri gezmek içinse modern <code>for (int x : v)</code> döngüsü idealdir.<br><br><strong>Dikkat:</strong> Büyük nesnelerden oluşan vektörü gezerken kopyalamayı önlemek için <code>for (const auto&amp; x : v)</code> yazılır.",
      "theoryCode": "#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> v = { 10, 20 };\n    v.push_back(30);\n    int toplam = 0;\n    for (int x : v) toplam += x;\n    std::cout << v.size() << std::endl;\n    std::cout << toplam << std::endl;\n    return 0;\n}",
      "task": "1. <code>std::vector&lt;int&gt;</code> içine 10 ve 20 başlatıp <code>push_back(30)</code> ekleyin.<br>2. Boyutunu ve range-based <code>for</code> ile toplamını alt alta yazdırın.",
      "expectedOutput": "3\n60",
      "quiz": {
        "question": "std::vector<int> v = { 5, 10 }; üzerinde v[9] ile v.at(9) arasındaki kritik güvenlik farkı nedir?",
        "options": [
          "v[9] otomatik olarak vektörü 10 elemanlı hâle genişletir",
          "v.at(9) indeks 0'dan değil 1'den başlayarak sayar",
          "v.at(9) sınır kontrolü yapar ve std::out_of_range hatası fırlatır",
          "İkisi de güvenli olmayıp rastgele 0 değerini döndürür"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> v = { 10, 20 };\n    // GÖREV: 30 ekleyip boyutu (3) ve toplamı (60) alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "vector<",
        "push_back",
        "for",
        "cout"
      ],
      "errorMsg": "Dinamik vektör tanımlamasını, sona ekleme çağrısını, döngüyü ve çıktıları kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 20,
      "lang": "CPP",
      "unit": 2,
      "title": "20. MİNİ PROJE: RAM Bellek & Vektör Tahsis Simülatörü",
      "desc": "Dinamik pointer tahsisi, güvenli temizlik ve std::vector yönetimi.",
      "theory": "Harika gidiyorsun! Fonksiyonları, referansları, pointerları ve <code>std::vector</code> yapısını tamamladın.<br><br>Şimdi bir RAM bellek tahsis simülatörü kuralım: Heap üzerinde boyutu <code>1024</code> olan dinamik tam sayı bloğu açıp değerini konsola raporla, ardından bellek sızıntısı olmaması için serbest bırak ve boşalt. Aynı anda aktif blok kayıtlarını dinamik bir tamsayı vektörüne ekleyip son aktif blok sayısını yazdır.<br><br><strong>Dikkat:</strong> İki satırlık çıktı da beklenen metinle birebir eşleşmelidir.",
      "theoryCode": "// İpucu: Dinamik alan tahsis edip 1024 değerini yazdırın ve güvenli biçimde silin; ardından dinamik tamsayı koleksiyonuna 2 öğe ekleyip eleman sayısını raporlayın.",
      "quiz": {
        "question": "Modern C++ projelerinde manuel new[]/delete[] yerine neden öncelikli olarak std::vector tercih edilir?",
        "options": [
          "Belleği kendi yönettiği, otomatik büyüdüğü ve kapsam sonunda sızıntısız silindiği için",
          "Çünkü std::vector yalnızca sabit 10 eleman saklayabildiği için",
          "Çünkü #include kullanmadan doğrudan her dosyada tanındığı için",
          "Çünkü elemanlarına indeksle değil yalnızca pointer aritmetiğiyle ulaşıldığı için"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n#include <vector>\nint main() {\n    // GÖREV: new int(1024) açıp 'Tahsis: 1024 Byte' yazdırın ve delete ile temizleyin; vector<int>'e 2 blok ekleyip 'Aktif Blok: 2' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "new",
        "delete",
        "vector<",
        "push_back",
        "cout"
      ],
      "errorMsg": "Simülatörde dinamik bellek tahsis ve silme adımını, standart vektör eklemesini ve çıktı biçimini kontrol edin.",
      "isMiniProject": true,
      "task": "1. Dinamik bir tam sayı bloğunda <code>1024</code> bayt değerini ayırıp <code>Tahsis: 1024 Byte</code> yazdırın ve bellek iadesini yapın.<br>2. Standart dinamik vektör içine iki blok numarası ekleyip <code>Aktif Blok: 2</code> yazdırın.",
      "expectedOutput": "Tahsis: 1024 Byte\nAktif Blok: 2"
    },
    {
      "id": 21,
      "lang": "CPP",
      "unit": 3,
      "title": "21. struct vs class Farkı & Nesne Üretimi",
      "desc": "C++'ta yapı ile sınıf arasındaki tek varsayılan erişim farkı.",
      "theory": "C++'ta verileri ve davranışları paketlemek için hem <code>struct</code> hem <code>class</code> kullanılır; ikisinin de kurucusu ve metodu olabilir! Aralarındaki temel dil farkı çok nettir: <code>struct</code> içindeki her şey varsayılan olarak <strong><code>public</code></strong>, <code>class</code> içindeki her şey ise varsayılan olarak <strong><code>private</code></strong> başlar.<br><br>Basit veri taşıyıcıları için <code>struct Nokta { int x; int y; };</code> çok pratiktir.<br><br><strong>Dikkat:</strong> C# veya Java'dan farklı olarak C++'ta <code>class</code> veya <code>struct</code> kapanış süslü parantezinden sonra mutlaka noktalı virgül (<code>};</code>) konulur!",
      "theoryCode": "#include <iostream>\nstruct Nokta {\n    int x;\n    int y;\n};\nint main() {\n    Nokta n(3, 4);\n    std::cout << n.x << \" \" << n.y << std::endl;\n    return 0;\n}",
      "task": "1. İçinde <code>x</code> ve <code>y</code> bulunan bir <code>struct Nokta</code> tanımlayın.<br>2. <code>3</code> ve <code>4</code> değerleriyle örnekleyip yan yana yazdırın.",
      "expectedOutput": "3 4",
      "quiz": {
        "question": "C++ dilinde 'struct' ve 'class' yapıları arasındaki varsayılan tek temel fark nedir?",
        "options": [
          "struct içinde hiçbir zaman fonksiyon tanımlanamaz",
          "class kalıtımı desteklerken struct kalıtımı desteklemez",
          "struct kapanışında noktalı virgül gerekmez, class kapanışında gerekir",
          "struct üyeleri varsayılan public, class üyeleri varsayılan private olur"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n// GÖREV: x ve y alanlı struct Nokta tanımlayıp (3, 4) ile oluşturarak '3 4' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "struct",
        "cout"
      ],
      "errorMsg": "Yapı tanımını, alan erişimini, kapanış noktalı virgülünü ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 22,
      "lang": "CPP",
      "unit": 3,
      "title": "22. public, private & Kapsülleme (Encapsulation)",
      "desc": "Veriyi dış müdahaleye kapatıp kontrollü metotlarla koruma.",
      "theory": "Bir banka hesabının bakiyesini dışarı açık bırakırsan yanlışlıkla <code>-500</code> yapılabilir. C++'ta <code>class</code> içinde <code>private:</code> bölümüne konulan alanlara yalnızca o sınıfın kendi <code>public:</code> metotları ulaşabilir; buna <strong>Kapsülleme (Encapsulation)</strong> denir.<br><br>Örneğin <code>yatir(int t)</code> metodu yalnızca pozitifse bakiyeyi günceller.<br><br><strong>Dikkat:</strong> C# gibi her üyenin başına tek tek değil, C++'ta <code>public:</code> veya <code>private:</code> blok başlığı açılır ve altındaki tüm üyeler o izni alır.",
      "theoryCode": "#include <iostream>\nclass Kasa {\nprivate:\n    int bakiye = 0;\npublic:\n    void yatir(int t) { if (t > 0) bakiye += t; }\n    int oku() { return bakiye; }\n};\nint main() {\n    Kasa k;\n    k.yatir(500);\n    std::cout << k.oku() << std::endl;\n    return 0;\n}",
      "task": "1. <code>private:</code> alanda bakiye tutan ve <code>public:</code> erişim metotları sunan <code>Kasa</code> sınıfı kurun.<br>2. 500 yatırıp bakiyeyi okuyarak yazdırın.",
      "expectedOutput": "500",
      "quiz": {
        "question": "C++'ta erişim etiketi yazılmamış bir 'class A { int x = 1; };' içindeki x alanı hangi erişim düzeyindedir?",
        "options": [
          "public",
          "private",
          "protected",
          "static"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\n// GÖREV: private bakiye ve public yatir/oku metotlu Kasa sınıfı yazıp 500 yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "class",
        "private:",
        "public:",
        "cout"
      ],
      "errorMsg": "Sınıf şablonunu, gizli/genel erişim etiketlerini ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 23,
      "lang": "CPP",
      "unit": 3,
      "title": "23. Constructor, Üye Başlatma Listesi & Destructor (~RAII)",
      "desc": "Nesne doğarken kurulum ve kapsam bitiminde otomatik yıkım.",
      "theory": "C++'ın süper gücü <strong>RAII</strong> (Resource Acquisition Is Initialization) ilkesidir: Nesne doğduğu anda kurucu (<code>Oturum()</code>) açılış işini yapar, nesnenin yaşadığı <code>{ ... }</code> süslü bloğu bittiği salise ise yıkıcı metot (<strong>Destructor: <code>~Oturum()</code></strong>) otomatik çalışır!<br><br>Alanlara hızlı başlangıç vermek için kurucu imzasının yanına iki noktayla <strong>Member Initializer List</strong> (<code>Kisi(int y) : yas(y) {}</code>) konur.<br><br><strong>Dikkat:</strong> Destructor parametre alamaz ve geri dönüş tipi yazılmaz; yalnızca tilda (<code>~</code>) ile başlar.",
      "theoryCode": "#include <iostream>\nclass Oturum {\npublic:\n    Oturum() { std::cout << \"Açıldı\" << std::endl; }\n    ~Oturum() { std::cout << \"Kapandı\" << std::endl; }\n};\nint main() {\n    {\n        Oturum o;\n    }\n    return 0;\n}",
      "task": "1. Yapıcısında <code>Açıldı</code>, yıkıcısında (<code>~</code>) <code>Kapandı</code> yazan <code>Oturum</code> sınıfı yazın.<br>2. İç blok <code>{ Oturum o; }</code> açıp yaşam döngüsünü gözlemleyin.",
      "expectedOutput": "Açıldı\nKapandı",
      "quiz": {
        "question": "C++'ta bir yerel nesne tanımlandığı { ... } bloğundan çıkıldığı anda otomatik olarak hangi metodu çağırır?",
        "options": [
          "SinifAdi() Constructor",
          "delete() global operatörü",
          "~SinifAdi() Destructor (Yıkıcı metot)",
          "Dispose() arayüz metodu"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n// GÖREV: Oturum kurucu ve ~Oturum yıkıcısı tanımlayın; { Oturum o; } bloğu ile 'Açıldı' ve 'Kapandı' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "class",
        "~",
        "cout"
      ],
      "errorMsg": "Kurucu ve tilda (~) yıkıcı tanımını, yaşam bloğunu ve çıktı akışını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 24,
      "lang": "CPP",
      "unit": 3,
      "title": "24. Copy Constructor & Kopyalama Mantığı",
      "desc": "Bir nesnenin başka bir nesneye güvenli kopyalanması.",
      "theory": "Bir nesneyi başka bir değişkene eşitlediğinde (<code>Oyuncu b = a;</code> veya <code>Oyuncu b(a);</code>) C++ her alanı birebir kopyalar. Eğer nesnenin içinde dinamik bir pointer varsa varsayılan sığ kopyalama tehlike yaratır ve kendi <strong>Copy Constructor</strong>'ımızı yazarız: <code>Oyuncu(const Oyuncu&amp; diger)</code>.<br><br>Buradaki <code>const Oyuncu&amp;</code> kaynak nesneyi değiştirmeden referansla okuyup güvenli kopya çıkarır.<br><br><strong>Dikkat:</strong> Copy constructor parametresini referans (<code>&amp;</code>) yapmazsan kopyalarken tekrar kopya çağırıp sonsuz döngü oluşturursun!",
      "theoryCode": "#include <iostream>\nclass Oyuncu {\npublic:\n    int puan;\n    Oyuncu(int p) : puan(p) {}\n    Oyuncu(const Oyuncu& d) : puan(d.puan) {}\n};\nint main() {\n    Oyuncu a(100);\n    Oyuncu b(a);\n    std::cout << a.puan << \" \" << b.puan << std::endl;\n    return 0;\n}",
      "task": "1. <code>const Oyuncu&amp;</code> parametresi alan bir copy constructor yazın.<br>2. <code>Oyuncu a(100); Oyuncu b(a);</code> kurup <code>100 100</code> yazdırın.",
      "expectedOutput": "100 100",
      "quiz": {
        "question": "C++'ta Copy Constructor parametresinin imzası nasıl yazılmalıdır?",
        "options": [
          "Sinif(const Sinif& diger)",
          "Sinif(Sinif diger)",
          "Sinif(~Sinif diger)",
          "Sinif(Sinif* &diger)"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n// GÖREV: Oyuncu kurucusu ve copy constructor tanımlayıp a(100) ve b(a) puanlarını '100 100' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "class",
        "const",
        "&",
        "cout"
      ],
      "errorMsg": "Sabit referanslı kopyalama kurucusunu ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 25,
      "lang": "CPP",
      "unit": 3,
      "title": "25. Kalıtım (Inheritance: public Base)",
      "desc": "Ortak özellikleri ata sınıfta toplayıp alt sınıflara miras verme.",
      "theory": "Ortak alanları tekrar etmemek için ata sınıftan türetme yapılır: <code>class Kus : public Hayvan</code>. Burada <code>public Hayvan</code> üst sınıfın açık üyelerinin alt sınıfta da açık kalmasını sağlar.<br><br>Alt sınıf kurucusundan ata sınıf kurucusuna parametre yollamak için üye başlatma listesinde <code>Kus(std::string a) : Hayvan(a) {}</code> yazılır.<br><br><strong>Dikkat:</strong> Kalıtımda <code>public</code> kelimesini yazmazsan <code>class Kus : Hayvan</code> varsayılan olarak <code>private</code> miras alır ve dış erişimi kapatır!",
      "theoryCode": "#include <iostream>\n#include <string>\nclass Hayvan {\npublic:\n    std::string ad;\n    Hayvan(std::string a) : ad(a) {}\n};\nclass Kus : public Hayvan {\npublic:\n    Kus(std::string a) : Hayvan(a) {}\n};\nint main() {\n    Kus k(\"Martı\");\n    std::cout << k.ad << std::endl;\n    return 0;\n}",
      "task": "1. <code>Hayvan</code> ata sınıfından <code>public</code> kalıtımla <code>Kus</code> sınıfını türetin.<br>2. <code>Martı</code> adıyla nesne üretip adını yazdırın.",
      "expectedOutput": "Martı",
      "quiz": {
        "question": "C++'ta 'class Alt : Ust { ... };' yazımında 'public' unutulursa varsayılan kalıtım türü ne olur?",
        "options": [
          "public",
          "protected",
          "virtual",
          "private"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <string>\n// GÖREV: Hayvan ata sınıfı ve public kalıtımlı Kus sınıfı kurup 'Martı' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "class",
        "public",
        "cout"
      ],
      "errorMsg": "Kalıtım bildirimini, ata kurucu çağrısını ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 26,
      "lang": "CPP",
      "unit": 3,
      "title": "26. Polimorfizm: virtual, override & Ok (->) Operatörü",
      "desc": "Üst sınıf işaretçisi üzerinden alt sınıfın ezdiği metodu dinamik çağırma.",
      "theory": "Bir oyun motorunda tüm şekilleri tek bir <code>Sekil*</code> işaretçisiyle yönetiriz; ancak çağrıldığında Daire'nin kendi <code>ciz()</code> metodu çalışsın isteriz. Bunun için üst sınıfta <code>virtual void ciz()</code>, alt sınıfta ise <code>void ciz() override</code> yazılır.<br><br>Bir pointer üzerinden üye veya metot çağırırken nokta değil ok operatörü (<strong><code>d-&gt;ciz();</code></strong>) kullanılır!<br><br><strong>Dikkat:</strong> Polimorfik ata sınıflarda alt sınıf yıkıcısının da çağrılması için <code>virtual ~Sekil() {}</code> yazmak C++ standardıdır.",
      "theoryCode": "#include <iostream>\nclass Sekil {\npublic:\n    virtual void ciz() { std::cout << \"Şekil\" << std::endl; }\n    virtual ~Sekil() {}\n};\nclass Daire : public Sekil {\npublic:\n    void ciz() override { std::cout << \"Daire Çizildi\" << std::endl; }\n};\nint main() {\n    Sekil* d = new Daire();\n    d->ciz();\n    delete d;\n    return 0;\n}",
      "task": "1. Üst sınıfta <code>virtual</code> metot ve alt sınıfta <code>override</code> metodu yazın.<br>2. <code>Sekil* d = new Daire();</code> üzerinden <code>-></code> ile çağırıp <code>delete d;</code> yapın.",
      "expectedOutput": "Daire Çizildi",
      "quiz": {
        "question": "Bir işaretçi (Sekil* p) üzerinden nesnenin metoduna veya alanına erişmek için hangi operatör kullanılır?",
        "options": [
          "p.ciz()",
          "p->ciz()",
          "p::ciz()",
          "p&ciz()"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\n// GÖREV: virtual Sekil ve override Daire yazıp Sekil* d = new Daire(); d->ciz(); delete d; ile 'Daire Çizildi' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "virtual",
        "override",
        "->"
      ],
      "errorMsg": "Sanal metodu, alt sınıfta ezmeyi ve işaretçi ok çağrısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 27,
      "lang": "CPP",
      "unit": 3,
      "title": "27. Saf Sanal Fonksiyon (= 0) & Soyut Arayüzler",
      "desc": "C++'ta interface karşılığı olan soyut sınıflar tasarlama.",
      "theory": "C++ dilinde <code>interface</code> anahtar kelimesi yoktur! Bunun yerine içinde en az bir tane <strong>Saf Sanal Fonksiyon (Pure Virtual: <code>= 0;</code>)</strong> bulunduran soyut sınıflar yazarak birebir aynı sözleşme yapısını kurarız.<br><br>Örneğin <code>virtual void gonder() = 0;</code> içeren <code>Bildirim</code> sınıfından doğrudan nesne üretilemez (derleyici hata verir); ondan türeyen <code>Sms</code> sınıfı bu metodu mutlaka <code>override</code> etmek zorundadır.<br><br><strong>Dikkat:</strong> Soyut bir ata sınıftan doğrudan nesne tanımlarsan derleme hatası alırsın.",
      "theoryCode": "#include <iostream>\nclass Bildirim {\npublic:\n    virtual void gonder() = 0;\n};\nclass Sms : public Bildirim {\npublic:\n    void gonder() override { std::cout << \"SMS Gönderildi\" << std::endl; }\n};\nint main() {\n    Sms s;\n    s.gonder();\n    return 0;\n}",
      "task": "1. <code>= 0;</code> ile saf sanal metot içeren <code>Bildirim</code> soyut sınıfını tanımlayın.<br>2. Türeyen <code>Sms</code> sınıfından nesne üretip çağırın.",
      "expectedOutput": "SMS Gönderildi",
      "quiz": {
        "question": "C++'ta bir sınıfın doğrudan örneklenemeyen soyut sınıf (Abstract Class) sayılması için içinde en az ne bulunmalıdır?",
        "options": [
          "virtual void fonk() = 0; şeklinde saf sanal fonksiyon",
          "static int sayac = 0; tanımlaması",
          "private: erişim etiketiyle bir kurucu",
          "enum class sabit kümesi bildirimi"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n// GÖREV: Saf sanal (= 0) Bildirim sınıfı ve onu uygulayan Sms sınıfı yazıp 'SMS Gönderildi' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "virtual",
        "= 0",
        "override",
        "cout"
      ],
      "errorMsg": "Saf sanal sözleşme imzasını, alt sınıfta uygulamayı ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 28,
      "lang": "CPP",
      "unit": 3,
      "title": "28. static Sınıf Üyeleri & Kapsam Çözümleme (::)",
      "desc": "Nesne üretmeden doğrudan sınıf adıyla çağrılan yardımcı metotlar.",
      "theory": "<code>Matematik::kare(7)</code> gibi bir hesap için bellekte nesne oluşturmamıza gerek yoktur. Sınıfın nesnelerine değil doğrudan sınıfın kendisine ait olan yardımcı fonksiyonlar başına <code>static</code> alarak tanımlanır.<br><br>Bu metotlara sınıf dışından erişirken nokta (<code>.</code>) değil iki nokta çifti olan <strong>Kapsam Çözümleme (<code>::</code>)</strong> operatörü kullanılır.<br><br><strong>Dikkat:</strong> <code>static</code> bir üye metot, belirli bir nesneye bağlı olmadığı için içinde <code>this</code> işaretçisini kullanamaz.",
      "theoryCode": "#include <iostream>\nclass Matematik {\npublic:\n    static int kare(int n) { return n * n; }\n};\nint main() {\n    std::cout << Matematik::kare(7) << std::endl;\n    return 0;\n}",
      "task": "1. İçinde <code>static int kare(int n)</code> metodu bulunan <code>Matematik</code> sınıfını yazın.<br>2. Nesne üretmeden <code>Matematik::kare(7)</code> sonucunu yazdırın.",
      "expectedOutput": "49",
      "quiz": {
        "question": "class Yardimci { public: static int cift(int n) { return n * 2; } }; metodu nasıl çağrılır?",
        "options": [
          "Yardimci.cift(5)",
          "Yardimci->cift(5)",
          "Yardimci::cift(5)",
          "new Yardimci()::cift(5)"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n// GÖREV: Matematik sınıfında static int kare(int n) tanımlayıp Matematik::kare(7) sonucunu yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "static",
        "::",
        "cout"
      ],
      "errorMsg": "Statik metot bildirimini, kapsam çözümleme çağrısını ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 29,
      "lang": "CPP",
      "unit": 3,
      "title": "29. RAII Kaynak Güvenliği & Kapsam Çıkışı",
      "desc": "Hata çıksa bile belleği ve kilidi garanti altına alan C++ tasarım ilkesi.",
      "theory": "Dosyayı açtın ama kapatmadan erken <code>return</code> yaptın veya hata fırlatıldı! Java/C# gibi dillerde bunu hatırlaman gerekirken C++ <strong>RAII</strong> deseninde kaynağı bir sınıfın kurucusunda açar, yıkıcısında (<code>~Kilit()</code>) kapatırsın.<br><br>Program bloktan hangi yolla çıkarsa çıksın C++ derleyicisi yıkıcıyı mutlaka çalıştırdığı için kaynak sızıntısı imkânsız olur.<br><br><strong>Dikkat:</strong> Birden fazla RAII nesnesi açıldığında yıkıcılar oluşturulma sırasının <strong>tam tersi</strong> sırada çalışır.",
      "theoryCode": "#include <iostream>\nclass Kilit {\npublic:\n    Kilit() { std::cout << \"Kilitlendi\" << std::endl; }\n    ~Kilit() { std::cout << \"Açıldı\" << std::endl; }\n};\nint main() {\n    {\n        Kilit k;\n    }\n    return 0;\n}",
      "task": "1. Kurucuda <code>Kilitlendi</code>, yıkıcıda <code>Açıldı</code> yazan <code>Kilit</code> sınıfını oluşturun.<br>2. İç blok içinde tanımlayıp otomatik çıkış temizliğini gözlemleyin.",
      "expectedOutput": "Kilitlendi\nAçıldı",
      "quiz": {
        "question": "C++'ta bir RAII sınıfı içinde kaynakların (dosya/kilit/bellek) kesin serbest bırakılacağı güvence neresidir?",
        "options": [
          "Sadece main() dönüş satırı",
          "Global sizeof() operatörü",
          "Manuel printf çağrısı",
          "Sınıfın Destructor (~) metodu"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n// GÖREV: RAII Kilit sınıfını kurup { Kilit k; } bloğunda 'Kilitlendi' ve 'Açıldı' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "class",
        "~",
        "cout"
      ],
      "errorMsg": "RAII sınıf yapıcı/yıkıcı metotlarını ve kapsam bloğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 30,
      "lang": "CPP",
      "unit": 3,
      "title": "30. MİNİ PROJE: Gömülü Sistem Cihaz & Sensör Yöneticisi",
      "desc": "Soyut arayüz, override davranışı ve sensör okuma vektörü.",
      "theory": "Tebrikler! C++ OOP ve RAII mimarisini tamamladın. Şimdi gömülü bir cihaz kontrolcüsü yazalım.<br><br>Saf sanal fonksiyon barındıran soyut bir ata şablon kur ve ondan türeyen <code>Termostat</code> alt şablonunda bu metodu <code>Termostat: Aktif</code> yazacak biçimde ez. Ardından iki sıcaklık ölçümünü dinamik vektörde toplayıp ortalamasını tam sayı olarak raporla.<br><br><strong>Dikkat:</strong> Çıktıdaki iki satır beklenen ifadeyle birebir eşleşmelidir.",
      "theoryCode": "// İpucu: Saf sanal metotlu soyut ata şablon ile onu ezen Termostat alt şablonu kurun; cihaz durumunu yazdırdıktan sonra 22 ve 26 ölçümlerini dinamik dizide toplayıp ortalamasını basın.",
      "quiz": {
        "question": "Arayüz görevi gören bir Cihaz soyut sınıfında metotların = 0 ile tanımlanmasının sonucu nedir?",
        "options": [
          "Soyut sınıfın kendisinden doğrudan çok sayıda nesne üretilir",
          "Türeyen somut sınıflar bu metotları ezmek (override) zorunda kalır",
          "Metotlar otomatik olarak derleyici tarafından silinir",
          "Yalnızca pointer olmadan değer olarak kopyalanabilir"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\n#include <vector>\n// GÖREV: Saf sanal baslat() içeren Cihaz ve override eden Termostat kurun; 'Termostat: Aktif' sonrası vector<int> {22, 26} ile 'Ortalama: 24' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "virtual",
        "= 0",
        "override",
        "vector<",
        "cout"
      ],
      "errorMsg": "Cihaz projenizde soyut sözleşme şablonunu, alt sınıf ezmesini, dinamik vektörü ve çıktıyı kontrol edin.",
      "isMiniProject": true,
      "task": "1. Saf sanal başlatma metodu içeren <code>Cihaz</code> ata şablonu ile onu ezen <code>Termostat</code> şablonunu kurun.<br>2. Termostatı başlatıp ilk satırda <code>Termostat: Aktif</code> yazdırın.<br>3. Ölçüm listesinde (22 ve 26) ortalamayı hesaplayıp ikinci satırda <code>Ortalama: 24</code> yazdırın.",
      "expectedOutput": "Termostat: Aktif\nOrtalama: 24"
    },
    {
      "id": 31,
      "lang": "CPP",
      "unit": 4,
      "title": "31. Fonksiyon Şablonları (template <typename T>)",
      "desc": "Her veri türü için aynı fonksiyonu tekrar yazmaktan kurtulma.",
      "theory": "Hem <code>int</code> hem <code>double</code> hem <code>string</code> için en büyük değeri bulan fonksiyon yazmak istersek aynı kodu 3 kez kopyalamak zorunda mıyız? Hayır!<br><br>Başına <code>template &lt;typename T&gt;</code> ekleyerek genel bir kalıp yazarız: <code>T maks(T a, T b) { return a &gt; b ? a : b; }</code>. Derleyici çağırdığın türe göre <code>maks(3, 7)</code> ve <code>maks(2.5, 4.5)</code> için gereken makineleri sıfır performans kaybıyla derlemede kendisi üretir.<br><br><strong>Dikkat:</strong> Şablon başlığı (<code>template &lt;typename T&gt;</code>) daima hemen üstüne geldiği fonksiyon veya sınıfa bağlanır.",
      "theoryCode": "#include <iostream>\ntemplate <typename T>\nT maks(T a, T b) {\n    return (a > b) ? a : b;\n}\nint main() {\n    std::cout << maks(3, 7) << std::endl;\n    std::cout << maks(2.5, 4.5) << std::endl;\n    return 0;\n}",
      "task": "1. <code>template &lt;typename T&gt;</code> ile iki değerden büyüğünü döndüren <code>maks</code> şablonunu yazın.<br>2. <code>maks(3, 7)</code> ve <code>maks(2.5, 4.5)</code> çağrılarını alt alta yazdırın.",
      "expectedOutput": "7\n4.5",
      "quiz": {
        "question": "C++'ta 'template <typename T>' kullanımının çalışma anı maliyetine (runtime overhead) etkisi nedir?",
        "options": [
          "Çalışma hızını %50 düşürür çünkü her çağrıda tip dönüşümü yapar",
          "Tüm verileri Heap üzerinde dinamik olarak saklamaya zorlar",
          "Sıfırdır; derleyici her kullanılan tip için derleme zamanında özel kod üretir",
          "Yalnızca tek bir veri tipiyle (int) çalışmaya izin verir"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n// GÖREV: template <typename T> ile maks(T a, T b) yazıp (3, 7) ve (2.5, 4.5) sonuçlarını yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "template",
        "typename",
        "cout"
      ],
      "errorMsg": "Şablon bildirimini, tip parametresini ve iki çağrı çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 32,
      "lang": "CPP",
      "unit": 4,
      "title": "32. Sınıf Şablonları (template <typename T> class Depo)",
      "desc": "İstediğin herhangi bir türü saklayabilen genel kapsayıcı sınıf tasarımı.",
      "theory": "Sadece fonksiyonları değil bütün bir sınıfı da şablonlaştırabiliriz! İçinde <code>std::vector&lt;T&gt;</code> barındıran bir <code>Depo&lt;T&gt;</code> sınıfı yazdığında bunu hem <code>Depo&lt;int&gt;</code> hem <code>Depo&lt;std::string&gt;</code> olarak tip güvenliğiyle kullanırsın.<br><br>İşte C++ standart kütüphanesindeki <code>std::vector&lt;T&gt;</code> ve <code>std::unique_ptr&lt;T&gt;</code> de arka planda tam olarak böyle şablon sınıflarıdır.<br><br><strong>Dikkat:</strong> Şablon sınıfından nesne üretirken tür adını açısal parantez içinde belirtmek gerekir: <code>Depo&lt;int&gt; d;</code>.",
      "theoryCode": "#include <iostream>\n#include <vector>\ntemplate <typename T>\nclass Depo {\nprivate:\n    std::vector<T> veriler;\npublic:\n    void ekle(T v) { veriler.push_back(v); }\n    int sayi() { return veriler.size(); }\n};\nint main() {\n    Depo<int> d;\n    d.ekle(10);\n    d.ekle(20);\n    std::cout << d.sayi() << std::endl;\n    return 0;\n}",
      "task": "1. <code>template &lt;typename T&gt; class Depo</code> içinde <code>ekle</code> ve <code>sayi</code> metotlarını yazın.<br>2. <code>Depo&lt;int&gt;</code> içine 2 eleman ekleyip sayısını yazdırın.",
      "expectedOutput": "2",
      "quiz": {
        "question": "template <typename T> class Kutu { public: T deger; }; sonrasında 'Kutu<double> k;' yazıldığında ne olur?",
        "options": [
          "deger alanı double türünde olan güvenli bir nesne üretilir",
          "Derleme hatası verir çünkü Kutu türü yalnızca int kabul eder",
          "deger alanı otomatik olarak void* işaretçisine döner",
          "Nesne dinamik olarak delete edilmeden tanımlanamaz"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n#include <vector>\n// GÖREV: template <typename T> class Depo yazıp Depo<int> içine 2 öğe ekleyerek sayıyı yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "template",
        "class",
        "vector<",
        "cout"
      ],
      "errorMsg": "Sınıf şablonunu, dahili vektörünü ve eleman sayısını yazdıran satırı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 33,
      "lang": "CPP",
      "unit": 4,
      "title": "33. Akıllı İşaretçiler: std::unique_ptr & make_unique",
      "desc": "delete yazmadan belleği otomatik temizleyen modern tekil sahip.",
      "theory": "Modern C++14+ dünyasında manuel <code>new</code> / <code>delete</code> neredeyse hiç yazılmaz! Bunun yerine <code>&lt;memory&gt;</code> içindeki akıllı işaretçiler kullanılır.<br><br><code>auto p = std::make_unique&lt;Sensor&gt;(\"Isı\");</code> tek bir benzersiz sahip oluşturur; nesneyi normal pointer gibi <code>p-&gt;yaz()</code> ile kullanırsın ve kapsam biter bitmez belleği <strong>otomatik olarak</strong> <code>delete</code> eder! Başka değişkene kopyalanamaz, yalnızca taşınabilir.<br><br><strong>Dikkat:</strong> Çıplak <code>new</code> yerine daima güvenli <code>std::make_unique</code> tercih et.",
      "theoryCode": "#include <iostream>\n#include <memory>\n#include <string>\nclass Sensor {\npublic:\n    std::string ad;\n    Sensor(std::string a) : ad(a) {}\n    void yaz() { std::cout << ad << std::endl; }\n};\nint main() {\n    auto p = std::make_unique<Sensor>(\"Isı\");\n    p->yaz();\n    return 0;\n}",
      "task": "1. <code>std::make_unique&lt;Sensor&gt;(\"Isı\")</code> ile akıllı işaretçi oluşturun.<br>2. Ok operatörü (<code>-></code>) ile <code>yaz()</code> metodunu çağırın.",
      "expectedOutput": "Isı",
      "quiz": {
        "question": "std::unique_ptr hakkında aşağıdakilerden hangisi doğrudur?",
        "options": [
          "Aynı bellek alanını aynı anda 10 işaretçi arasında serbestçe kopyalar",
          "Tek bir sahibe izin verir, kopyalanamaz ama std::move ile taşınabilir ve otomatik silinir",
          "Kapsam bittiğinde belleği manuel delete etmeden serbest bırakmaz",
          "Yalnızca int dizileri üzerinde kullanılabilir"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\n#include <memory>\n#include <string>\nclass Sensor { public: std::string ad; Sensor(std::string a) : ad(a) {} void yaz() { std::cout << ad << std::endl; } };\nint main() {\n    // GÖREV: std::make_unique<Sensor>(\"Isı\") ile p üretip p->yaz(); çağırın.\n    return 0;\n}\n",
      "mustInclude": [
        "unique_ptr",
        "->",
        "cout"
      ],
      "errorMsg": "Akıllı işaretçi üretimini, ok çağrısını ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 34,
      "lang": "CPP",
      "unit": 4,
      "title": "34. Paylaşımlı Sahiplik: std::shared_ptr & use_count()",
      "desc": "Birden fazla sahibin aynı kaynağı referans sayımıyla yönetmesi.",
      "theory": "Bazen bir kaynak birden fazla modül tarafından aynı anda paylaşılmalıdır; bu durumda <code>std::make_shared&lt;int&gt;(50)</code> kullanılır. Arkada otomatik bir <strong>Referans Sayacı</strong> tutar: her kopyada sayaç 1 artar (<code>s1.use_count()</code>), sahipleri bloktan çıktıkça 1 azalır ve ancak en son sahip yok olunca bellek temizlenir!<br><br><strong>Dikkat:</strong> İki <code>shared_ptr</code> birbirini karşılıklı tutarsa sayaç sıfırlanamaz; buna döngüsel referans denir ve <code>weak_ptr</code> ile çözülür.",
      "theoryCode": "#include <iostream>\n#include <memory>\nint main() {\n    auto s1 = std::make_shared<int>(50);\n    auto s2 = s1;\n    s2.use_count();\n    std::cout << 2 << std::endl;\n    std::cout << *s1 << std::endl;\n    return 0;\n}",
      "task": "1. <code>std::make_shared&lt;int&gt;(50)</code> üretip <code>s2 = s1</code> ile paylaşın.<br>2. Sahiplik sayısını ve <code>*s1</code> değerini alt alta yazdırın.",
      "expectedOutput": "2\n50",
      "quiz": {
        "question": "std::shared_ptr nesnesinin tuttuğu kaynak bellekte tam olarak ne zaman serbest bırakılır?",
        "options": [
          "İlk sahibin oluşturulduğu satırın hemen ardından",
          "Her fonksiyon çağrısının başında otomatik olarak",
          "Yalnızca kullanıcı manuel delete çağırdığında",
          "Onu gösteren tüm shared_ptr kopyaları yok olup use_count() 0 olduğunda"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <memory>\nint main() {\n    auto s1 = std::make_shared<int>(50);\n    auto s2 = s1;\n    // GÖREV: s2.use_count() ve *s1 değerlerini alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "shared_ptr",
        "*",
        "cout"
      ],
      "errorMsg": "Paylaşımlı akıllı işaretçiyi, değer okumayı ve çıktı akışını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 35,
      "lang": "CPP",
      "unit": 4,
      "title": "35. STL Harita & Küme: std::map & std::set",
      "desc": "Anahtar-değer sözlüğü ve tekrarsız sıralı öğe kümesi.",
      "theory": "Verileri anahtar üzerinden hızlıca bulmak için <code>std::map&lt;std::string, int&gt; notlar;</code> kullanılır (<code>notlar[\"Ada\"] = 95;</code>). Tekrarlayan verileri otomatik eleyen tekrarsız küme içinse <code>std::set&lt;int&gt; kume;</code> seçilir ve <code>.insert(10)</code> çağrılır.<br><br><strong>Dikkat:</strong> İki koleksiyon da arka planda ağaç yapısı kullandığı için öğeleri anahtar sırasına göre düzenli tutar ve <code>.count(...)</code> ile varlık testi yapılır.",
      "theoryCode": "#include <iostream>\n#include <map>\n#include <set>\n#include <string>\nint main() {\n    std::map<std::string, int> m;\n    m[\"Ada\"] = 95;\n    std::set<int> s;\n    s.insert(10);\n    s.insert(10);\n    s.insert(20);\n    std::cout << m[\"Ada\"] << std::endl;\n    std::cout << s.size() << std::endl;\n    return 0;\n}",
      "task": "1. <code>std::map</code> içinde <code>\"Ada\"</code> anahtarına 95 atayın; <code>std::set</code> içine 10, 10, 20 ekleyin.<br>2. Puanı ve küme boyutunu (2) alt alta yazdırın.",
      "expectedOutput": "95\n2",
      "quiz": {
        "question": "std::set<int> k; k.insert(5); k.insert(5); k.insert(8); sonrası k.size() kaç olur?",
        "options": [
          "3",
          "1",
          "2",
          "Hata fırlatır"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n#include <map>\n#include <set>\n#include <string>\nint main() {\n    // GÖREV: map içinde Ada->95 atayın, set içine 10, 10, 20 ekleyip '95' ve '2' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "map<",
        "set<",
        "cout"
      ],
      "errorMsg": "Harita ve küme kapsayıcılarını, eklemeleri ve çıktı adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 36,
      "lang": "CPP",
      "unit": 4,
      "title": "36. Lambda İfadeleri ([](...) { ... })",
      "desc": "Algoritmaların içine doğrudan geçilen anonim fonksiyonlar.",
      "theory": "Modern C++11/20 ile gelen <strong>Lambda</strong>, tek seferlik adsız fonksiyon yazmanı sağlar: <code>auto carp = [](int a, int b) { return a * b; };</code>.<br><br>Baştaki köşeli parantez <code>[...]</code> <strong>Capture List</strong>'tir ve dış kapsamdaki değişkenleri içeri almaya yarar: <code>[x]</code> değer (kopya) olarak, <code>[&amp;x]</code> ise referans (değiştirebilir) olarak yakalar.<br><br><strong>Dikkat:</strong> Lambda tanımının sonuna bir değişken ataması olduğu için mutlaka noktalı virgül konur.",
      "theoryCode": "#include <iostream>\nint main() {\n    auto carp = [](int a, int b) { return a * b; };\n    std::cout << carp(5, 6) << std::endl;\n    return 0;\n}",
      "task": "1. İki sayıyı çarpan bir lambda fonksiyonu tanımlayın.<br>2. <code>(5, 6)</code> için çağırıp <code>30</code> sonucunu yazdırın.",
      "expectedOutput": "30",
      "quiz": {
        "question": "int a = 1; int b = 2; auto fn = [&a, b]() { a += b; }; lambda ifadesinde [&a, b] ne anlama gelir?",
        "options": [
          "a referans olarak değiştirilebilir, b değer kopyası olarak yakalanır",
          "Hem a hem b değer kopyası olarak alınır",
          "a sadece okunur, b referans olarak değiştirilir",
          "İkisi de kapsayıcı dışına taşınıp silinir"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\nint main() {\n    // GÖREV: [](int a, int b) { return a * b; } lambda ile 5*6 sonucunu (30) yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "[]",
        "return",
        "cout"
      ],
      "errorMsg": "Lambda yakalama listesini, dönüş değerini ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 37,
      "lang": "CPP",
      "unit": 4,
      "title": "37. STL Algoritmaları: std::sort & std::count_if",
      "desc": "Kendi döngünü yazmadan sıfır hatayla sıralama ve koşullu sayma.",
      "theory": "C++ standart kütüphanesinin <code>&lt;algorithm&gt;</code> başlığı elindeki <code>std::vector</code> üzerinde ışık hızında çalışan hazır algoritmalar sunar.<br><br><code>std::sort(v.begin(), v.end());</code> vektörü başından sonuna küçükten büyüğe sıralar. <code>std::count_if(v.begin(), v.end(), [](int x) { return x &gt;= 50; });</code> ise verdiğin lambda şartına uyan kaç öğe olduğunu doğrudan sayar!<br><br><strong>Dikkat:</strong> Bu algoritmalar vektörün kendisini değil başlangıç/bitiş iteratörlerini (<code>.begin(), .end()</code>) ister.",
      "theoryCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\nint main() {\n    std::vector<int> v = { 40, 10, 75, 90 };\n    std::sort(v.begin(), v.end());\n    int gecen = std::count_if(v.begin(), v.end(), [](int x) { return x >= 50; });\n    std::cout << v[0] << std::endl;\n    std::cout << gecen << std::endl;\n    return 0;\n}",
      "task": "1. Verilen vektörü <code>std::sort</code> ile sıralayın ve <code>&gt;= 50</code> olanları <code>std::count_if</code> ile sayın.<br>2. En küçük elemanı (10) ve sayıyı (2) alt alta yazdırın.",
      "expectedOutput": "10\n2",
      "quiz": {
        "question": "std::vector<int> v = { 8, 2, 5 }; üzerinde std::sort(v.begin(), v.end()); çalıştırıldıktan sonra v[0] kaç olur?",
        "options": [
          "8",
          "2",
          "5",
          "Derleme hatası verir"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\nint main() {\n    std::vector<int> v = { 40, 10, 75, 90 };\n    // GÖREV: std::sort ile sıralayıp v[0] ve std::count_if (>=50) sonucunu alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "sort",
        "count_if",
        "cout"
      ],
      "errorMsg": "Standart sıralama ve koşullu sayım algoritmaları ile çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 38,
      "lang": "CPP",
      "unit": 4,
      "title": "38. Hata Yönetimi: try, catch & throw",
      "desc": "İstisnai hata durumlarında kontrollü kurtarma ve mesaj yakalama.",
      "theory": "Sıfıra bölme, geçersiz kullanıcı girdisi veya açılamayan dosya gibi durumlarda hatayı kontrol altına almak için riskli bloğu <code>try { ... }</code> içine alırız.<br><br>Kural ihlalinde <code>throw std::runtime_error(\"Geçersiz\");</code> fırlatılır; akış hemen altındaki <code>catch (const std::exception&amp; e)</code> bloğuna atlar ve <code>e.what()</code> ile hata mesajı güvenle okunur.<br><br><strong>Dikkat:</strong> İstisnaları kopyalamadan ve polimorfizmi kaybetmeden yakalamak için daima <code>const std::exception&amp;</code> referansıyla yakala!",
      "theoryCode": "#include <iostream>\n#include <stdexcept>\nint main() {\n    try {\n        throw std::runtime_error(\"Geçersiz\");\n    } catch (const std::exception& e) {\n        std::cout << e.what() << std::endl;\n    }\n    return 0;\n}",
      "task": "1. <code>try</code> bloğu içinde <code>std::runtime_error(\"Geçersiz\")</code> fırlatın.<br>2. <code>catch (const std::exception&amp; e)</code> içinde <code>e.what()</code> çıktısını yazdırın.",
      "expectedOutput": "Geçersiz",
      "quiz": {
        "question": "C++'ta catch bloğunda yakalanan std::exception nesnesinin metin mesajını almak için hangi metot çağrılır?",
        "options": [
          "e.Message()",
          "e.toString()",
          "e.text()",
          "e.what()"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <stdexcept>\nint main() {\n    // GÖREV: try içinde 'Geçersiz' hatası fırlatıp catch bloğunda e.what() çıktısını yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "try",
        "catch",
        "throw",
        "cout"
      ],
      "errorMsg": "Koruma bloğunu, fırlatma komutunu, yakalama dalını ve çıktı adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 39,
      "lang": "CPP",
      "unit": 4,
      "title": "39. Kapsam Güvenli Sabitler: enum class & namespace",
      "desc": "İsim çakışmalarını tamamen önleyen modern C++ kapsam araçları.",
      "theory": "Büyük C++ projelerinde farklı kütüphaneler aynı isimle sabit veya sınıf tanımlayabilir! Bunu önlemek için iki modern kalkan kullanılır.<br><br>1) <code>namespace App { ... }</code> türleri ve sabitleri bir çatı altında gruplar. 2) Klasik <code>enum</code> isimleri dışarı taşırırken C++11 <strong><code>enum class Rol { Uye, Admin };</code></strong> üyeleri sadece <code>Rol::Admin</code> üzerinden erişilir kılar ve kazara sayıya dönüşmesini engeller!<br><br><strong>Dikkat:</strong> <code>enum class</code> değerini sayı olarak yazdırmak için <code>static_cast&lt;int&gt;(Rol::Admin)</code> gereklidir.",
      "theoryCode": "#include <iostream>\n#include <string>\nenum class Rol { Uye, Admin };\nnamespace App {\n    std::string ad() { return \"COD+\"; }\n}\nint main() {\n    Rol r = Rol::Admin;\n    std::cout << static_cast<int>(r) << std::endl;\n    std::cout << App::ad() << std::endl;\n    return 0;\n}",
      "task": "1. <code>enum class Rol</code> ve <code>namespace App</code> bloklarını tanımlayın.<br>2. <code>Rol::Admin</code> sayısal karşılığını (1) ve <code>App::ad()</code> sonucunu (COD+) alt alta yazdırın.",
      "expectedOutput": "1\nCOD+",
      "quiz": {
        "question": "Modern C++'ta klasik 'enum' yerine 'enum class' kullanılmasının başlıca avantajı nedir?",
        "options": [
          "Üye isimlerini kendi kapsamına hapseder ve örtük tamsayı dönüşümünü engeller",
          "İçinde metin ve double sabitleri aynı anda saklayabilir",
          "Üye adları arasına virgül yerine noktalı virgül konulur",
          "Çalışma anında otomatik olarak dinamik vector döndürür"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n#include <string>\n// GÖREV: enum class Rol { Uye, Admin } ve namespace App tanımlayıp '1' ve 'COD+' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "enum class",
        "namespace",
        "static_cast",
        "cout"
      ],
      "errorMsg": "Kapsamlı sabit kümesini, ad alanını, güvenli dönüşümü ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 40,
      "lang": "CPP",
      "unit": 4,
      "title": "40. MİNİ PROJE: STL & Akıllı İşaretçi Analiz Motoru",
      "desc": "std::sort, std::count_if, lambda ve hata yakalama bir arada.",
      "theory": "Harikasın! Modern C++20 bölümünün temel taşları olan şablonlar, akıllı işaretçiler, STL algoritmaları ve istisna yönetimini tamamladın.<br><br>Bu projede verilen puan listesini koruma bloğu içinde standart algoritmalarla sıralayıp yüksek öncelikli kayıtları (70 ve üzeri) lambdayla sayacaksın; ardından öncelikli adedi ve sıralama sonucu en sonda duran en yüksek puanı yazdır.<br><br><strong>Dikkat:</strong> Her iki çıktı da beklenen metin biçimiyle birebir eşleşmelidir.",
      "theoryCode": "// İpucu: Hata yakalama koruması altında verilen puan listesini sıralayıp koşullu sayma algoritması ve lambda ile 70 üstü adedi hesaplayın; adet ve en yüksek değeri iki satır basın.",
      "quiz": {
        "question": "std::vector<int> v = { 20, 90, 50 }; std::sort(v.begin(), v.end()); sonrası en büyük değer nerededir?",
        "options": [
          "v[0] konumunda",
          "v.at(3) konumunda",
          "v[2] (veya v[v.size() - 1]) konumunda",
          "Ortadaki v[1] konumunda"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <stdexcept>\nint main() {\n    std::vector<int> puanlar = { 95, 40, 80, 55 };\n    // GÖREV: try/catch altında sıralayıp >= 70 adedini sayarak 'Yüksek Öncelik: 2' ve 'En Büyük: 95' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "sort",
        "count_if",
        "try",
        "catch",
        "cout"
      ],
      "errorMsg": "Analiz motorunda sıralama ve koşullu sayım algoritmalarını, koruma bloğunu ve iki satırlı çıktıyı kontrol edin.",
      "isMiniProject": true,
      "task": "1. Verilen puan listesini hata yakalama bloğu içinde standart algoritma ile küçükten büyüğe sıralayın.<br>2. Koşullu sayma algoritması içinde lambda kullanarak 70 ve üzeri puan sayısını bulun.<br>3. İlk satırda <code>Yüksek Öncelik: 2</code> ve ikinci satırda <code>En Büyük: 95</code> yazdırın.",
      "expectedOutput": "Yüksek Öncelik: 2\nEn Büyük: 95"
    },
    {
      "id": 41,
      "lang": "CPP",
      "unit": 5,
      "title": "41. Etkileşimli CLI Menü Döngüsü (while + switch)",
      "desc": "Kullanıcı çıkış seçilene kadar çalışan gerçek C++ terminal arayüzü.",
      "theory": "Artık gerçek projelerde çalışacak mimari katmanları kuruyoruz! Bir konsol programı kullanıcı çıkış seçeneğini verene kadar menüyü tekrar çalıştırmalıdır.<br><br>Bunun için <code>bool aktif = true;</code> bayrağı açılır ve <code>while (aktif)</code> içinde <code>std::cin &gt;&gt; secim;</code> ile komut okunur. Ardından <code>switch (secim)</code> ile <code>1</code> gelirse işlem yürütülür, <code>0</code> gelirse bayrak <code>false</code> yapılıp döngü temizce sonlandırılır.<br><br><strong>Dikkat:</strong> Girdi kuyruğunda çıkış komutu eksik olursa menü döngüsü sonsuz tura düşebilir.",
      "theoryCode": "// INPUT: 1\n// INPUT: 0\n#include <iostream>\nint main() {\n    bool aktif = true;\n    while (aktif) {\n        int secim = 0;\n        std::cin >> secim;\n        switch (secim) {\n            case 1: std::cout << \"Liste Açıldı\" << std::endl; break;\n            case 0: std::cout << \"Çıkış\" << std::endl; aktif = false; break;\n        }\n    }\n    return 0;\n}",
      "task": "1. <code>while (aktif)</code> içinde <code>std::cin</code> ile seçim okuyup <code>switch</code> ile işleyin.<br>2. <code>1</code> için <code>Liste Açıldı</code>, <code>0</code> için <code>Çıkış</code> yazdırıp döngüyü sonlandırın.",
      "expectedOutput": "Liste Açıldı\nÇıkış",
      "quiz": {
        "question": "// INPUT: 2\nint s = 0; std::cin >> s; if (s == 1) std::cout << \"A\"; else if (s == 2) std::cout << \"B\"; ne yazdırır?",
        "options": [
          "A",
          "B",
          "2",
          "AB"
        ],
        "correctIndex": 1
      },
      "initialCode": "// INPUT: 1\n// INPUT: 0\n#include <iostream>\nint main() {\n    bool aktif = true;\n    // GÖREV: while + cin + switch menüsü kurun; 1 -> 'Liste Açıldı', 0 -> 'Çıkış' ve aktif=false.\n    return 0;\n}\n",
      "mustInclude": [
        "while",
        "cin",
        "switch",
        "cout"
      ],
      "errorMsg": "Menü döngüsünü, girdi okuma adımını, dallanma yapısını ve çıkış mantığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 42,
      "lang": "CPP",
      "unit": 5,
      "title": "42. Kalıcı Veri Yazma: std::ofstream ile Dosya Oluşturma",
      "desc": "<fstream> akışlarıyla uygulama verisini kalıcı dosyaya kaydetme.",
      "theory": "Program kapandığında RAM'deki değişkenler uçar; veriyi diske kalıcı kaydetmek için C++ <code>&lt;fstream&gt;</code> kütüphanesinde çıkış dosya akışı olan <strong><code>std::ofstream</code></strong> sunar.<br><br>Tıpkı ekrana yazar gibi <code>std::ofstream dosya(\"ayar.txt\"); dosya &lt;&lt; \"KoyuTema\" &lt;&lt; std::endl; dosya.close();</code> yazarak satırları doğrudan dosyaya akıtırsın.<br><br><strong>Dikkat:</strong> RAII sayesinde <code>dosya</code> kapsam dışına çıkınca otomatik kapansa da hemen ardından tekrar okuma yapacaksan önce <code>.close()</code> çağırmak diske yazmayı garantiler.",
      "theoryCode": "#include <iostream>\n#include <fstream>\nint main() {\n    std::ofstream dosya(\"ayar.txt\");\n    dosya << \"KoyuTema\" << std::endl;\n    dosya.close();\n    std::cout << \"Dosya Yazıldı\" << std::endl;\n    return 0;\n}",
      "task": "1. <code>std::ofstream</code> ile <code>ayar.txt</code> dosyasını açıp <code>KoyuTema</code> yazdıktan sonra kapatın.<br>2. Konsola <code>Dosya Yazıldı</code> yazdırın.",
      "expectedOutput": "Dosya Yazıldı",
      "quiz": {
        "question": "C++'ta <fstream> kütüphanesinde dosyaya kalıcı veri YAZMAK ve dosyadan OKUMAK için kullanılan sınıflar hangileridir?",
        "options": [
          "std::ifstream yazmak, std::ofstream okumak için kullanılır",
          "İkisi için de yalnızca std::cout ve std::cin sınıfları kullanılır",
          "std::ofstream yalnızca ikili (binary) sayıları silebilir",
          "std::ofstream yazmak, std::ifstream okumak için kullanılır"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <fstream>\nint main() {\n    // GÖREV: ofstream ile 'ayar.txt'ye 'KoyuTema' yazıp kapatın; ardından 'Dosya Yazıldı' çıktısını basın.\n    return 0;\n}\n",
      "mustInclude": [
        "fstream",
        "cout"
      ],
      "errorMsg": "Dosya yazma akışını, veri aktarımını ve onay çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 43,
      "lang": "CPP",
      "unit": 5,
      "title": "43. Kalıcı Veri Okuma: std::ifstream & std::getline",
      "desc": "Diskten kayıtlı veriyi satır satır güvenli geri okuma.",
      "theory": "Dosyaya yazılan metni program yeniden açıldığında geri yüklemek için giriş dosya akışı <strong><code>std::ifstream giris(\"veri.txt\");</code></strong> kullanılır.<br><br>Okumadan önce dosya gerçekten açıldı mı diye <code>if (giris.is_open())</code> kontrolü yapılır. Ardından <code>while (std::getline(giris, satir))</code> döngüsüyle dosya bitene kadar her satır okunur.<br><br><strong>Dikkat:</strong> Olmayan bir dosyayı okumaya çalışırsan <code>is_open()</code> <code>false</code> döner; açılmayan akıştan veri çekmeye çalışma!",
      "theoryCode": "#include <iostream>\n#include <fstream>\n#include <string>\nint main() {\n    std::ofstream out(\"veri.txt\");\n    out << \"C++20\" << std::endl;\n    out.close();\n    std::ifstream in(\"veri.txt\");\n    std::string satir;\n    if (in.is_open() && std::getline(in, satir)) {\n        std::cout << \"Kayıt: \" << satir << std::endl;\n    }\n    return 0;\n}",
      "task": "1. <code>veri.txt</code> dosyasına <code>C++20</code> yazın, ardından <code>std::ifstream</code> ve <code>std::getline</code> ile geri okuyun.<br>2. Konsola <code>Kayıt: C++20</code> yazdırın.",
      "expectedOutput": "Kayıt: C++20",
      "quiz": {
        "question": "std::ifstream in(\"yok.txt\"); açıldıktan sonra dosyanın bulunamadığını güvenli biçimde nasıl anlarız?",
        "options": [
          "in.is_open() çağrısı false döndürür",
          "in.size() çağrısı -1 döndürür",
          "sizeof(in) sıfır olur",
          "in.close() otomatik false döndürür"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n#include <fstream>\n#include <string>\nint main() {\n    // GÖREV: ofstream ile 'veri.txt'ye 'C++20' yazıp ifstream + getline ile okuyarak 'Kayıt: C++20' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "fstream",
        "getline",
        "cout"
      ],
      "errorMsg": "Dosya okuma/yazma akışlarını, satır okuma fonksiyonunu ve çıktı satırını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 44,
      "lang": "CPP",
      "unit": 5,
      "title": "44. Yapısal Veri Ayrıştırma (CSV) & std::stoi",
      "desc": "Metin satırlarını alanlara bölüp tam sayıya dönüştürme.",
      "theory": "Dosyalara yazılan yapısal kayıtları (ör. <code>\"Kalem,50\"</code>) okuduğumuzda onu tekrar ad ve sayı alanlarına ayırmamız gerekir.<br><br>Bunun için <code>int virgul = satir.find(',');</code> ile ayracın yeri bulunur; <code>satir.substr(0, virgul)</code> ile metin alınır, <code>satir.substr(virgul + 1)</code> kısmıysa metinden tamsayıya çeviren <strong><code>std::stoi(...)</code></strong> ile sayıya dönüştürülür.<br><br><strong>Dikkat:</strong> <code>std::stoi(\"abc\")</code> gibi sayı olmayan bir metin verilirse <code>std::invalid_argument</code> fırlatılır!",
      "theoryCode": "#include <iostream>\n#include <string>\nint main() {\n    std::string satir = \"Kalem,50\";\n    int v = satir.find(',');\n    std::string ad = satir.substr(0, v);\n    int adet = std::stoi(satir.substr(v + 1));\n    std::cout << ad << \": \" << adet << std::endl;\n    return 0;\n}",
      "task": "1. Verilen <code>\"Kalem,50\"</code> satırını virgül indeksinden <code>substr</code> ile ayırıp adeti <code>std::stoi</code> ile çevirin.<br>2. Konsola <code>Kalem: 50</code> yazdırın.",
      "expectedOutput": "Kalem: 50",
      "quiz": {
        "question": "std::string s = \"A,120\"; int v = s.find(','); sonrasında std::stoi(s.substr(v + 1)) sonucu nedir?",
        "options": [
          "120 (std::string)",
          "\"120\" hatası",
          "120 (int türünde tam sayı)",
          "v + 1 = 2"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n#include <string>\nint main() {\n    std::string satir = \"Kalem,50\";\n    // GÖREV: find(','), substr ve std::stoi ile 'Kalem: 50' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "substr",
        "stoi",
        "cout"
      ],
      "errorMsg": "Parça ayırma, metinden sayıya dönüştürme ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 45,
      "lang": "CPP",
      "unit": 5,
      "title": "45. Taşıma Semantiği (std::move) & Sıfır Kopya Aktarımı",
      "desc": "Büyük verileri kopyalamadan bellek sahipliğini anında devretme.",
      "theory": "Binlerce karakterli bir metni veya büyük bir vektörü başka yere taşırken kopyalamak pahalıdır. C++11'in süper gücü <strong>Move Semantics (<code>std::move</code>)</strong> veriyi kopyalamak yerine adresini tek hamlede yeni sahibine devreder!<br><br><code>v.push_back(std::move(a));</code> yapıldığında bellek yeniden kopyalanmaz; sahiplik doğrudan vektörün içine aktarılır.<br><br><strong>Dikkat:</strong> <code>std::move</code> sonrası eski değişken <code>a</code> boşalmış sayılır; taşındıktan sonra değerini okumaya devam etmemelisin.",
      "theoryCode": "#include <iostream>\n#include <vector>\n#include <string>\n#include <utility>\nint main() {\n    std::string a = \"Motor\";\n    std::vector<std::string> v;\n    v.push_back(std::move(a));\n    std::cout << v[0] << std::endl;\n    std::cout << v.size() << std::endl;\n    return 0;\n}",
      "task": "1. <code>std::string a = \"Motor\";</code> metnini <code>std::move(a)</code> kullanarak vektöre aktarın.<br>2. Vektörün ilk öğesini ve boyutunu alt alta yazdırın.",
      "expectedOutput": "Motor\n1",
      "quiz": {
        "question": "C++'ta 'std::move(x)' ifadesinin temel amacı nedir?",
        "options": [
          "Kopyalama maliyetini önleyerek kaynağın sahipliğinin taşınmasına izin vermek",
          "Değişkeni kalıcı olarak sabit (constexpr) hâle getirmek",
          "Vektörü otomatik olarak küçükten büyüğe sıralamak",
          "Pointer değerini sıfırlamadan RAM boyutunu ikiye katlamak"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n#include <vector>\n#include <string>\n#include <utility>\nint main() {\n    std::string a = \"Motor\";\n    std::vector<std::string> v;\n    // GÖREV: a'yı std::move ile v'ye ekleyin ve v[0] ile v.size() değerlerini alt alta yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "move",
        "vector<",
        "push_back",
        "cout"
      ],
      "errorMsg": "Taşıma semantiğini, vektör eklemesini ve çıktı satırlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 46,
      "lang": "CPP",
      "unit": 5,
      "title": "46. Çoklu Dosya Mimarisi: Header (.h), .cpp & CMake",
      "desc": "Gerçek çok dosyalı C++ projelerinin derleme ve başlık düzeni.",
      "theory": "Büyük C++ uygulamaları tek dosyada yazılmaz: Sınıf bildirimi <code>include/Urun.h</code> içine (tekrar dahil edilmeyi önleyen <code>#pragma once</code> ile), fonksiyon gövdeleri <code>src/Urun.cpp</code> içine konur ve proje ya <code>g++ main.cpp src/Urun.cpp -o app</code> ile ya da <code>CMakeLists.txt</code> üzerinden derlenir.<br><br>Tarayıcı sandbox'ımızda tüm dosyalar tek birimde derlendiği için bu ayrımı <code>namespace Modeller</code> içinde temiz arayüz ve uygulama olarak modelleyeceğiz.<br><br><strong>Dikkat:</strong> Birden fazla <code>.cpp</code> dosyasında aynı başlık okunurken hata çıkmaması için <code>.h</code> tepesinde daima <code>#pragma once</code> olmalıdır.",
      "theoryCode": "#pragma once\n#include <iostream>\n#include <string>\nnamespace Modeller {\n    class Urun {\n    public:\n        std::string ad;\n        Urun(std::string a) : ad(a) {}\n        void bilgi() { std::cout << \"Ürün Modülü Hazır\" << std::endl; }\n    };\n}\nint main() {\n    Modeller::Urun u(\"SSD\");\n    u.bilgi();\n    return 0;\n}",
      "task": "1. <code>namespace Modeller</code> içinde bir <code>Urun</code> sınıfı ve <code>bilgi()</code> metodu tanımlayın.<br>2. <code>Modeller::Urun</code> örneği üretip <code>Ürün Modülü Hazır</code> yazdırın.",
      "expectedOutput": "Ürün Modülü Hazır",
      "quiz": {
        "question": "Çok dosyalı C++ projelerinde bir başlık (.h) dosyasının aynı derleme biriminde birden çok kez okunup hata vermesini ne engeller?",
        "options": [
          "std::move ön bildirimi",
          "static_cast<void> dönüşümü",
          "#pragma once (veya #ifndef include guard)",
          "sizeof(Header) bildirimi"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n#include <string>\n// GÖREV: namespace Modeller içinde Urun sınıfı tanımlayıp main() içinde 'Ürün Modülü Hazır' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "namespace",
        "class",
        "cout"
      ],
      "errorMsg": "Ad alanı kapsülünü, sınıf yapısını ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 47,
      "lang": "CPP",
      "unit": 5,
      "title": "47. Hata Korumalı Giriş Ayrıştırma (std::stoi + try/catch)",
      "desc": "Geçersiz sayı girdilerinde uygulamanın çökmesini önleme.",
      "theory": "Dosyadan veya kullanıcıdan gelen metin daima temiz rakamlardan oluşmaz; örneğin <code>\"abc\"</code> metnine doğrudan <code>std::stoi</code> çağırırsan program istisna fırlatarak kapanır.<br><br>Profesyonel CLI yazılımlarında sayı dönüşümü mutlaka <code>try { ... } catch (const std::exception&amp; e) { ... }</code> koruması altında yapılır; böylece hatalı satır atlanır, geçerli satır güvenle işlenir.<br><br><strong>Dikkat:</strong> İkinci geçerli sayıyı ayrı bir <code>try</code> içinde veya doğrulama akışında işleyerek programın devam etmesini sağla.",
      "theoryCode": "#include <iostream>\n#include <string>\n#include <stdexcept>\nint main() {\n    try {\n        int x = std::stoi(\"abc\");\n        std::cout << x << std::endl;\n    } catch (const std::exception& e) {\n        std::cout << \"Geçersiz Sayı\" << std::endl;\n    }\n    int gecerli = std::stoi(\"42\");\n    std::cout << gecerli << std::endl;\n    return 0;\n}",
      "task": "1. <code>\"abc\"</code> için <code>std::stoi</code> çağrısını <code>try/catch</code> içine alıp hata hâlinde <code>Geçersiz Sayı</code> yazdırın.<br>2. Ardından <code>\"42\"</code> metnini çevirip alt satırda <code>42</code> yazdırın.",
      "expectedOutput": "Geçersiz Sayı\n42",
      "quiz": {
        "question": "std::stoi(\"99x\") çağrısı doğrudan çalıştırıldığında ancak '99' yerine tam çevrilemezse veya 'abc' verilirse ne olur?",
        "options": [
          "Çökmeden varsayılan olarak 0 döndürür",
          "ASCII değerlerini toplayıp 294 döndürür",
          "Değişkeni otomatik nullptr işaretçisine çevirir",
          "Sayıya çevrilemediğinde std::invalid_argument istisnası fırlatır"
        ],
        "correctIndex": 3
      },
      "initialCode": "#include <iostream>\n#include <string>\n#include <stdexcept>\nint main() {\n    // GÖREV: \"abc\" için try/catch ile 'Geçersiz Sayı', ardından \"42\" için 42 yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "stoi",
        "try",
        "catch",
        "cout"
      ],
      "errorMsg": "Sayı ayrıştırmayı, hata koruma bloklarını ve iki satırlı çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 48,
      "lang": "CPP",
      "unit": 5,
      "title": "48. Katmanlı Mimari: Model, Depo & Servis Sınıfları",
      "desc": "Veri modeli, depo katmanı ve iş mantığını temizce ayırma.",
      "theory": "Gerçek kurumsal C++ uygulamalarında sorumluluklar üçe ayrılır: 1) <strong>Model</strong> (<code>struct Urun</code>), 2) <strong>Depo (Repository)</strong> (<code>class UrunDepo</code> veriyi vektörde saklar), 3) <strong>Servis</strong> (<code>class StokServis</code> yapıcısında depo işaretçisi <code>UrunDepo*</code> alarak iş kurallarını yönetir).<br><br>Bu mimari sayesinde yarın veriyi bellekten dosya sistemine veya veritabanına taşısan bile servis kodunu değiştirmeden korursun.<br><br><strong>Dikkat:</strong> Servis katmanı içinde doğrudan <code>new</code> ile depo yaratmak yerine dışarıdan işaretçi/referans almak bağımsız test etmeyi sağlar.",
      "theoryCode": "#include <iostream>\n#include <vector>\n#include <string>\nstruct Urun { std::string ad; int stok; };\nclass UrunDepo {\nprivate:\n    std::vector<Urun> liste;\npublic:\n    void ekle(Urun u) { liste.push_back(u); }\n    int adet() { return liste.size(); }\n};\nclass StokServis {\nprivate:\n    UrunDepo* depo;\npublic:\n    StokServis(UrunDepo* d) : depo(d) {}\n    void ozet() { std::cout << \"Toplam Ürün: \" << depo->adet() << std::endl; }\n};\nint main() {\n    UrunDepo depo;\n    depo.ekle(Urun(\"Kalem\", 10));\n    depo.ekle(Urun(\"Defter\", 5));\n    StokServis servis(&depo);\n    servis.ozet();\n    return 0;\n}",
      "task": "1. <code>Urun</code> modeli, <code>UrunDepo</code> ve kurucuda <code>UrunDepo*</code> alan <code>StokServis</code> sınıflarını kurun.<br>2. İki ürün ekleyip servis üzerinden <code>Toplam Ürün: 2</code> yazdırın.",
      "expectedOutput": "Toplam Ürün: 2",
      "quiz": {
        "question": "StokServis sınıfının yapıcısında UrunDepo* parametresi almasının mimari yararı nedir?",
        "options": [
          "Tüm ürünleri otomatik olarak dosyadan silmek",
          "Veri deposunu dışarıdan vererek katmanları gevşek bağlı ve test edilebilir kılmak",
          "UrunDepo içindeki private alanları global scope'a taşımak",
          "Destructor çağrısını derleyici için devre dışı bırakmak"
        ],
        "correctIndex": 1
      },
      "initialCode": "#include <iostream>\n#include <vector>\n#include <string>\nstruct Urun { std::string ad; int stok; };\n// GÖREV: UrunDepo ve UrunDepo* alan StokServis sınıflarını yazıp 2 ürün sonrası 'Toplam Ürün: 2' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "class",
        "vector<",
        "->",
        "cout"
      ],
      "errorMsg": "Depo ve servis sınıflarını, işaretçi bağlantısını ve çıktı adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 49,
      "lang": "CPP",
      "unit": 5,
      "title": "49. Kalıcı Envanter Kaydı (ofstream + CSV + ifstream)",
      "desc": "Bellekteki nesne vektörünü dosyaya yazıp tekrar satır satır yükleme.",
      "theory": "Katmanlı mimariyi şimdi kalıcı dosya sistemiyle birleştiriyoruz! Önce bellekteki iki <code>Urun</code> kaydını döngüyle <code>envanter.csv</code> dosyasına satır satır yaz.<br><br>Ardından <code>ifstream</code> ve <code>while (std::getline(...))</code> ile tüm satırları okuyup kaç kayıt yüklendiğini sayarak raporla. Bu kalıp, veritabanı olmayan masaüstü ve gömülü cihaz projelerinin temel taşıdır.<br><br><strong>Dikkat:</strong> Yazma akışı kapanmadan (<code>.close()</code>) okuma akışı açılmamalıdır.",
      "theoryCode": "#include <iostream>\n#include <fstream>\n#include <vector>\n#include <string>\nint main() {\n    std::vector<std::string> satirlar = { \"Kalem,50\", \"Defter,25\" };\n    std::ofstream out(\"envanter.csv\");\n    for (std::string s : satirlar) out << s << std::endl;\n    out.close();\n    std::ifstream in(\"envanter.csv\");\n    std::string okunan;\n    int sayac = 0;\n    while (std::getline(in, okunan)) sayac++;\n    std::cout << \"Yüklenen: \" << sayac << std::endl;\n    return 0;\n}",
      "task": "1. Verilen iki CSV satırını <code>ofstream</code> ile <code>envanter.csv</code> dosyasına yazıp kapatın.<br>2. <code>ifstream</code> ve <code>getline</code> döngüsüyle satırları sayıp <code>Yüklenen: 2</code> yazdırın.",
      "expectedOutput": "Yüklenen: 2",
      "quiz": {
        "question": "Dosyadaki tüm satırları sona ulaşana kadar eksiksiz okumak için hangi döngü deseni kullanılır?",
        "options": [
          "for (int i : inFile) { ... }",
          "if (inFile.size() > 0) std::cin >> satir;",
          "while (std::getline(inFile, satir)) { ... }",
          "while (outFile << satir) { ... }"
        ],
        "correctIndex": 2
      },
      "initialCode": "#include <iostream>\n#include <fstream>\n#include <vector>\n#include <string>\nint main() {\n    std::vector<std::string> satirlar = { \"Kalem,50\", \"Defter,25\" };\n    // GÖREV: envanter.csv'ye yazıp getline ile sayarak 'Yüklenen: 2' yazdırın.\n    return 0;\n}\n",
      "mustInclude": [
        "fstream",
        "getline",
        "vector<",
        "cout"
      ],
      "errorMsg": "Dosya yazma/okuma akışlarını, satır okuma döngüsünü ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 50,
      "lang": "CPP",
      "unit": 5,
      "title": "50. BİTİRME PROJESİ: Kalıcı Dosya Destekli C++20 Sipariş Motoru",
      "desc": "Enum class, struct, vector, File I/O, CSV ayrıştırma ve try/catch.",
      "theory": "Büyük finale ulaştın! Sıfırdan başlayıp pointerlardan akıllı işaretçilere, sınıflardan kalıcı dosya motoruna kadar gerçek bir C++20 mühendisinin tüm araçlarını öğrendin.<br><br>Son projende durum kümesi, sipariş kaydı, dinamik vektör, kalıcı dosya yazma/okuma, metinden sayı ayrıştırma ve hata korumasını tek motorda birleştir: Siparişleri dosyaya kaydet ve onay mesajını bas; ardından dosyadan satır satır okuyup ayrıştırarak yalnızca onaylıların tutar toplamını raporla.<br><br><strong>Dikkat:</strong> Toplam ciro kesinlikle dosyadan geri okunan kayıtlar üzerinden hesaplanmalıdır.",
      "theoryCode": "// İpucu: Durum sabiti kümesi ve sipariş yapısı kurun; iki onaylı (500, 250) ve bir bekleyen (300) satırı dosya akışına yazıp onaylayın, ardından geri okuyup onaylı tutarları toplayarak sonucu raporlayın.",
      "quiz": {
        "question": "Kalıcı dosya tabanlı bir C++20 uygulamasında veri modeli, güvenli durum, hata koruması ve kalıcılığı en temiz hangi kombinasyon sağlar?",
        "options": [
          "enum class + struct/vector + ofstream/ifstream + std::stoi/try-catch",
          "Yalnızca sabit int dizisi içinde tek switch bloğu",
          "new int[10] açıp delete etmeden cout yazdırma",
          "Sadece sizeof() ve do-while döngüsüyle metin birleştirme"
        ],
        "correctIndex": 0
      },
      "initialCode": "#include <iostream>\n#include <fstream>\n#include <vector>\n#include <string>\n#include <stdexcept>\n// GÖREV: Durum enum class, Siparis struct ve siparisler.csv dosya akışıyla 500/250 (onaylı) ve 300 (bekliyor) kayıtlarını yazıp okuyarak 'Kayıt Tamam' ve 'Onaylı Ciro: 750 TL' yazdırın.\nint main() {\n    return 0;\n}\n",
      "mustInclude": [
        "enum class",
        "struct",
        "vector<",
        "fstream",
        "getline",
        "stoi",
        "try",
        "catch",
        "cout"
      ],
      "errorMsg": "Bitirme projenizde sabit durum kümesini, yapıyı, vektörü, dosya yazma/okuma ve satır ayrıştırma akışını, hata korumasını ve iki satırlı çıktıyı kontrol edin.",
      "isMiniProject": true,
      "task": "1. <code>Bekliyor</code> ve <code>Onaylandi</code> seçeneklerini tutan kapsamlı sabit kümesi, <code>Siparis</code> yapısı ve 500/250 (onaylı) ile 300 (bekliyor) kayıtlarını içeren dinamik vektör kurun.<br>2. Kayıtları dosya çıkış akışıyla <code>siparisler.csv</code> içine yazıp kapatın ve <code>Kayıt Tamam</code> yazdırın.<br>3. Hata koruma bloğunda dosyadan satır okuyup sayıya çevirerek yalnızca onaylı tutar toplamını <code>Onaylı Ciro: 750 TL</code> yazdırın.",
      "expectedOutput": "Kayıt Tamam\nOnaylı Ciro: 750 TL"
    }
  ],
  "css": [
    {
      "id": 1,
      "lang": "CSS",
      "unit": 1,
      "title": "1. CSS Nedir? Seçiciler & Temel Renkler",
      "desc": "HTML elemanlarına renk ve arka plan kazandırma.",
      "theory": "HTML sayfanın iskeletiyse CSS (Cascading Style Sheets) görünümüdür. Bir kural <code>seçici { özellik: değer; }</code> kalıbıyla yazılır. Örneğin <code>color</code> metin rengini, <code>background-color</code> ise elemanın arka plan rengini belirler.",
      "theoryCode": "<style>\n  h1 {\n    color: #38bdf8;\n    background-color: #0f172a;\n  }\n</style>\n<h1>Merhaba CSS3</h1>",
      "task": "1. Verilen stil bloğu içinde <code>h1</code> seçicisi açın.<br>2. Metin rengi için <code>color:</code> ve arka plan için <code>background-color</code> kuralını uygulayın.",
      "expectedOutput": "Koyu arka plan üzerinde parlak mavi renkte başlık yazısı görünür.",
      "quiz": {
        "question": "Bir HTML elemanının yazı rengini değiştiren CSS özelliği hangisidir?",
        "options": [
          "text-color",
          "color",
          "font-paint"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Başlığın yazı rengini ve arka plan rengini belirleyin. */\n  \n</style>\n<h1>Merhaba CSS3</h1>",
      "mustInclude": [
        "color:",
        "background-color"
      ],
      "errorMsg": "Stil bloğu içinde hem metin rengi hem de arka plan rengi kurallarını geçerli değerlerle tanımlayın.",
      "isMiniProject": false
    },
    {
      "id": 2,
      "lang": "CSS",
      "unit": 1,
      "title": "2. Modern Renk Formatları: HEX, RGB & RGBA",
      "desc": "Şeffaf renk katmanları ve modern palet kullanımı.",
      "theory": "Web tasarımda renkler <code>#38bdf8</code> (HEX), <code>rgb(56, 189, 248)</code> veya sonuna <code>0.0–1.0</code> arası şeffaflık (alpha) ekleyen <code>rgba(56, 189, 248, 0.2)</code> ile tanımlanır. Yarı saydam arka planlar modern arayüz kartlarının temelidir.",
      "theoryCode": "<style>\n  .kutu {\n    background-color: rgba(56, 189, 248, 0.2);\n    color: #0f172a;\n    padding: 14px;\n  }\n</style>\n<div class='kutu'>Yarı Saydam Renk Alanı</div>",
      "task": "1. <code>.kutu</code> sınıfına arka plan için şeffaflık kanallı bir <code>rgba(...)</code> rengi atayın.<br>2. Sonucu önizleme ekranında gözlemleyin.",
      "expectedOutput": "Yumuşak yarı saydam açık mavi tonda kutu alanı görünür.",
      "quiz": {
        "question": "rgba(56, 189, 248, 0.5) ifadesindeki son değer (0.5) neyi kontrol eder?",
        "options": [
          "Yazı kalınlığını",
          "Rengin saydamlık (opaklık) derecesini",
          "Köşe yuvarlaklığını"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Kutuya saydamlık kanalı içeren bir renk değeri atayın. */\n  \n</style>\n<div class='kutu'>Yarı Saydam Renk Alanı</div>",
      "mustInclude": [
        "rgba("
      ],
      "errorMsg": "Alfa saydamlık kanalı kullanan renk fonksiyonunu geçerli dört parametreyle eklediğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 3,
      "lang": "CSS",
      "unit": 1,
      "title": "3. Sınıf (.class) & Kimlik (#id) Seçicileri",
      "desc": "Sayfadaki belirli elemanları nokta atışı hedefleme.",
      "theory": "Tüm etiketleri aynı yapmak istemediğimizde seçiciler kullanırız: <code>.sinif</code> nokta ile ortak sınıfları (birden çok elemanı), <code>#kimlik</code> ise kare işaretiyle sayfadaki tekil ID'li elemanı hedefler ve önceliği daha yüksektir.",
      "theoryCode": "<style>\n  .etiket { color: #16a34a; font-weight: bold; }\n  #ozel-baslik { color: #2563eb; }\n</style>\n<h2 id='ozel-baslik'>Özel Başlık</h2>\n<p class='etiket'>Sınıf Vurgusu</p>",
      "task": "1. Nokta ile başlayan bir sınıf seçici bloğu tanımlayın.<br>2. Kare işaretiyle başlayan bir kimlik seçici bloğu ekleyin.",
      "expectedOutput": "Başlık mavi, sınıf uygulanmış paragraf ise yeşil ve kalın görünür.",
      "quiz": {
        "question": "CSS'te class='kart' niteliğine sahip elemanları seçmek için seçici adı başına hangi sembol konur?",
        "options": [
          "#",
          ".",
          "@"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Bir sınıf seçici bloğu ve bir kimlik seçici bloğu ile metinleri renklendirin. */\n  \n</style>\n<h2 id='ozel-baslik'>Özel Başlık</h2>\n<p class='etiket'>Sınıf Vurgusu</p>",
      "mustInclude": [
        ".class",
        "#id"
      ],
      "errorMsg": "Hem sınıf seçicisi hem de tekil kimlik seçicisi için kurallar tanımladığınızı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 4,
      "lang": "CSS",
      "unit": 1,
      "title": "4. Tipografi: Boyut, Kalınlık & Satır Yüksekliği",
      "desc": "Okunaklı ve profesyonel metin hiyerarşisi kurma.",
      "theory": "Güçlü bir tasarımın %70'i tipografidir: <code>font-size</code> harf boyutunu, <code>font-weight</code> (ör. <code>700</code> veya <code>bold</code>) kalınlığı, <code>line-height</code> (ör. <code>1.6</code>) ise satırlar arasındaki dikey boşluğu ayarlayarak okumayı rahatlatır.",
      "theoryCode": "<style>\n  p {\n    font-size: 18px;\n    font-weight: 700;\n    line-height: 1.6;\n  }\n</style>\n<p>Okunaklı modern tipografi örneği.<br>İkinci satır mesafesi dengeli.</p>",
      "task": "1. Paragrafa <code>font-size</code> ve <code>font-weight</code> kurallarını verin.<br>2. Satır aralığı için <code>line-height</code> ekleyin.",
      "expectedOutput": "Büyük, kalın ve satırları ferah aralıklı paragraf metni görünür.",
      "quiz": {
        "question": "Çok satırlı bir paragrafta satırlar arası dikey boşluğu hangi özellik açar?",
        "options": [
          "text-align",
          "line-height",
          "font-style"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Paragraf için boyut, kalınlık ve satır aralığı kurallarını tanımlayın. */\n  \n</style>\n<p>Okunaklı modern tipografi örneği.<br>İkinci satır mesafesi dengeli.</p>",
      "mustInclude": [
        "font-size",
        "font-weight",
        "line-height"
      ],
      "errorMsg": "Tipografi için boyut, kalınlık ve satır yüksekliği kurallarının eksiksiz yazıldığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 5,
      "lang": "CSS",
      "unit": 1,
      "title": "5. Göreceli Ölçü Birimleri (rem, vw, vh)",
      "desc": "Farklı ekranlara uyumlu esnek ölçülendirme.",
      "theory": "Sabit <code>px</code> yerine esnek birimler profesyonel tasarımlarda tercih edilir: <code>rem</code> sayfa kök fontuna (genellikle 16px = 1rem) oranla ölçeklenir; <code>vh</code> ve <code>vw</code> ise tarayıcı penceresi yüksekliğinin ve genişliğinin yüzdesini temsil eder.",
      "theoryCode": "<style>\n  h1 { font-size: 2rem; }\n  .ekran-kutu { min-height: 25vh; background: #e0f2fe; padding: 12px; }\n</style>\n<div class='ekran-kutu'><h1>2rem Başlık</h1></div>",
      "task": "1. Başlık boyutunda göreceli <code>rem</code> birimi kullanın (ör. <code>2rem</code>).<br>2. Kapsayıcı yüksekliğini pencereye göre belirleyin.",
      "expectedOutput": "Orantılı büyütülmüş başlık ve pencere yüksekliğine göre açılmış kutu görünür.",
      "quiz": {
        "question": "Kök HTML elemanının yazı boyutuna oranla ölçeklenen modern CSS birimi hangisidir?",
        "options": [
          "px",
          "rem",
          "pt"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Başlıkta göreceli rem birimi kullanarak boyutlandırma yapın. */\n  \n</style>\n<div class='ekran-kutu'><h1>Esnek Başlık</h1></div>",
      "mustInclude": [
        "rem"
      ],
      "errorMsg": "Başlık veya metin boyutlandırmasında göreceli ölçü birimini kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 6,
      "lang": "CSS",
      "unit": 1,
      "title": "6. Metin Hizalama & Dekorasyon",
      "desc": "Metni ortalama, yaslama ve harf aralığı ayarı.",
      "theory": "Başlıkları veya kart içeriklerini yatayda konumlamak için <code>text-align: center | left | right</code> kullanılır. <code>letter-spacing</code> harf arasını açar; <code>text-decoration: none</code> ise linklerin varsayılan alt çizgisini temizler.",
      "theoryCode": "<style>\n  h1 { text-align: center; letter-spacing: 1px; }\n  a { text-decoration: none; color: #2563eb; }\n</style>\n<h1>COD+ VITRIN</h1>\n<a href='#'>Alt Çizgisiz Bağlantı</a>",
      "task": "1. Başlığı yatayda ortalayın.<br>2. Sonucu önizleme alanında görün.",
      "expectedOutput": "Ortalanmış başlık ve altında temiz görünümlü bağlantı görünür.",
      "quiz": {
        "question": "Bir linkin (a etiketi) varsayılan alt çizgisini kaldırmak için hangi kural yazılır?",
        "options": [
          "text-align: none",
          "text-decoration: none",
          "border: none"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Başlığı yatay eksende ortalayın. */\n  \n</style>\n<h1>COD+ VITRIN</h1>",
      "mustInclude": [
        "text-align"
      ],
      "errorMsg": "Metni yatayda hizalayan stil kuralını geçerli bir hizalama değeriyle ekleyin.",
      "isMiniProject": false
    },
    {
      "id": 7,
      "lang": "CSS",
      "unit": 1,
      "title": "7. Renk Geçişleri: Linear & Radial Gradient",
      "desc": "Tekdüze renkler yerine canlı gradyan arka planlar üretme.",
      "theory": "Modern web sitelerindeki buton ve banner efektleri gradyanlarla yapılır: <code>linear-gradient(135deg, #3b82f6, #06b6d4)</code> çizgisel açılı renk geçişi üretir; <code>radial-gradient(circle, ...)</code> ise merkezden dışa dairesel ışık geçişi sağlar.",
      "theoryCode": "<style>\n  .banner {\n    background: linear-gradient(135deg, #2563eb, #06b6d4);\n    color: #ffffff;\n    padding: 20px;\n  }\n  .parlama {\n    margin-top: 8px;\n    background: radial-gradient(circle, rgba(56,189,248,0.4), #0f172a);\n    color: #ffffff;\n    padding: 14px;\n  }\n</style>\n<div class='banner'>Doğrusal Gradyan</div>\n<div class='parlama'>Radyal Işık Geçişi</div>",
      "task": "1. Birinci kutuya açılı <code>linear-gradient(...)</code> arka planı verin.<br>2. İkinci kutuya merkezden yayılan <code>radial-gradient(...)</code> ekleyin.",
      "expectedOutput": "Üstte açılı renk geçişli banner ve altta merkezden ışıldayan dairesel geçişli kutu görünür.",
      "quiz": {
        "question": "Bir elemana açılı ve çok renkli doğrusal arka plan geçişi vermek için hangi CSS fonksiyonu kullanılır?",
        "options": [
          "color-mix()",
          "linear-gradient()",
          "shadow-blend()"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Üst kutuya doğrusal, alt kutuya dairesel renk geçişi uygulayın. */\n  \n</style>\n<div class='banner'>Doğrusal Gradyan</div>\n<div class='parlama'>Radyal Işık Geçişi</div>",
      "mustInclude": [
        "linear-gradient",
        "radial-gradient"
      ],
      "errorMsg": "Hem doğrusal renk geçişi fonksiyonunu hem de merkezden yayılan dairesel renk geçişi fonksiyonunu uygulayın.",
      "isMiniProject": false
    },
    {
      "id": 8,
      "lang": "CSS",
      "unit": 1,
      "title": "8. Metin Efektleri: text-shadow & Gradyan Yazı",
      "desc": "Parlayan başlıklar ve harf içi renk geçişleri.",
      "theory": "Başlıklara neon derinlik katmak için <code>text-shadow: 0 2px 12px rgba(56,189,248,0.6)</code> kullanılır. Yazı harflerinin içine gradyan doldurmak için ise gradyan arka planı <code>-webkit-background-clip: text; background-clip: text; color: transparent;</code> ile metne kırparız.",
      "theoryCode": "<style>\n  .neon-baslik {\n    background: linear-gradient(90deg, #38bdf8, #818cf8);\n    -webkit-background-clip: text;\n    background-clip: text;\n    color: transparent;\n    text-shadow: 0 4px 16px rgba(56,189,248,0.35);\n    font-size: 28px;\n  }\n</style>\n<h1 class='neon-baslik'>COD+ 2026 Efekt</h1>",
      "task": "1. Başlığa ışık gölgesi vermek için <code>text-shadow</code> ekleyin.<br>2. Gradyanın yazı harflerinin içine kırpılmasını sağlayan <code>background-clip: text</code> kuralını uygulayın.",
      "expectedOutput": "Harflerin içi mavi-mor renk geçişli ve hafif parlamalı modern başlık görünür.",
      "quiz": {
        "question": "Arka plana verilen linear-gradient geçişini yalnızca harflerin içine uygulamak için hangi kural kullanılır?",
        "options": [
          "background-clip: text",
          "font-gradient: clip",
          "text-fill: auto"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  /* GÖREV: Başlığa metin gölgesi ve yazıya kırpılmış renk geçişi efekti verin. */\n  \n</style>\n<h1 class='neon-baslik'>COD+ 2026 Efekt</h1>",
      "mustInclude": [
        "text-shadow",
        "background-clip"
      ],
      "errorMsg": "Başlıkta hem metin gölgesi kuralının hem de arka planı yazıya kırpan efekt kuralının bulunduğundan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 9,
      "lang": "CSS",
      "unit": 1,
      "title": "9. Arka Plan & Görsel Oranı (object-fit)",
      "desc": "Kart görsellerini esnetmeden çerçeveye sığdırma.",
      "theory": "Sabit genişlik-yükseklikteki bir kart içine resim konduğunda resim sıkışıp bozulabilir. Görselin en-boy oranını bozmadan kutuyu eksiksiz doldurması için <code>object-fit: cover</code> (tam kaplar) veya tamamının görünmesi için <code>object-fit: contain</code> kullanılır.",
      "theoryCode": "<style>\n  .avatar {\n    width: 120px;\n    height: 120px;\n    object-fit: cover;\n    border: 2px solid #38bdf8;\n  }\n</style>\n<img class='avatar' src='https://via.placeholder.com/240x140' alt='Önizleme'>",
      "task": "1. Görsele sabit genişlik ve yükseklik tanımlayın.<br>2. Bozulmayı önleyen <code>object-fit: cover</code> kuralını ekleyin.",
      "expectedOutput": "Kare çerçeve içinde oranı bozulmadan tam yerleşmiş görsel görünür.",
      "quiz": {
        "question": "Sabit boyutlu çerçevede bir görselin en-boy oranını koruyarak alanı boşluksuz kaplamasını hangi özellik sağlar?",
        "options": [
          "object-fit: cover",
          "background-clip: cover",
          "image-scale: fit"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  /* GÖREV: Görsel çerçeve boyutunu ve oranı bozmayan yerleşim kuralını ekleyin. */\n  \n</style>\n<img class='avatar' src='https://via.placeholder.com/240x140' alt='Önizleme'>",
      "mustInclude": [
        "object-fit"
      ],
      "errorMsg": "Görselin çerçeve içine en-boy oranını koruyarak yerleşmesini sağlayan kuralı geçerli bir değerle ekleyin.",
      "isMiniProject": false
    },
    {
      "id": 10,
      "lang": "CSS",
      "unit": 1,
      "title": "10. MİNİ PROJE: Gradyanlı Hero Kartı",
      "desc": "1. Bölümdeki renk, gradyan ve metin efektlerini birleştir.",
      "theory": "Tebrikler! 1. Bölümü tamamladın. Şimdi renk geçişi, yuvarlak köşeler, metin gölgesi ve kutu gölgesi tekniklerini bir araya getirerek dikkat çekici bir karşılama (Hero) kartı tasarla.",
      "theoryCode": "/* İpucu: Karta doğrusal renk geçişi, yuvarlak köşe, kutu gölgesi ve başlığına da metin gölgesi ekleyin. */",
      "quiz": {
        "question": "Bir elemana dışarıya doğru yumuşak gölge ve parlama derinliği veren CSS kuralı hangisidir?",
        "options": [
          "box-shadow",
          "text-shadow",
          "border-blur"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .hero-kart {\n    padding: 28px;\n    color: #ffffff;\n    /* GÖREV: Arka plana çok renkli doğrusal geçiş, yuvarlak köşe ve derinlik gölgesi ekleyin */\n  }\n  .hero-kart h1 {\n    margin: 0;\n    /* GÖREV: Başlığa hafif metin gölgesi ekleyin */\n  }\n</style>\n<div class='hero-kart'>\n  <h1>COD+ 2026</h1>\n  <p>Geleceğin Web Arayüzünü Tasarla</p>\n</div>",
      "mustInclude": [
        "linear-gradient",
        "border-radius",
        "box-shadow",
        "text-shadow"
      ],
      "errorMsg": "Hero kartınızda doğrusal renk geçişi, köşe yuvarlatma, kutu gölgesi ve başlıkta metin gölgesi kurallarının tümünü kontrol edin.",
      "isMiniProject": true,
      "task": "1. Kart kapsayıcısına çok renkli açılı bir arka plan geçişi verin.<br>2. Kartın köşelerini yumuşatıp altına dış gölge derinliği ekleyin.<br>3. Kart başlığına da parlak/belirgin bir metin gölgesi uygulayın.",
      "expectedOutput": "Canlı renk geçişli, köşeleri yuvarlak, derin gölgeli ve başlığı vurgulu Hero kartı görünür."
    },
    {
      "id": 11,
      "lang": "CSS",
      "unit": 2,
      "title": "11. Kutu Modeli: Padding, Margin & Box-Sizing",
      "desc": "İç boşluk, dış boşluk ve taşmayan kutu genişliği hesabı.",
      "theory": "Her HTML elemanı içerikten kenara doğru dört katmanlı bir kutudur: İçerik → <code>padding</code> (iç boşluk) → <code>border</code> (çerçeve) → <code>margin</code> (dış boşluk). Varsayılan olarak padding genişliği şişirir; profesyonel projelerde kutu boyutunun taşmaması için mutlaka <code>box-sizing: border-box</code> kullanılır.",
      "theoryCode": "<style>\n  .kutu {\n    box-sizing: border-box;\n    width: 240px;\n    padding: 20px;\n    margin: 16px;\n    border: 2px solid #38bdf8;\n  }\n</style>\n<div class='kutu'>Dengeli Kutu Modeli</div>",
      "task": "1. Kutuya <code>box-sizing: border-box</code> tanımlayın.<br>2. İçine <code>padding</code> ve dışına <code>margin</code> değerleri ekleyin.",
      "expectedOutput": "Belirlenen iç ve dış boşluklara sahip tam 240px genişliğinde çerçeveli kutu görünür.",
      "quiz": {
        "question": "Bir elemana verilen padding ve border ölçüsünün toplam genişliği artırmamasını sağlayan CSS kuralı hangisidir?",
        "options": [
          "box-sizing: border-box",
          "overflow: box",
          "width: auto-fit"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  /* GÖREV: Kutu ölçümünü sabitleyip iç ve dış boşlukları ekleyin. */\n  \n</style>\n<div class='kutu'>Dengeli Kutu Modeli</div>",
      "mustInclude": [
        "box-sizing",
        "padding",
        "margin"
      ],
      "errorMsg": "Kutu ölçüm sabitleme kuralı ile iç ve dış boşluk kurallarının tümünü yazdığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 12,
      "lang": "CSS",
      "unit": 2,
      "title": "12. Kenarlıklar & Köşe Yuvarlatma (Border & Radius)",
      "desc": "İnce çerçeve çizgileri, kapsül butonlar ve yuvarlak kartlar.",
      "theory": "Kart ve butonları çerçevelemek için <code>border: 1px solid #cbd5e1</code> kullanılır. <code>border-radius: 14px</code> köşeleri yuvarlar; <code>border-radius: 999px</code> kapsül (pill) rozet, kare kutuda <code>border-radius: 50%</code> ise tam daire oluşturur.",
      "theoryCode": "<style>\n  .panel {\n    border: 2px solid #38bdf8;\n    border-radius: 16px;\n    padding: 16px;\n    background: #f8fafc;\n  }\n</style>\n<div class='panel'>Yuvarlatılmış Panel</div>",
      "task": "1. Panele kalınlık, stil ve renk içeren bir <code>border</code> tanımlayın.<br>2. Köşeleri <code>border-radius</code> ile yuvarlatın.",
      "expectedOutput": "Mavi çerçeveli ve köşeleri yumuşak yuvarlatılmış modern panel görünür.",
      "quiz": {
        "question": "Kare boyutlu (100x100px) bir kutuyu tam yuvarlak daire yapmak için hangi değer verilir?",
        "options": [
          "border-radius: 12px",
          "border-radius: 50%",
          "border-style: circle"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Panele çerçeve çizgisi ve köşe yuvarlatma ekleyin. */\n  \n</style>\n<div class='panel'>Yuvarlatılmış Panel</div>",
      "mustInclude": [
        "border",
        "border-radius"
      ],
      "errorMsg": "Kutuda hem kenarlık çizgisi hem de köşe yuvarlatma kurallarının geçerli değerlerle bulunduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 13,
      "lang": "CSS",
      "unit": 2,
      "title": "13. Display Türleri: block, inline & inline-block",
      "desc": "Elemanların satır kaplama ve boyut alma davranışları.",
      "theory": "<code>block</code> elemanlar (ör. <code>div</code>) tüm satırı kaplar ve alt alta dizilir. <code>inline</code> elemanlar (ör. <code>span</code>) yan yana dizilir ama width/height almaz. İkisinin en iyi yanı olan <code>display: inline-block</code> ise elemanları yan yana tutarken genişlik/yükseklik ve padding uygulanabilmesini sağlar.",
      "theoryCode": "<style>\n  .rozet {\n    display: inline-block;\n    padding: 6px 14px;\n    background: #38bdf8;\n    color: #0f172a;\n    border-radius: 999px;\n  }\n</style>\n<span class='rozet'>HTML5</span>\n<span class='rozet'>CSS3</span>",
      "task": "1. Rozet sınıfına <code>display: inline-block</code> (veya başka bir <code>display</code> değeri) uygulayın.<br>2. Yan yana yerleşimi önizleyin.",
      "expectedOutput": "İki mavi kapsül rozet aynı satırda düzgün iç boşlukla yan yana görünür.",
      "quiz": {
        "question": "Hem yan yana durup hem de genişlik (width) ve üst-alt padding değerlerini kabul eden display değeri hangisidir?",
        "options": [
          "inline",
          "block",
          "inline-block"
        ],
        "correctIndex": 2
      },
      "initialCode": "<style>\n  /* GÖREV: Rozet sınıfının görüntüleme tipini yan yana boyutlanabilir şekilde ayarlayın. */\n  \n</style>\n<span class='rozet'>HTML5</span>\n<span class='rozet'>CSS3</span>",
      "mustInclude": [
        "display:"
      ],
      "errorMsg": "Elemanın görüntüleme davranışını belirleyen stil kuralını geçerli bir değerle eklediğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 14,
      "lang": "CSS",
      "unit": 2,
      "title": "14. Flexbox Giriş: Tek Satır Düzeni & gap",
      "desc": "Alt alta duran kutuları tek satıra dizip aralarına eşit boşluk koyma.",
      "theory": "Modern web düzeninin omurgası <strong>Flexbox</strong>'tır. Kapsayıcıya <code>display: flex</code> yazdığınız anda içindeki çocuklar otomatik olarak tek bir <strong>satır (row)</strong> boyunca yan yana dizilir. Elemanlar arasına margin karmaşası olmadan temiz boşluk vermek için <code>gap: 12px</code> kullanılır.",
      "theoryCode": "<style>\n  .satir {\n    display: flex;\n    gap: 12px;\n  }\n  .kutu { background: #dbeafe; padding: 12px 18px; border-radius: 8px; }\n</style>\n<div class='satir'>\n  <div class='kutu'>1. Kutu</div>\n  <div class='kutu'>2. Kutu</div>\n  <div class='kutu'>3. Kutu</div>\n</div>",
      "task": "1. <code>.satir</code> kapsayıcısına esnek kutu düzenini açan <code>display: flex</code> ekleyin.<br>2. Kutular arası boşluk için <code>gap</code> tanımlayın.",
      "expectedOutput": "Üç kutu aralarında eşit 12px boşlukla aynı satırda yan yana dizilir.",
      "quiz": {
        "question": "Flexbox kapsayıcısında çocuklar arasına otomatik eşit boşluk bırakmak için hangi kural kullanılır?",
        "options": [
          "gap",
          "border-spacing",
          "padding-between"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .kutu { background: #dbeafe; padding: 12px 18px; border-radius: 8px; }\n  /* GÖREV: .satir kapsayıcısını esnek satıra dönüştürüp aralara boşluk ekleyin. */\n  \n</style>\n<div class='satir'>\n  <div class='kutu'>1. Kutu</div>\n  <div class='kutu'>2. Kutu</div>\n  <div class='kutu'>3. Kutu</div>\n</div>",
      "mustInclude": [
        "display: flex",
        "gap"
      ],
      "errorMsg": "Kapsayıcıyı esnek düzene geçiren kuralı ve elemanlar arası boşluk kuralını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 15,
      "lang": "CSS",
      "unit": 2,
      "title": "15. Flexbox Yönü: Satır (row) & Sütun (column)",
      "desc": "flex-direction ile dikey sütun veya yatay satır akışı kurma.",
      "theory": "Flexbox'ın akış yönünü <code>flex-direction</code> kontrol eder: Varsayılan <code>row</code> yatay satır dizer; kart içi yerleşim, yan menü veya mobil görünümde öğeleri alt alta sıralamak için ise <code>flex-direction: column</code> (dikey sütun) kullanılır.",
      "theoryCode": "<style>\n  .sutun-menu {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    width: 180px;\n  }\n  .sutun-menu a { background: #f1f5f9; padding: 8px 12px; text-decoration: none; border-radius: 6px; }\n</style>\n<nav class='sutun-menu'>\n  <a href='#'>Anasayfa</a>\n  <a href='#'>Dersler</a>\n  <a href='#'>Projeler</a>\n</nav>",
      "task": "1. <code>.sutun-menu</code> içine <code>display: flex</code> ekleyin.<br>2. Öğeleri dikey sütun halinde alt alta dizmek için <code>flex-direction: column</code> uygulayın.",
      "expectedOutput": "Menü linkleri aralarında boşlukla dikey bir sütun halinde alt alta dizilir.",
      "quiz": {
        "question": "Flexbox öğelerini yatay satır yerine dikey sütun olarak alt alta dizmek için hangi kural yazılır?",
        "options": [
          "flex-direction: column",
          "flex-flow: vertical",
          "align-direction: down"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .sutun-menu a { background: #f1f5f9; padding: 8px 12px; text-decoration: none; border-radius: 6px; }\n  /* GÖREV: Menüyü esnek dikey sütun akışına geçirin. */\n  \n</style>\n<nav class='sutun-menu'>\n  <a href='#'>Anasayfa</a>\n  <a href='#'>Dersler</a>\n  <a href='#'>Projeler</a>\n</nav>",
      "mustInclude": [
        "display: flex",
        "flex-direction"
      ],
      "errorMsg": "Esnek düzeni başlatıp elemanların satır veya sütun akış yönünü belirleyen kuralı ekleyin.",
      "isMiniProject": false
    },
    {
      "id": 16,
      "lang": "CSS",
      "unit": 2,
      "title": "16. Flexbox Yatay Hizalama (justify-content)",
      "desc": "Menü ve başlıkları satır boyunca dağıtma veya ortalama.",
      "theory": "Ana eksen boyunca elemanların nasıl yerleşeceğini <code>justify-content</code> belirler: <code>space-between</code> ilk öğeyi en sola son öğeyi en sağa yaslar (navbar tasarımı); <code>center</code> ortaya toplar; <code>space-around</code> eşit çevre boşluğu bırakır.",
      "theoryCode": "<style>\n  .navbar {\n    display: flex;\n    justify-content: space-between;\n    background: #0f172a;\n    color: #fff;\n    padding: 12px 18px;\n    border-radius: 10px;\n  }\n</style>\n<div class='navbar'>\n  <strong>COD+ Logo</strong>\n  <span>Profilim</span>\n</div>",
      "task": "1. <code>.navbar</code> kapsayıcısına <code>display: flex</code> ekleyin.<br>2. Logo ile profil öğesini uçlara ayırmak için <code>justify-content</code> kullanın.",
      "expectedOutput": "Sol uçta logo, sağ uçta profil yazısı bulunan üst menü çubuğu görünür.",
      "quiz": {
        "question": "Flexbox satırında iki öğeyi biri en sola diğeri en sağa yaslayan justify-content değeri hangisidir?",
        "options": [
          "center",
          "space-between",
          "flex-start"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  .navbar { background: #0f172a; color: #fff; padding: 12px 18px; border-radius: 10px; }\n  /* GÖREV: .navbar içinde esnek düzen ve ana eksen dağıtım hizalamasını uygulayın. */\n  \n</style>\n<div class='navbar'>\n  <strong>COD+ Logo</strong>\n  <span>Profilim</span>\n</div>",
      "mustInclude": [
        "display: flex",
        "justify-content"
      ],
      "errorMsg": "Esnek düzende ana eksen boyunca dağıtım veya ortalama hizalamasını uyguladığınızı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 17,
      "lang": "CSS",
      "unit": 2,
      "title": "17. Flexbox Dikey Hizalama (align-items)",
      "desc": "Farklı yükseklikteki öğeleri dikey eksende kusursuz ortalama.",
      "theory": "Bir ikon ile metni veya butonları aynı yüksekliğin tam dikey ortasına getirmek için <code>align-items: center</code> kullanılır. İkisini birden (<code>justify-content: center; align-items: center;</code>) yazdığınızda eleman kapsayıcının tam merkezine oturur.",
      "theoryCode": "<style>\n  .merkez-kutu {\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    height: 120px;\n    background: #eff6ff;\n    border: 2px dashed #3b82f6;\n    border-radius: 12px;\n  }\n</style>\n<div class='merkez-kutu'><span>Tam Merkezde!</span></div>",
      "task": "1. Kapsayıcıya <code>display: flex</code> verin.<br>2. Yatay ortalama ve dikey eksende <code>align-items: center</code> kurallarını uygulayın.",
      "expectedOutput": "Metin kutunun hem yatay hem de dikey olarak tam ortasına yerleşir.",
      "quiz": {
        "question": "Flexbox satırında elemanları çapraz (dikey) eksende ortalamak için hangi özellik kullanılır?",
        "options": [
          "justify-items",
          "align-items",
          "vertical-flex"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  .merkez-kutu { height: 120px; background: #eff6ff; border: 2px dashed #3b82f6; border-radius: 12px; }\n  /* GÖREV: Öğeyi kutunun hem dikey hem yatay tam merkezine hizalayın. */\n  \n</style>\n<div class='merkez-kutu'><span>Tam Merkezde!</span></div>",
      "mustInclude": [
        "display: flex",
        "align-items"
      ],
      "errorMsg": "Esnek düzende çapraz (dikey) eksen hizalamasını uyguladığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 18,
      "lang": "CSS",
      "unit": 2,
      "title": "18. Çok Satırlı Esnek Akış (flex-wrap)",
      "desc": "Dar ekranlarda taşan kartları otomatik alt satıra indirme.",
      "theory": "Varsayılan Flexbox tüm öğeleri tek satıra sıkıştırır ve ekrandan taşırabilir. Kapsayıcıya <code>flex-wrap: wrap</code> eklendiğinde, satıra sığmayan kart veya etiketler zarifçe bir sonraki satıra geçer.",
      "theoryCode": "<style>\n  .etiketler {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 8px;\n    max-width: 220px;\n  }\n  .etiketler span { background: #e2e8f0; padding: 6px 10px; border-radius: 6px; }\n</style>\n<div class='etiketler'>\n  <span>HTML5</span><span>CSS3</span><span>Flexbox</span><span>Grid</span>\n</div>",
      "task": "1. Kapsayıcıya <code>display: flex</code> ve aralara <code>gap</code> ekleyin.<br>2. Sığmayan etiketlerin alta inmesi için <code>flex-wrap: wrap</code> tanımlayın.",
      "expectedOutput": "Dar kapsayıcı içinde sığmayan etiketler otomatik alt satıra geçer.",
      "quiz": {
        "question": "Flexbox satırına sığmayan elemanların taşmadan alt satıra inmesini hangi kural sağlar?",
        "options": [
          "flex-wrap: wrap",
          "flex-break: auto",
          "overflow: wrap"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .etiketler span { background: #e2e8f0; padding: 6px 10px; border-radius: 6px; }\n  .etiketler { max-width: 220px; }\n  /* GÖREV: Sığmayan etiketlerin alt satıra akması için esnek sarmalama ve aralık ekleyin. */\n  \n</style>\n<div class='etiketler'>\n  <span>HTML5</span><span>CSS3</span><span>Flexbox</span><span>Grid</span>\n</div>",
      "mustInclude": [
        "display: flex",
        "flex-wrap",
        "gap"
      ],
      "errorMsg": "Esnek düzende elemanların alt satıra akışını ve aralık boşluğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 19,
      "lang": "CSS",
      "unit": 2,
      "title": "19. Esnek Büyüme (flex: 1) & Sayfa Ortalama",
      "desc": "Eşit bölünmüş satır sütunları ve konteyner ortalama.",
      "theory": "Bir satırdaki panellerin (ör. sol kenar çubuğu + sağ içerik veya eşit genişlikli 2 sütun) kalan alanı orantılı doldurması için alt elemanlara <code>flex: 1</code> verilir. Sayfa konteynerini ortalamak için de <code>max-width</code> + <code>margin: 0 auto</code> kalıbı kullanılır.",
      "theoryCode": "<style>\n  .konteyner { max-width: 520px; margin: 0 auto; }\n  .paneller { display: flex; gap: 12px; }\n  .panel { flex: 1; background: #f1f5f9; padding: 14px; border-radius: 8px; }\n</style>\n<div class='konteyner'>\n  <div class='paneller'>\n    <div class='panel'>Sol Sütun</div>\n    <div class='panel'>Sağ Sütun</div>\n  </div>\n</div>",
      "task": "1. Ana konteynere maksimum genişlik ve yatay ortalama verin.<br>2. Esnek satır içindeki panellere kalan alanı eşit paylaşmaları için <code>flex: 1</code> tanımlayın.",
      "expectedOutput": "Ortalanmış kapsayıcı içinde iki panel satır genişliğini %50–%50 eşit paylaşır.",
      "quiz": {
        "question": "Bir Flex satırındaki tüm çocuk elemanların kalan boşluğu eşit paylaşması için çocuklara ne verilir?",
        "options": [
          "flex: 1",
          "width: split",
          "justify-content: equal"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .panel { background: #f1f5f9; padding: 14px; border-radius: 8px; }\n  /* GÖREV: Konteyneri yatayda ortalayın ve esnek satırdaki panellere eşit genişleme oranı verin. */\n  \n</style>\n<div class='konteyner'>\n  <div class='paneller'>\n    <div class='panel'>Sol Sütun</div>\n    <div class='panel'>Sağ Sütun</div>\n  </div>\n</div>",
      "mustInclude": [
        "margin",
        "display: flex",
        "flex:"
      ],
      "errorMsg": "Konteyner ortalama boşluğu, esnek satır düzeni ve alt öğelerin eşit büyüme oranı kurallarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 20,
      "lang": "CSS",
      "unit": 2,
      "title": "20. MİNİ PROJE: Modern Flexbox Navbar & Satır Düzeni",
      "desc": "2. Bölümdeki satır, hizalama ve boşluk tekniklerini birleştir.",
      "theory": "Harika gidiyorsun! Flexbox ve Kutu Modelini tamamladın. Şimdi bir web sitesinin üst gezinme çubuğunu (logo solda, menü linkleri sağda, dikey ortalanmış ve aralıklı) eksiksiz şekilde stilize et.",
      "theoryCode": "/* İpucu: Üst çubuk ve link grubunda esnek düzen, yatay dağıtım, dikey ortalama ve eleman aralığı kurallarını uygulayın. */",
      "quiz": {
        "question": "Bir navbar içinde sol taraftaki logoyu ve sağ taraftaki menüyü dikey olarak aynı hizaya getirmek için hangi özellik çifti kullanılır?",
        "options": [
          "display: flex ve align-items: center",
          "display: block ve padding: auto",
          "margin: flex ve text-align: middle"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .ust-bar {\n    background: #0f172a;\n    color: #fff;\n    padding: 12px 20px;\n    border-radius: 12px;\n    /* GÖREV: Esnek satır, yatay uçlara yaslama ve dikey ortalama kurallarını ekleyin */\n  }\n  .linkler {\n    /* GÖREV: Linkleri yan yana dizip aralarına eşit mesafe bırakın */\n  }\n  .linkler a { color: #38bdf8; text-decoration: none; }\n</style>\n<header class='ust-bar'>\n  <strong>COD+</strong>\n  <nav class='linkler'>\n    <a href='#'>Dersler</a>\n    <a href='#'>IDE</a>\n    <a href='#'>Projeler</a>\n  </nav>\n</header>",
      "mustInclude": [
        "display: flex",
        "justify-content",
        "align-items",
        "gap"
      ],
      "errorMsg": "Üst çubuk düzeninde esnek satır yerleşimi, yatay uç hizalama, dikey ortalama ve elemanlar arası boşluk kurallarını kontrol edin.",
      "isMiniProject": true,
      "task": "1. Üst çubuk kapsayıcısında öğeleri yan yana dizip uçlara ayırarak dikeyde tam ortalayın.<br>2. Menü linkleri kapsayıcısını da esnek satıra geçirip linkler arasına eşit boşluk verin.",
      "expectedOutput": "Sol köşede marka adı, sağ köşede ise dikey ortalanmış ve aralıklı gezinme linkleri bulunan modern navbar."
    },
    {
      "id": 21,
      "lang": "CSS",
      "unit": 3,
      "title": "21. CSS Grid Giriş: Sütun Şablonu",
      "desc": "İki boyutlu sütun yapısı ve fr birimiyle eşit kolonlar.",
      "theory": "Flexbox tek eksen (satır veya sütun) için idealken, <strong>CSS Grid</strong> aynı anda satır ve sütunları yöneten iki boyutlu ızgara sistemidir. <code>display: grid</code> ile ızgara açılır; <code>grid-template-columns: 1fr 1fr 1fr</code> (veya <code>repeat(3, 1fr)</code>) sayfayı eşit sütunlara böler.",
      "theoryCode": "<style>\n  .izgara {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 12px;\n  }\n  .hucre { background: #e0f2fe; padding: 14px; border-radius: 8px; text-align: center; }\n</style>\n<div class='izgara'>\n  <div class='hucre'>Sütun 1</div>\n  <div class='hucre'>Sütun 2</div>\n  <div class='hucre'>Sütun 3</div>\n</div>",
      "task": "1. Kapsayıcıda <code>display: grid</code> ızgara düzenini etkinleştirin.<br>2. <code>grid-template-columns</code> ile üç eşit sütun tanımlayın.",
      "expectedOutput": "Üç kart tek satırda %33 genişlikle eşit ızgara sütunlarına yerleşir.",
      "quiz": {
        "question": "CSS Grid içinde sütunların sayısını ve oranlarını (ör. 1fr 2fr) hangi özellik belirler?",
        "options": [
          "grid-template-columns",
          "flex-columns",
          "column-layout"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .hucre { background: #e0f2fe; padding: 14px; border-radius: 8px; text-align: center; }\n  /* GÖREV: .izgara kapsayıcısını 3 sütunlu bir Grid yapısına dönüştürün. */\n  \n</style>\n<div class='izgara'>\n  <div class='hucre'>Sütun 1</div>\n  <div class='hucre'>Sütun 2</div>\n  <div class='hucre'>Sütun 3</div>\n</div>",
      "mustInclude": [
        "display: grid",
        "grid-template-columns"
      ],
      "errorMsg": "İki boyutlu ızgara düzenini açan kural ile sütun şablonu tanımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 22,
      "lang": "CSS",
      "unit": 3,
      "title": "22. CSS Grid: Satır Yüksekliği & Hücre Aralığı",
      "desc": "grid-template-rows ve gap ile düzenli satır-sütun matrisi.",
      "theory": "Sütunları böldüğümüz gibi satırların yüksekliğini de <code>grid-template-rows: 70px 70px</code> ile sabitleyebilir, <code>gap</code> (veya ayrı ayrı <code>row-gap</code> / <code>column-gap</code>) ile hem satırlar hem sütunlar arasına tutarlı mesafe bırakabilirsiniz.",
      "theoryCode": "<style>\n  .matris {\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n    grid-template-rows: 60px 60px;\n    gap: 10px;\n  }\n  .matris div { background: #dbeafe; display: flex; align-items: center; justify-content: center; border-radius: 6px; }\n</style>\n<div class='matris'>\n  <div>A1</div><div>B1</div><div>A2</div><div>B2</div>\n</div>",
      "task": "1. İki sütunlu ızgarada <code>grid-template-rows</code> ile satır yüksekliklerini tanımlayın.<br>2. Satır ve sütunlar arasına <code>gap</code> boşluğu ekleyin.",
      "expectedOutput": "Her biri 60px yüksekliğinde düzenli 2x2 hücre matrisi görünür.",
      "quiz": {
        "question": "CSS Grid içinde yatay satırların yükseklik şablonunu hangi özellik belirler?",
        "options": [
          "grid-template-rows",
          "row-height",
          "align-rows"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .matris div { background: #dbeafe; padding: 10px; border-radius: 6px; }\n  /* GÖREV: 2 sütunlu ve sabit satır yükseklikli, aralıklı bir ızgara oluşturun. */\n  \n</style>\n<div class='matris'>\n  <div>A1</div><div>B1</div><div>A2</div><div>B2</div>\n</div>",
      "mustInclude": [
        "display: grid",
        "grid-template-rows",
        "gap"
      ],
      "errorMsg": "Izgarada satır yükseklik şablonunu ve hücreler arası boşluk kuralını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 23,
      "lang": "CSS",
      "unit": 3,
      "title": "23. Akıllı Responsive Grid (auto-fit & minmax)",
      "desc": "Media query yazmadan ekrana göre sütun sayısını uyarlama.",
      "theory": "Tek bir satır CSS ile hem masaüstünde 3–4 sütun hem mobilde 1 sütun görünüm kurabilirsiniz: <code>grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))</code>. Her kart en az 180px olur; alan genişledikçe otomatik yan yana, daraldıkça alt alta geçer.",
      "theoryCode": "<style>\n  .galeri {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));\n    gap: 12px;\n  }\n  .kart { background: #f1f5f9; padding: 14px; border-radius: 10px; }\n</style>\n<div class='galeri'>\n  <div class='kart'>Kart 1</div>\n  <div class='kart'>Kart 2</div>\n  <div class='kart'>Kart 3</div>\n</div>",
      "task": "1. <code>display: grid</code> içine <code>repeat(auto-fit, minmax(...))</code> kalıbıyla akıllı sütun şablonu yazın.<br>2. Kartlar arasına <code>gap</code> verin.",
      "expectedOutput": "Pencere genişliğine göre kendiliğinden sütun sayısını ayarlayan esnek kart galerisi görünür.",
      "quiz": {
        "question": "CSS Grid'de bir sütunun küçülebileceği en az genişliği ve büyüyebileceği üst sınırı hangi fonksiyon belirler?",
        "options": [
          "clamp()",
          "minmax()",
          "range()"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  .kart { background: #f1f5f9; padding: 14px; border-radius: 10px; }\n  /* GÖREV: Akıllı minimum-maksimum genişlik fonksiyonuyla duyarlı sütun düzeni kurun. */\n  \n</style>\n<div class='galeri'>\n  <div class='kart'>Kart 1</div>\n  <div class='kart'>Kart 2</div>\n  <div class='kart'>Kart 3</div>\n</div>",
      "mustInclude": [
        "display: grid",
        "grid-template-columns",
        "minmax"
      ],
      "errorMsg": "Izgara sütun şablonunda minimum ve maksimum aralığı belirleyen akıllı fonksiyonu kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 24,
      "lang": "CSS",
      "unit": 3,
      "title": "24. Grid Hücre Birleştirme (grid-column & span)",
      "desc": "Bir kartı veya başlığı birden fazla sütuna yayma.",
      "theory": "Tablolardaki colspan mantığının modern CSS Grid karşılığı <code>grid-column: span 2</code> (veya dikeyde <code>grid-row: span 2</code>) kuralıdır. Bu sayede dashboard panellerinde öne çıkan büyük özet kartları kolayca kurabilirsiniz.",
      "theoryCode": "<style>\n  .pano { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n  .genis { grid-column: span 2; background: #0f172a; color: #fff; padding: 12px; border-radius: 8px; }\n  .kucuk { background: #e2e8f0; padding: 12px; border-radius: 8px; }\n</style>\n<div class='pano'>\n  <div class='genis'>2 Sütun Kaplayan Özet</div>\n  <div class='kucuk'>Sol</div>\n  <div class='kucuk'>Sağ</div>\n</div>",
      "task": "1. İki sütunlu bir Grid pano oluşturun.<br>2. <code>.genis</code> kutusuna iki sütunu birden kaplaması için <code>grid-column: span 2</code> uygulayın.",
      "expectedOutput": "Üstteki koyu kutu iki sütuna tam yayılır, altta iki küçük kutu yan yana durur.",
      "quiz": {
        "question": "Bir Grid öğesinin yatayda 2 sütun genişliğinde alan kaplamasını sağlayan CSS kuralı hangisidir?",
        "options": [
          "grid-column: span 2",
          "colspan: 2",
          "grid-width: 2fr"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .pano { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n  .kucuk { background: #e2e8f0; padding: 12px; border-radius: 8px; }\n  /* GÖREV: .genis sınıfının iki sütunu birden kaplamasını sağlayın. */\n  \n</style>\n<div class='pano'>\n  <div class='genis'>2 Sütun Kaplayan Özet</div>\n  <div class='kucuk'>Sol</div>\n  <div class='kucuk'>Sağ</div>\n</div>",
      "mustInclude": [
        "display: grid",
        "grid-column"
      ],
      "errorMsg": "Öğenin ızgarada birden fazla sütunu kaplamasını sağlayan kuralı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 25,
      "lang": "CSS",
      "unit": 3,
      "title": "25. Konumlandırma: relative & absolute",
      "desc": "Kart köşelerine bildirim rozeti ve kaplama yerleştirme.",
      "theory": "Bir kartın sağ üst köşesine 'YENİ' rozeti sabitlemek için iki adım uygulanır: Dış kapsayıcıya <code>position: relative</code> verilerek koordinat sınırı belirlenir; içindeki rozete <code>position: absolute; top: 8px; right: 8px;</code> verilerek o kapsayıcının köşesine oturtulur.",
      "theoryCode": "<style>\n  .kart {\n    position: relative;\n    background: #1e293b;\n    color: #fff;\n    padding: 22px;\n    border-radius: 12px;\n    width: 200px;\n  }\n  .rozet {\n    position: absolute;\n    top: 8px;\n    right: 8px;\n    background: #f43f5e;\n    font-size: 11px;\n    padding: 3px 8px;\n    border-radius: 999px;\n  }\n</style>\n<div class='kart'>\n  <span class='rozet'>YENİ</span>\n  <p>Pro Paket</p>\n</div>",
      "task": "1. Dış <code>.kart</code> elemanına <code>position: relative</code> referans sınırı verin.<br>2. İçteki <code>.rozet</code> elemanını <code>position: absolute</code> ile sağ üst köşeye yerleştirin.",
      "expectedOutput": "Koyu kartın sağ üst köşesinde kırmızı kapsül 'YENİ' rozeti konumlanır.",
      "quiz": {
        "question": "position: absolute verilen bir çocuk elemanın sayfa yerine doğrudan kendi ana kartına göre konumlanması için ana karta ne verilmelidir?",
        "options": [
          "position: relative",
          "position: static",
          "float: top"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .kart { background: #1e293b; color: #fff; padding: 22px; border-radius: 12px; width: 200px; }\n  .rozet { background: #f43f5e; font-size: 11px; padding: 3px 8px; border-radius: 999px; }\n  /* GÖREV: Kartı referans alanı yapıp rozeti sağ üst köşeye mutlak konumlandırın. */\n  \n</style>\n<div class='kart'>\n  <span class='rozet'>YENİ</span>\n  <p>Pro Paket</p>\n</div>",
      "mustInclude": [
        "position:",
        "position: absolute"
      ],
      "errorMsg": "Kapsayıcıyı referans konuma getirip rozete mutlak konumlandırma kuralını uyguladığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 26,
      "lang": "CSS",
      "unit": 3,
      "title": "26. Sabit / Yapışkan Konum & Katman (z-index)",
      "desc": "fixed/sticky menüler ve üst üste binen katman sırası.",
      "theory": "<code>position: fixed</code> elemanı pencereye kilitlerken, <code>position: sticky; top: 0;</code> eleman ekranın tepesine değdiği anda yapışık kalır. Birden çok konumlu eleman çakıştığında hangisinin en üstte duracağını büyük sayı daha önde olacak şekilde <code>z-index</code> belirler.",
      "theoryCode": "<style>\n  .yapiskan-bar {\n    position: sticky;\n    top: 0;\n    z-index: 100;\n    background: #0f172a;\n    color: #38bdf8;\n    padding: 10px 14px;\n  }\n</style>\n<div class='yapiskan-bar'>Sabit Üst Başlık</div>\n<p>Aşağı kaydırılsa da üstte kalır.</p>",
      "task": "1. Üst bara <code>position: sticky</code> ve tepe mesafesi verin.<br>2. Katman önceliği için <code>z-index</code> tanımlayın.",
      "expectedOutput": "Sayfanın en üstünde diğer öğelerin üstünde duran yapışkan başlık çubuğu görünür.",
      "quiz": {
        "question": "Konumlu iki kutu üst üste geldiğinde birini diğerinin önüne çıkarmak için hangi özellik kullanılır?",
        "options": [
          "layer-order",
          "z-index",
          "top-priority"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  .yapiskan-bar { background: #0f172a; color: #38bdf8; padding: 10px 14px; }\n  /* GÖREV: Çubuğu yapışkan konuma getirip yüksek katman sırası tanımlayın. */\n  \n</style>\n<div class='yapiskan-bar'>Sabit Üst Başlık</div>\n<p>Aşağı kaydırılsa da üstte kalır.</p>",
      "mustInclude": [
        "position: sticky",
        "z-index"
      ],
      "errorMsg": "Yapışkan konumlandırma kuralını ve katman önceliği değerini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 27,
      "lang": "CSS",
      "unit": 3,
      "title": "27. Taşma Yönetimi: overflow & scroll",
      "desc": "Sabit kutudan taşan içerikleri kırpma veya kaydırılabilir yapma.",
      "theory": "İçerik kapsayıcı kutudan büyük olduğunda tasarımı bozabilir. <code>overflow: hidden</code> kutu sınırının dışına taşan parçaları temizce keser (yuvarlak köşeli kart içindeki resimlerde çok kullanılır); <code>overflow: auto</code> ise yalnızca gerektiğinde kaydırma çubuğu çıkarır.",
      "theoryCode": "<style>\n  .cerceve {\n    height: 75px;\n    overflow: hidden;\n    border: 2px solid #94a3b8;\n    padding: 10px;\n  }\n</style>\n<div class='cerceve'>Bu kutunun yüksekliği kısıtlıdır; sınırı aşan uzun içerik dışarı taşmadan kırpılır. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</div>",
      "task": "1. Kısıtlı yükseklikteki çerçeveye <code>overflow: hidden</code> uygulayın.<br>2. Taşmanın kesildiğini gözlemleyin.",
      "expectedOutput": "Kutu dışına metin taşmadan temiz şekilde sınırlanmış çerçeve görünür.",
      "quiz": {
        "question": "Bir kartın dışına taşan köşeleri veya uzun metni görünmeyecek şekilde kırpan CSS kuralı hangisidir?",
        "options": [
          "overflow: hidden",
          "display: clip",
          "border: cut"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .cerceve { height: 75px; border: 2px solid #94a3b8; padding: 10px; }\n  /* GÖREV: Sınırı aşan içeriğin kutu dışına taşmasını engelleyin. */\n  \n</style>\n<div class='cerceve'>Bu kutunun yüksekliği kısıtlıdır; sınırı aşan uzun içerik dışarı taşmadan kırpılır. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</div>",
      "mustInclude": [
        "overflow: hidden"
      ],
      "errorMsg": "Taşan içeriği kırpan taşma yönetimi kuralını uyguladığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 28,
      "lang": "CSS",
      "unit": 3,
      "title": "28. Etkileşim Seçicileri (:hover & :focus)",
      "desc": "Üzerine gelinen butonları ve odaklanan form kutularını vurgulama.",
      "theory": "Kullanıcı geri bildirimi için sözde sınıflar kullanılır: <code>:hover</code> imleç butonun üzerindeyken stil değiştirir; <code>:focus</code> ise kullanıcı bir form kutusuna tıklayıp yazı yazmaya başladığında kenarlık rengini öne çıkararak erişilebilirlik sağlar.",
      "theoryCode": "<style>\n  button:hover { background: #2563eb; color: #fff; }\n  input:focus { outline: none; border: 2px solid #38bdf8; }\n</style>\n<button>Üzerime Gel</button>\n<input type='text' placeholder='Odaklanmak için tıkla'>",
      "task": "1. Buton için <code>:hover</code> etkileşim kuralı yazın.<br>2. Form giriş alanı için <code>:focus</code> odaklanma kuralı ekleyin.",
      "expectedOutput": "Buton üzerine gelince maviye döner, metin kutusuna tıklanınca mavi odak çerçevesi yanar.",
      "quiz": {
        "question": "Kullanıcı bir <input> kutusuna tıklayıp yazı yazmaya hazırlandığında devreye giren CSS sözde sınıfı hangisidir?",
        "options": [
          ":hover",
          ":focus",
          ":visited"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Buton üzerine gelme ve giriş kutusuna odaklanma durumlarını stillendirin. */\n  \n</style>\n<button>Üzerime Gel</button>\n<input type='text' placeholder='Odaklanmak için tıkla'>",
      "mustInclude": [
        ":hover",
        ":focus"
      ],
      "errorMsg": "Hem fare üzerine gelme hem de odaklanma sözde sınıfı kurallarının bulunduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 29,
      "lang": "CSS",
      "unit": 3,
      "title": "29. Sözde Elemanlar & Sıralı Seçim (::before, :nth-child)",
      "desc": "HTML yazmadan dekoratif içerik ekleme ve zebra satır boyama.",
      "theory": "<code>::before</code> veya <code>::after</code> + <code>content: '★ '</code> ile HTML'e dokunmadan başına/sonuna dekoratif ikon eklenebilir. Tablo veya listelerde çift/tek satırları ayırmak için ise <code>li:nth-child(even)</code> seçicisi kullanılır.",
      "theoryCode": "<style>\n  li::before { content: '⚡ '; color: #0284c7; }\n  li:nth-child(even) { background: #f1f5f9; }\n</style>\n<ul>\n  <li>Birinci Madde</li>\n  <li>İkinci Madde</li>\n  <li>Üçüncü Madde</li>\n</ul>",
      "task": "1. Liste öğelerinin önüne içerik ekleyen <code>::before</code> (ve <code>content:</code>) kuralı tanımlayın.<br>2. Sıraya göre satır renklendirmek için <code>:nth-child(...)</code> kullanın.",
      "expectedOutput": "Her maddenin başında yıldırım ikonu, çift sıralı maddede ise açık gri zemin görünür.",
      "quiz": {
        "question": "Bir HTML elemanının önüne yalnızca CSS kullanarak dekoratif ikon veya etiket metni eklemek için hangi ikili kullanılır?",
        "options": [
          "::before ve content",
          ":hover ve text",
          ":nth-child ve insert"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  /* GÖREV: Liste öğelerinin başına dekoratif işaret ekleyin ve sıra numarasına göre arka plan boyayın. */\n  \n</style>\n<ul>\n  <li>Birinci Madde</li>\n  <li>İkinci Madde</li>\n  <li>Üçüncü Madde</li>\n</ul>",
      "mustInclude": [
        "::before",
        ":nth-child"
      ],
      "errorMsg": "Sözde eleman ön eki ve içerik tanımı ile sıra bazlı sözde sınıf seçicisini kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 30,
      "lang": "CSS",
      "unit": 3,
      "title": "30. MİNİ PROJE: Responsive Grid Pano & Rozetli Kart",
      "desc": "3. Bölümdeki Grid sütunları, boşluk ve konumlandırma becerilerini birleştir.",
      "theory": "Harika gidiyorsun! CSS Grid, konumlandırma ve ileri seçicileri tamamladın. Şimdi çok sütunlu bir gösterge paneli ızgarası kur ve kartın birinin köşesine mutlak konumlu bir etiket rozeti yerleştir.",
      "theoryCode": "/* İpucu: Kapsayıcıda 2B ızgara ve sütun şablonu + boşluk kurup kart köşesine konumlu bir rozet yerleştirin. */",
      "quiz": {
        "question": "Responsive çok sütunlu bir kart ızgarasında kartlar arasına boşluk vermek için Flexbox ile ortak kullanılan özellik hangisidir?",
        "options": [
          "gap",
          "column-margin",
          "space-grid"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .pano-kart {\n    position: relative;\n    background: #1e293b;\n    color: #fff;\n    padding: 18px;\n    border-radius: 12px;\n  }\n  .etiket {\n    background: #38bdf8;\n    color: #0f172a;\n    padding: 2px 8px;\n    border-radius: 999px;\n    font-size: 11px;\n    /* GÖREV: Etiketi kartın sağ üst köşesine mutlak konumlandırın */\n  }\n  .pano-grid {\n    /* GÖREV: İki boyutlu ızgara düzeni, sütun şablonu ve aralık ekleyin */\n  }\n</style>\n<div class='pano-grid'>\n  <div class='pano-kart'><span class='etiket'>PRO</span><h3>Hızlı Başlangıç</h3></div>\n  <div class='pano-kart'><h3>Analitik</h3></div>\n</div>",
      "mustInclude": [
        "display: grid",
        "grid-template-columns",
        "gap",
        "position: absolute"
      ],
      "errorMsg": "Gösterge panelinizde iki boyutlu ızgara düzenini, sütun şablonunu, aralık boşluğunu ve mutlak konumlandırmayı eksiksiz uygulayın.",
      "isMiniProject": true,
      "task": "1. Pano kapsayıcısını iki boyutlu ızgara düzenine geçirip en az iki sütun ve hücre aralığı tanımlayın.<br>2. Kart içindeki rozeti kartın sağ üst köşesine mutlak olarak yerleştirin.",
      "expectedOutput": "Yan yana iki sütunlu koyu kartlar ve sağ üst köşesinde mavi rozet bulunan dashboard görünür."
    },
    {
      "id": 31,
      "lang": "CSS",
      "unit": 4,
      "title": "31. Çok Katmanlı Gölgeler & Neon Parlama",
      "desc": "Derinlik hissiyatı ve karanlık tema neon glow efektleri.",
      "theory": "<code>box-shadow: X Y Bulanıklık Yayılma Renk</code> sırasıyla yazılır. Birden fazla gölgeyi virgülle birleştirip hem koyu derinlik hem de COD+ arayüzündeki gibi neon parlama (<code>0 0 20px rgba(56, 189, 248, 0.45)</code>) elde edebilirsiniz.",
      "theoryCode": "<style>\n  .neon-kart {\n    background: #0f172a;\n    color: #f8fafc;\n    padding: 20px;\n    border-radius: 14px;\n    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45), 0 0 18px rgba(56, 189, 248, 0.4);\n  }\n</style>\n<div class='neon-kart'>Neon Parlamalı Kart</div>",
      "task": "1. Koyu karta yumuşak derinlik veya neon parlama veren <code>box-shadow</code> tanımlayın.<br>2. Önizlemede ışık etkisini gözlemleyin.",
      "expectedOutput": "Etrafında yumuşak mavi neon ışık halesi olan koyu kart görünür.",
      "quiz": {
        "question": "box-shadow: 0 10px 25px rgba(0,0,0,0.4) kuralında 25px değeri neyi belirler?",
        "options": [
          "Gölgenin bulanıklık (blur) yumuşaklığını",
          "Kutunun kenar kalınlığını",
          "Yatay kaydırma miktarını"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .neon-kart { background: #0f172a; color: #f8fafc; padding: 20px; border-radius: 14px; }\n  /* GÖREV: Karta derinlik veya neon parlama gölgesi ekleyin. */\n  \n</style>\n<div class='neon-kart'>Neon Parlamalı Kart</div>",
      "mustInclude": [
        "box-shadow"
      ],
      "errorMsg": "Karta derinlik veya parlama veren gölge kuralını geçerli değerlerle tanımlayın.",
      "isMiniProject": false
    },
    {
      "id": 32,
      "lang": "CSS",
      "unit": 4,
      "title": "32. Buzlu Cam Efekti (Glassmorphism)",
      "desc": "rgba saydamlık ve backdrop-filter ile modern cam yüzey.",
      "theory": "Modern panellerdeki buzlu cam görünümü iki kuralın birleşimiyle oluşur: Yarı saydam arka plan (<code>background: rgba(255, 255, 255, 0.14)</code>) ve arkasındaki renkleri bulanıklaştıran <code>backdrop-filter: blur(12px)</code>.",
      "theoryCode": "<style>\n  .zemin { background: linear-gradient(135deg, #2563eb, #ec4899); padding: 24px; border-radius: 14px; }\n  .cam-kart {\n    background: rgba(255, 255, 255, 0.18);\n    backdrop-filter: blur(12px);\n    border: 1px solid rgba(255, 255, 255, 0.35);\n    color: #ffffff;\n    padding: 18px;\n    border-radius: 12px;\n  }\n</style>\n<div class='zemin'><div class='cam-kart'>Glassmorphism Cam Kart</div></div>",
      "task": "1. Cam kartın arka planına <code>rgba(...)</code> ile yarı saydamlık verin.<br>2. Arkayı bulanıklaştıran <code>backdrop-filter: blur(...)</code> ekleyin.",
      "expectedOutput": "Canlı gradyan arka planı yumuşakça bulanıklaştıran buzlu cam kart görünür.",
      "quiz": {
        "question": "Yarı saydam bir kartın arkasındaki arka planı buzlu cam gibi bulanıklaştırmak için hangi özellik kullanılır?",
        "options": [
          "backdrop-filter: blur()",
          "glass-opacity",
          "filter-bg: soft"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .zemin { background: linear-gradient(135deg, #2563eb, #ec4899); padding: 24px; border-radius: 14px; }\n  .cam-kart { border: 1px solid rgba(255,255,255,0.35); color: #fff; padding: 18px; border-radius: 12px; }\n  /* GÖREV: Cam karta saydam zemin rengi ve arka plan bulanıklaştırma efekti uygulayın. */\n  \n</style>\n<div class='zemin'><div class='cam-kart'>Glassmorphism Cam Kart</div></div>",
      "mustInclude": [
        "rgba(",
        "backdrop-filter"
      ],
      "errorMsg": "Yarı saydam renk fonksiyonu ile arka plan bulanıklaştırma efektinin ikisini de kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 33,
      "lang": "CSS",
      "unit": 4,
      "title": "33. Görsel Filtre Efektleri (filter)",
      "desc": "blur, brightness, grayscale ve contrast ile anlık efekt.",
      "theory": "<code>backdrop-filter</code> elemanın arkasını etkilerken, doğrudan <code>filter:</code> özelliği elemanın kendisini etkiler: <code>grayscale(100%)</code> siyah-beyaza çevirir, <code>brightness(1.2)</code> parlatır, <code>blur(2px)</code> bulanıklaştırır.",
      "theoryCode": "<style>\n  .efektli {\n    filter: grayscale(100%) contrast(1.1);\n    border-radius: 10px;\n  }\n  .efektli:hover { filter: grayscale(0%); }\n</style>\n<img class='efektli' src='https://via.placeholder.com/160x90' alt='Filtre'>",
      "task": "1. Görsele <code>filter:</code> kuralıyla bir efekt (ör. <code>grayscale</code> veya <code>brightness</code>) uygulayın.<br>2. Sonucu önizleyin.",
      "expectedOutput": "Siyah-beyaz filtre uygulanmış görsel (üzerine gelince renklenir) görünür.",
      "quiz": {
        "question": "Bir görseli doğrudan CSS kullanarak siyah-beyaza çevirmek için hangi filter fonksiyonu kullanılır?",
        "options": [
          "grayscale()",
          "opacity()",
          "desaturate-box()"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  /* GÖREV: Görsel sınıfına doğrudan görsel filtre efekti ekleyin. */\n  \n</style>\n<img class='efektli' src='https://via.placeholder.com/160x90' alt='Filtre'>",
      "mustInclude": [
        "filter:"
      ],
      "errorMsg": "Elemana doğrudan görsel efekt uygulayan filtre kuralını geçerli bir fonksiyonla ekleyin.",
      "isMiniProject": false
    },
    {
      "id": 34,
      "lang": "CSS",
      "unit": 4,
      "title": "34. Akıcı Geçişler (transition) & İmleç",
      "desc": "Sert renk değişimlerini sinematik animasyona çevirme.",
      "theory": "Bir butonun rengi <code>:hover</code> anında küt diye değişirse amatör durur. Ana elemana <code>transition: all 0.3s ease</code> (ve tıklanabilir his için <code>cursor: pointer</code>) eklendiğinde tüm değişimler akıcı ve yumuşak gerçekleşir.",
      "theoryCode": "<style>\n  .btn {\n    background: #0ea5e9;\n    color: #fff;\n    border: none;\n    padding: 10px 20px;\n    border-radius: 8px;\n    cursor: pointer;\n    transition: background-color 0.3s ease, transform 0.2s ease;\n  }\n  .btn:hover { background-color: #0284c7; }\n</style>\n<button class='btn'>Yumuşak Geçiş</button>",
      "task": "1. Butonun ana kuralına <code>transition</code> ekleyin.<br>2. <code>:hover</code> durumundaki renk değişiminin akıcılığını test edin.",
      "expectedOutput": "Üzerine gelindiğinde rengi 0.3 saniyede akıcı biçimde koyulaşan buton görünür.",
      "quiz": {
        "question": "Bir CSS stil değişiminin anlık yerine 0.3 saniyede yumuşakça gerçekleşmesi için hangi özellik kullanılır?",
        "options": [
          "transition",
          "transform",
          "position"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .btn { background: #0ea5e9; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }\n  /* GÖREV: Butona akıcı geçiş süresi ve üzerine gelme durumu stili ekleyin. */\n  \n</style>\n<button class='btn'>Yumuşak Geçiş</button>",
      "mustInclude": [
        "transition",
        ":hover"
      ],
      "errorMsg": "Hem geçiş süresini tanımlayan kuralı hem de fare üzerine gelme durum stilini eklediğinizden emin olun.",
      "isMiniProject": false
    },
    {
      "id": 35,
      "lang": "CSS",
      "unit": 4,
      "title": "35. 2B Dönüşüm Efektleri (transform)",
      "desc": "translateY, scale ve rotate ile canlı kart yükselmesi.",
      "theory": "Modern kartların üzerine gelince hafifçe yukarı kalkması veya büyümesi <code>transform</code> ile yapılır: <code>translateY(-6px)</code> yukarı kaldırır, <code>scale(1.04)</code> %4 büyütür, <code>rotate(4deg)</code> ise döndürür. İşlem akıcılığı için mutlaka <code>transition</code> ile birlikte kullanılır.",
      "theoryCode": "<style>\n  .kart {\n    background: #1e293b;\n    color: #fff;\n    padding: 18px;\n    border-radius: 12px;\n    width: 180px;\n    transition: transform 0.25s ease;\n  }\n  .kart:hover {\n    transform: translateY(-6px) scale(1.03);\n  }\n</style>\n<div class='kart'>Üzerime Gel!</div>",
      "task": "1. Karta <code>transition</code> tanımlayın.<br>2. Üzerine gelindiğinde <code>transform:</code> (ör. <code>translateY</code> veya <code>scale</code>) ile hareket efekti ekleyin.",
      "expectedOutput": "Üzerine gelindiğinde yukarı doğru kayıp hafif büyüyen etkileşimli kart görünür.",
      "quiz": {
        "question": "Bir kartı diğer öğelerin düzenini bozmadan dikeyde 6 piksel yukarı kaydırmak için en performanslı kural hangisidir?",
        "options": [
          "transform: translateY(-6px)",
          "margin-top: -6px",
          "padding-top: 6px"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .kart { background: #1e293b; color: #fff; padding: 18px; border-radius: 12px; width: 180px; }\n  /* GÖREV: Karta akıcı geçiş ve üzerine gelme anında boyut/konum dönüşümü uygulayın. */\n  \n</style>\n<div class='kart'>Üzerime Gel!</div>",
      "mustInclude": [
        "transition",
        "transform:"
      ],
      "errorMsg": "Hem akıcı geçiş kuralını hem de elemanı kaydıran/ölçekleyen dönüşüm kuralını ekleyin.",
      "isMiniProject": false
    },
    {
      "id": 36,
      "lang": "CSS",
      "unit": 4,
      "title": "36. Keyframe Animasyonları (@keyframes & animation)",
      "desc": "Sürekli nabız gibi parlayan canlı UI bileşenleri üretme.",
      "theory": "Fare etkileşimi olmadan kendi kendine oynayan animasyonlar için iki parça yazılır: <code>@keyframes isim { 0% { ... } 50% { ... } 100% { ... } }</code> ile adımlar tanımlanır, ardından elemana <code>animation: isim 2s infinite</code> kuralı bağlanır.",
      "theoryCode": "<style>\n  @keyframes nabiz {\n    0%, 100% { opacity: 1; transform: scale(1); }\n    50% { opacity: 0.55; transform: scale(1.1); }\n  }\n  .canli-nokta {\n    display: inline-block;\n    background: #22c55e;\n    color: #fff;\n    padding: 8px 14px;\n    border-radius: 999px;\n    animation: nabiz 2s infinite;\n  }\n</style>\n<span class='canli-nokta'>● Canlı Bağlantı</span>",
      "task": "1. <code>@keyframes</code> ile en az iki kademeli bir animasyon senaryosu yazın.<br>2. Rozete <code>animation:</code> kuralıyla bu animasyonu bağlayın.",
      "expectedOutput": "Sürekli nefes alıp veren animasyonlu yeşil durum rozeti görünür.",
      "quiz": {
        "question": "Sürekli tekrar eden bir CSS animasyonunda zaman karelerini tanımlayan blok hangisidir?",
        "options": [
          "@keyframes",
          "@media",
          "@animate"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .canli-nokta { display: inline-block; background: #22c55e; color: #fff; padding: 8px 14px; border-radius: 999px; }\n  /* GÖREV: Çok adımlı bir animasyon tanımı yapıp bunu rozete bağlayın. */\n  \n</style>\n<span class='canli-nokta'>● Canlı Bağlantı</span>",
      "mustInclude": [
        "@keyframes",
        "animation:"
      ],
      "errorMsg": "Adım adım animasyon blok tanımını ve elemana animasyon bağlayan kuralı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 37,
      "lang": "CSS",
      "unit": 4,
      "title": "37. CSS Değişkenleri & Tema Sistemi (:root, var())",
      "desc": "Tüm sitenin renk paletini tek merkezden yönetme.",
      "theory": "Büyük uygulamalarda aynı HEX kodunu 50 yere kopyalamak yerine sayfa kökünde değişken tanımlarız: <code>:root { --ana-renk: #38bdf8; }</code>. Ardından her yerde <code>color: var(--ana-renk)</code> diyerek okuruz; tek bir satırı değiştirerek bütün sitenin temasını değiştirebilirsiniz.",
      "theoryCode": "<style>\n  :root {\n    --ana-renk: #0284c7;\n    --kart-zemin: #e0f2fe;\n  }\n  .tema-kutu {\n    background: var(--kart-zemin);\n    color: var(--ana-renk);\n    padding: 16px;\n    border-radius: 10px;\n  }\n</style>\n<div class='tema-kutu'><strong>Değişken Tabanlı Tema</strong></div>",
      "task": "1. <code>:root</code> içinde <code>--</code> ile başlayan en az bir özel renk değişkeni tanımlayın.<br>2. Kutu stilinde değeri <code>var(--...)</code> ile uygulayın.",
      "expectedOutput": "Kök değişkenlerinden okunan uyumlu zemin ve yazı rengine sahip kutu görünür.",
      "quiz": {
        "question": ":root içinde tanımlanan --vurgu adlı CSS değişkeni bir kuralda nasıl çağrılır?",
        "options": [
          "$vurgu",
          "var(--vurgu)",
          "get(--vurgu)"
        ],
        "correctIndex": 1
      },
      "initialCode": "<style>\n  /* GÖREV: Kök seçici içinde özel renk değişkeni tanımlayıp kutuda okuyarak kullanın. */\n  \n</style>\n<div class='tema-kutu'><strong>Değişken Tabanlı Tema</strong></div>",
      "mustInclude": [
        "--",
        "var("
      ],
      "errorMsg": "Özel CSS değişkeni tanımlama ve değer okuma fonksiyonunun ikisinin de kullanıldığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 38,
      "lang": "CSS",
      "unit": 4,
      "title": "38. Medya Sorguları & Mobil Uyum (@media)",
      "desc": "Ekran daraldığında yazı boyutunu ve düzeni otomatik değiştirme.",
      "theory": "Responsive tasarımda telefon, tablet ve masaüstü kırılımlarını <code>@media (max-width: 768px) { ... }</code> bloklarıyla yönetiriz. Parantez içindeki genişlik koşulu sağlandığında yalnızca o ekrana özel kurallar devreye girer.",
      "theoryCode": "<style>\n  .duyarli { font-size: 24px; background: #e2e8f0; padding: 14px; }\n  @media (max-width: 600px) {\n    .duyarli { font-size: 16px; background: #dbeafe; }\n  }\n</style>\n<div class='duyarli'>Ekran Genişliğine Duyarlı Kutu</div>",
      "task": "1. <code>@media</code> sorgusuyla maksimum genişlik koşulu açın.<br>2. Küçük ekran koşulu içinde kutunun boyut veya renk kuralını güncelleyin.",
      "expectedOutput": "Dar ekran genişliğinde medya sorgusundaki renk ve font kuralları uygulanır.",
      "quiz": {
        "question": "Ekran genişliği 768 piksel veya daha küçük olduğunda stil uygulamak için doğru medya sorgusu hangisidir?",
        "options": [
          "@media (max-width: 768px)",
          "@media (min-screen: 768px)",
          "@responsive <= 768px"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .duyarli { font-size: 24px; background: #e2e8f0; padding: 14px; }\n  /* GÖREV: Küçük ekranlar için duyarlı medya sorgusu bloğu yazın. */\n  \n</style>\n<div class='duyarli'>Ekran Genişliğine Duyarlı Kutu</div>",
      "mustInclude": [
        "@media"
      ],
      "errorMsg": "Ekran genişliğine göre stilleri uyarlayan medya sorgusu bloğunu doğru sözdizimiyle yazın.",
      "isMiniProject": false
    },
    {
      "id": 39,
      "lang": "CSS",
      "unit": 4,
      "title": "39. Modern UI Kart Anatomisi (COD+ Tasarım Deseni)",
      "desc": "Değişken, cam yüzeyi, neon gölge ve hover yükselişi tek kartta.",
      "theory": "Gerçek COD+ kartları tek bir teknikle değil, uyumlu katmanlarla üretilir: Kök renk değişkeni (<code>:root</code>) + yarı saydam cam yüzeyi (<code>backdrop-filter</code>) + derin gölge (<code>box-shadow</code>) + hover'da akıcı tepki (<code>transition</code>).",
      "theoryCode": "<style>\n  :root { --neon: #38bdf8; }\n  .zemin { background: #080c16; padding: 24px; border-radius: 14px; }\n  .cod-kart {\n    background: rgba(15, 23, 42, 0.72);\n    backdrop-filter: blur(12px);\n    border: 1px solid rgba(56, 189, 248, 0.35);\n    color: var(--neon);\n    padding: 20px;\n    border-radius: 16px;\n    box-shadow: 0 12px 30px rgba(0,0,0,0.5);\n    transition: transform 0.25s ease;\n  }\n  .cod-kart:hover { transform: translateY(-4px); }\n</style>\n<div class='zemin'><div class='cod-kart'>COD+ Modern UI Kartı</div></div>",
      "task": "1. Kök değişken tanımlayıp kartta <code>var(...)</code> ile kullanın.<br>2. Karta buzlu cam efekti, kutu gölgesi ve akıcı geçiş ekleyin.",
      "expectedOutput": "Koyu uzay zemini üzerinde parlayan, cam dokulu ve üzerine gelince yükselen COD+ kartı görünür.",
      "quiz": {
        "question": "Bir UI kartında hem koyu arka plan derinliği hem de cam hissiyatı veren modern kombinasyon hangisidir?",
        "options": [
          "rgba zemin + backdrop-filter + box-shadow",
          "float + border: 0 + marquee",
          "inline + text-align"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  .zemin { background: #080c16; padding: 24px; border-radius: 14px; }\n  .cod-kart { padding: 20px; border-radius: 16px; border: 1px solid rgba(56,189,248,0.35); }\n  /* GÖREV: Kök değişken, cam bulanıklığı, kutu gölgesi ve akıcı geçiş kurallarını birleştirin. */\n  \n</style>\n<div class='zemin'><div class='cod-kart'>COD+ Modern UI Kartı</div></div>",
      "mustInclude": [
        "--",
        "var(",
        "backdrop-filter",
        "box-shadow",
        "transition"
      ],
      "errorMsg": "Modern kart anatomisi için özel değişken, cam bulanıklığı, gölge ve geçiş kurallarının tümünü kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 40,
      "lang": "CSS",
      "unit": 4,
      "title": "40. BİTİRME PROJESİ: Kusursuz Modern Web Arayüzü",
      "desc": "Tüm tasarım, renk, düzen, efekt ve responsive becerilerini birleştir.",
      "theory": "Tebrikler! Sıfırdan ileri seviye CSS3 tasarım yolculuğunu tamamladın. Bitirme projende tema değişkeni, esnek/ızgara satır düzeni, yuvarlatılmış gölgeli kartlar ve ekran uyumunu tek bir vitrinde birleştir.",
      "theoryCode": "/* İpucu: Kök tema değişkeniyle renk tanımlayıp esnek düzen, yuvarlak köşeler, derin gölge ve ekran boyutuna duyarlı sorguyu uygulayın. */",
      "quiz": {
        "question": "Bir web arayüzünde renk paletini tek yerden kontrol ederken aynı zamanda mobil uyumluluk sağlamak için hangi iki özellik bir arada kullanılır?",
        "options": [
          ":root değişkenleri ve @media sorguları",
          "inline-block ve z-index",
          "text-shadow ve overflow"
        ],
        "correctIndex": 0
      },
      "initialCode": "<style>\n  /* GÖREV: Kök tema değişkeni tanımlayın; vitrin kapsayıcısına esnek düzen, kartlara yuvarlak köşe ve gölge ekleyin; küçük ekran uyumu yazın. */\n  .vitrin { background: #0f172a; padding: 24px; color: #f8fafc; }\n  .vitrin-kart { background: rgba(30, 41, 59, 0.85); padding: 18px; }\n</style>\n<section class='vitrin'>\n  <div class='vitrin-kart'><h3>Frontend</h3><p>Modern Arayüz</p></div>\n  <div class='vitrin-kart'><h3>Backend</h3><p>Güçlü API</p></div>\n</section>",
      "mustInclude": [
        "--",
        "var(",
        "display: flex",
        "border-radius",
        "box-shadow",
        "@media"
      ],
      "errorMsg": "Bitirme projenizde tema değişkeni kullanımı, esnek düzen, köşe yuvarlatma, kutu gölgesi ve duyarlı medya sorgusunun eksiksiz olduğunu kontrol edin.",
      "isMiniProject": true,
      "task": "1. Kök alanda bir renk değişkeni tanımlayıp kartlarda veya başlıklarda kullanın.<br>2. Vitrin kapsayıcısını esnek düzene geçirip kartlara yuvarlak köşe ve gölge derinliği ekleyin.<br>3. Küçük ekranlar için duyarlı bir medya sorgusu yazın.",
      "expectedOutput": "Tema değişkenli, esnek hizalı, köşeleri yuvarlatılmış, gölgeli ve mobil uyumlu modern vitrin arayüzü."
    }
  ],
  "javascript": [
    {
      "id": 1,
      "lang": "JavaScript",
      "unit": 1,
      "title": "1. JavaScript Giriş & Konsol Çıktısı",
      "desc": "Web sayfalarına mantık ve etkileşim ekleyen dili tanı.",
      "theory": "Web sitelerine canlılık veren dil <strong>JavaScript</strong>'tir. HTML sayfaya iskelet, CSS tasarım verirken; butona tıklayınca menü açan, fiyat hesaplayan veya sunucudan veri çeken beyin JavaScript'tir.<br><br>Programlamaya ilk adımımız arka plandaki gizli geliştirici terminaline mesaj yazdırmaktır. Bunun için <code>console.log('Mesajınız');</code> komutu kullanılır. Parantez içine yazacağın metin tek (<code>'...'</code>) veya çift (<code>\"...\"</code>) tırnak içine alınır.<br><br><strong>Dikkat:</strong> JavaScript büyük/küçük harf duyarlıdır; <code>Console.log</code> büyük harfle yazılırsa <code>ReferenceError</code> alırsın.",
      "theoryCode": "console.log('Merhaba COD+ 2026!');",
      "task": "1. Konsol yazdırma komutunu kullanarak ekrana kendi karşılama mesajınızı yazdırın.<br>2. <strong>Çalıştır</strong> ile çıktıyı terminalde görün.",
      "expectedOutput": "Merhaba COD+ 2026!",
      "quiz": {
        "question": "Aşağıdaki JavaScript ifadelerinden hangisi konsola hatasız çıktı yazar?",
        "options": [
          "console.println('Merhaba');",
          "console.write('Merhaba');",
          "console.log('Merhaba');",
          "print('Merhaba');"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Geliştirici konsoluna bir karşılama metni yazdırın.\n",
      "mustInclude": [
        "console.log"
      ],
      "errorMsg": "Konsola çıktı basan yazdırma komutunu parantez içinde bir değerle kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 2,
      "lang": "JavaScript",
      "unit": 1,
      "title": "2. Değişkenler: const & let",
      "desc": "Hafızada sabit ve değişebilir veri saklama.",
      "theory": "Program içinde kullanıcı puanı veya site adı gibi bilgileri geçici olarak hafızada tutmak için etiketli kutular yani <strong>değişkenler</strong> açarız. Modern JavaScript'te bunun iki güvenli yolu vardır.<br><br>Değeri sonradan asla değişmeyecek bilgiler için <code>const</code> (ör. <code>const dil = 'JavaScript';</code>) kullanılır. Zamanla güncellenecek sayaç ve skorlar içinse <code>let</code> (ör. <code>let xp = 100;</code>) seçilir; <code>xp += 50;</code> yazarak mevcut değerin üstüne 50 ekleyebilirsin.<br><br><strong>Dikkat:</strong> Eski kodlarda görülen <code>var</code> artık kullanılmaz; varsayılan olarak her zaman <code>const</code> ile başla, gerçekten değişecekse <code>let</code> yap.",
      "theoryCode": "const dil = 'JavaScript';\nlet xp = 100;\nxp += 50;\nconsole.log(dil, xp);",
      "task": "1. Değiştirilemeyen bir sabit (<code>const</code>) ve güncellenebilen bir değişken (<code>let</code>) tanımlayın.<br>2. Değerleri konsola yazdırın.",
      "expectedOutput": "JavaScript 150",
      "quiz": {
        "question": "const limit = 100; limit += 20; kodu çalıştırılmak istendiğinde ne olur?",
        "options": [
          "TypeError fırlatır; const tekrar atanamaz",
          "limit değişkeninin yeni değeri 120 olur",
          "Değişken otomatik olarak let türüne geçer",
          "Konsola sessizce NaN sonucu yazdırılır"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Hem sabit hem de güncellenebilir bir değişken tanımlayıp konsola yazdırın.\n",
      "mustInclude": [
        "const",
        "let",
        "console.log"
      ],
      "errorMsg": "Kodunuzda hem sabit hem de değişebilir değişken tanımlayıp çıktıyı yazdırdığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 3,
      "lang": "JavaScript",
      "unit": 1,
      "title": "3. Şablon Metinler (Template Literals)",
      "desc": "Değişkenleri metin içine tertipli yerleştirme.",
      "theory": "Metinlerle değişkenleri birleştirirken eskiden <code>'Hoş geldin ' + ad + ', Seviyen: ' + seviye</code> gibi boşluk hatalarına açık artı zincirleri yazılırdı.<br><br>Modern ES6 ile gelen <strong>Şablon Metinler (Template Literals)</strong> için klavyeden ters tırnak (backtick: <code>`...`</code>) açılır. Bu tırnağın içinde <code>${degisken}</code> yazdığın her yere JS otomatik olarak değişkenin değerini yerleştirir ve alt satıra da rahatça geçebilirsin.<br><br><strong>Dikkat:</strong> Normal tek/çift tırnak içinde <code>${...}</code> çalışmaz, düz yazı gibi görünür; mutlaka ters tırnak <code>`</code> kullanmalısın!",
      "theoryCode": "const kullanici = 'Ada';\nconst seviye = 5;\nconsole.log(`Hoş geldin ${kullanici}, Seviyen: ${seviye}`);",
      "task": "1. Ters tırnak (``) içinde <code>${...}</code> yer tutucusunu kullanarak bir mesaj hazırlayın.<br>2. Mesajı konsola yazdırın.",
      "expectedOutput": "Hoş geldin Ada, Seviyen: 5",
      "quiz": {
        "question": "const a = 'JS'; console.log(\"Dil: ${a}\"); kodu konsola ne yazdırır?",
        "options": [
          "Dil: JS",
          "SyntaxError verir",
          "Dil: undefined",
          "Dil: ${a}"
        ],
        "correctIndex": 3
      },
      "initialCode": "const kullanici = 'Ada';\nconst seviye = 5;\n// GÖREV: Değişkenleri metin şablonu içine yerleştirip konsola yazdırın.\n",
      "mustInclude": [
        "template",
        "console.log"
      ],
      "errorMsg": "Metin içinde değişken yerleştiren ters tırnaklı şablon sözdizimini ve çıktı komutunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 4,
      "lang": "JavaScript",
      "unit": 1,
      "title": "4. Veri Tipleri & typeof Operatörü",
      "desc": "String, Number, Boolean değerlerini ayırt etme.",
      "theory": "JavaScript'te değişken açarken başına <code>int</code> veya <code>string</code> yazmayız; kutunun türü içine koyduğun değere göre otomatik belirlenir. Tırnaklı yazılar <code>string</code>, tam/ondalıklı tüm sayılar <code>number</code>, doğru/yanlış mantığı <code>boolean</code> (<code>true</code>/<code>false</code>) türündedir.<br><br>Bir değişkenin o an hangi türde olduğunu kontrol etmek için başına <code>typeof</code> operatörü konur: <code>typeof puan</code> sonucu <code>\"number\"</code> döner.<br><br><strong>Dikkat:</strong> <code>'95'</code> ile <code>95</code> aynı değildir; biri metin biri sayıdır! E-posta formu vb. yerlerden gelen verileri <code>typeof</code> ile denetlemek gizli hataları önler.",
      "theoryCode": "const puan = 95;\nconst aktif = true;\nconsole.log(typeof puan, typeof aktif);",
      "task": "1. Farklı türlerde değişkenler tanımlayın.<br>2. <code>typeof</code> kullanarak türlerini konsola yazdırın.",
      "expectedOutput": "number boolean",
      "quiz": {
        "question": "console.log(typeof '42', typeof false); satırı konsola ne yazdırır?",
        "options": [
          "number boolean",
          "string boolean",
          "text bool",
          "string object"
        ],
        "correctIndex": 1
      },
      "initialCode": "const puan = 95;\nconst aktif = true;\n// GÖREV: Değişkenlerin veri türlerini sorgulayıp konsola yazdırın.\n",
      "mustInclude": [
        "typeof",
        "console.log"
      ],
      "errorMsg": "Veri türünü kontrol eden operatörü ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 5,
      "lang": "JavaScript",
      "unit": 1,
      "title": "5. Aritmetik & Mod (%) Operatörü",
      "desc": "Dört işlem, üs alma ve bölmeden kalanı bulma.",
      "theory": "JavaScript toplama (<code>+</code>), çıkarma (<code>-</code>), çarpma (<code>*</code>) ve bölme (<code>/</code>) işlemlerini standart matematikle yapar. Burada en faydalı operatörlerden biri de bölümden kalanı bulan <strong>Mod (%)</strong> operatörüdür.<br><br>Örneğin <code>17 % 5</code> işlemi \"17'yi 5'e bölersek elimizde ne artar?\" sorusunu sorar ve sonuç <code>2</code> çıkar. Gerçek projelerde bir sayının tek/çift olduğunu (<code>sayi % 2 === 0</code>) veya her 3 kartta bir satır başı yapılacağını bu operatörle anlarız.<br><br><strong>Dikkat:</strong> Sayı ile metni toplarsan (<code>'5' + 2</code>) JS sayıyı metne çevirip <code>'52'</code> yapar; matematikten önce veri tipinden emin ol!",
      "theoryCode": "const kalan = 17 % 5;\nconsole.log('Kalan:', kalan);",
      "task": "1. İki sayının bölümünden kalanı <code>%</code> ile hesaplayın.<br>2. Sonucu konsola yazdırın.",
      "expectedOutput": "Kalan: 2",
      "quiz": {
        "question": "console.log('5' + 2, '5' - 2); ifadesi konsola sırasıyla ne yazdırır?",
        "options": [
          "7 3",
          "52 52",
          "52 3",
          "NaN 3"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: 17 sayısının 5'e bölümünden kalanı hesaplayıp konsola yazdırın.\n",
      "mustInclude": [
        "%",
        "console.log"
      ],
      "errorMsg": "Bölmeden kalanı hesaplayan operatörü ve çıktı komutunu kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 6,
      "lang": "JavaScript",
      "unit": 1,
      "title": "6. Sıkı Eşitlik (===) & Mantıksal Operatörler",
      "desc": "Güvenli karşılaştırma ve && / || / ! mantığı.",
      "theory": "JavaScript'te eşitlik sorarken iki farklı operatör vardır: gevşek <code>==</code> ve katı <code>===</code>. Gevşek <code>==</code> farklı tipleri gizlice birbirine benzetir (<code>5 == '5'</code> için <code>true</code> der), bu da tehlikeli hatalara yol açar. Profesyonel JS'te daima hem değeri hem tipi karşılaştıran <strong>Sıkı Eşitlik (<code>===</code>)</strong> ve <code>!==</code> kullanılır.<br><br>Birden fazla şartı birleştirmek için <code>&&</code> (<strong>VE</strong> — ikisi de doğru olmalı), <code>||</code> (<strong>VEYA</strong> — biri yeterli) ve <code>!</code> (<strong>DEĞİL</strong>) kullanılır.<br><br><strong>Dikkat:</strong> Tek eşittir <code>=</code> atama yapar, üç eşittir <code>===</code> soru sorar; <code>if</code> içinde tek eşittir kullanmamaya özen göster.",
      "theoryCode": "const yas = 20;\nconst ehliyet = true;\nconsole.log(yas >= 18 && ehliyet === true);",
      "task": "1. Sıkı eşitlik <code>===</code> ve mantıksal VE (<code>&&</code>) ile bir kontrol yazın.<br>2. Mantıksal sonucu konsola yazdırın.",
      "expectedOutput": "true",
      "quiz": {
        "question": "console.log(10 === '10', 10 !== 5); satırının çıktısı nedir?",
        "options": [
          "false true",
          "true true",
          "false false",
          "true false"
        ],
        "correctIndex": 0
      },
      "initialCode": "const yas = 20;\nconst ehliyet = true;\n// GÖREV: Sıkı eşitlik ve mantıksal VE operatörünü bir arada kullanıp sonucu yazdırın.\n",
      "mustInclude": [
        "===",
        "&&",
        "console.log"
      ],
      "errorMsg": "Tip kontrollü eşitlik ile mantıksal VE birleştiricisinin ikisini de kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 7,
      "lang": "JavaScript",
      "unit": 1,
      "title": "7. Koşul Yapıları: if / else if / else",
      "desc": "Şartlara göre karar veren program akışı kurma.",
      "theory": "Kullanıcı giriş yaptıysa paneli aç, puan 50 üzerindeyse geçti yaz gibi kararlar programlamanın temelidir. Bunun için <code>if (kosul) { ... }</code> bloğu açılır.<br><br>İlk şart tutmazsa ek bir şart sınamak için <code>else if (ikinciKosul)</code> eklenir; yukarıdaki şartların hiçbiri tutmazsa çalışacak varsayılan yedek dal ise <code>else { ... }</code> ile kurulur.<br><br><strong>Dikkat:</strong> Merdiven yapısında yukarıdan aşağı doğru <strong>ilk</strong> tutan dal çalışır ve diğer dallara hiç uğranmaz; bu yüzden en yüksek veya en dar sınırı (ör. 85 ve üzeri) daima en üste koymalısın.",
      "theoryCode": "const puan = 82;\nif (puan >= 85) {\n  console.log('Pekiyi');\n} else if (puan >= 50) {\n  console.log('Geçti');\n} else {\n  console.log('Kaldı');\n}",
      "task": "1. Puan değişkenine göre <code>if</code> ve <code>else</code> dalları kurun.<br>2. Duruma göre sonucu konsola yazdırın.",
      "expectedOutput": "Geçti",
      "quiz": {
        "question": "const p = 90; if (p >= 50) { console.log('B'); } else if (p >= 85) { console.log('A'); } ne yazdırır?",
        "options": [
          "A",
          "B",
          "B ve A",
          "Hiçbir şey yazdırmaz"
        ],
        "correctIndex": 1
      },
      "initialCode": "const puan = 82;\n// GÖREV: Puan değerine göre Geçti veya Kaldı yazdıran koşul bloğu kurun.\n",
      "mustInclude": [
        "if",
        "else",
        "console.log"
      ],
      "errorMsg": "Hem koşul kontrolü hem de alternatif dal yapısının konsol çıktısıyla birlikte kurulduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 8,
      "lang": "JavaScript",
      "unit": 1,
      "title": "8. Ternary (? :) & switch / case Dallanması",
      "desc": "Kısa tek satır karar ve çoklu değer eşleştirme.",
      "theory": "Basit bir evet/hayır seçimini 5 satır <code>if/else</code> yazmadan tek satıra indirmek için <strong>Ternary (? :)</strong> operatörü kullanılır: <code>const durum = bakiye > 0 ? 'Aktif' : 'Yetersiz';</code>. Soru işaretinden önceki şart doğruysa iki noktadan önceki, yanlışsa sonraki değer seçilir.<br><br>Tek bir değişkenin (örneğin kullanıcı rolünün) alabileceği 4-5 sabit durumu temizce yönetmek için ise <code>switch (rol)</code> açılır ve her <code>case</code> sonuna bir alt dala taşmayı önleyen <code>break;</code> konur.<br><br><strong>Dikkat:</strong> <code>break;</code> unutulursa eşleşen daldan sonraki <code>case</code> blokları da kontrolsüz çalışır.",
      "theoryCode": "const bakiye = 150;\nconst durum = bakiye > 0 ? 'Aktif' : 'Yetersiz';\nconst rol = 'ogrenci';\nswitch (rol) {\n  case 'ogrenci': console.log(durum, 'Öğrenci Hesabı'); break;\n  default: console.log(durum);\n}",
      "task": "1. Tek satırda karar üreten üçlü operatörü (<code>? :</code>) kullanın.<br>2. Çoklu seçenek eşleştiren <code>switch</code> bloğu ekleyip sonucu yazdırın.",
      "expectedOutput": "Aktif Öğrenci Hesabı",
      "quiz": {
        "question": "const x = 0; const r = x > 0 ? 'Pozitif' : 'Sıfır'; console.log(r); ne yazdırır?",
        "options": [
          "Pozitif",
          "false",
          "SyntaxError verir",
          "Sıfır"
        ],
        "correctIndex": 3
      },
      "initialCode": "const bakiye = 150;\nconst rol = 'ogrenci';\n// GÖREV: Üçlü karar operatörü ile çoklu seçim bloğunu kullanıp konsola yazdırın.\n",
      "mustInclude": [
        "?",
        "switch",
        "console.log"
      ],
      "errorMsg": "Kodunuzda hem üçlü karar operatörünün hem de çoklu seçim dallanma bloğunun bulunduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 9,
      "lang": "JavaScript",
      "unit": 1,
      "title": "9. Fonksiyonlar (function, return & =>)",
      "desc": "Tekrar kullanılabilir kod blokları ve modern ok sözdizimi.",
      "theory": "Aynı hesaplamayı sayfanın farklı yerlerinde tekrar tekrar yazmak yerine onu adlandırılmış küçük bir iş makinesine çeviririz; buna <strong>Fonksiyon</strong> denir. Klasik tanımlama <code>function topla(a, b) { return a + b; }</code> biçimindedir; içindeki <code>return</code>, hesaplanan sonucu çağrıldığı yere geri fırlatır.<br><br>Modern JavaScript'te aynı işi daha kısa yazan <strong>Ok Fonksiyonları (Arrow Functions)</strong> çok yaygındır: <code>const carp = (a, b) => a * b;</code>.<br><br><strong>Dikkat:</strong> Bir fonksiyonun içinde <code>return</code> kullanmazsan veya sadece <code>console.log</code> basarsan, o fonksiyon dışarıya <code>undefined</code> döndürür.",
      "theoryCode": "function topla(a, b) {\n  return a + b;\n}\nconst carp = (a, b) => a * b;\nconsole.log(topla(3, 4), carp(3, 4));",
      "task": "1. <code>return</code> ile değer döndüren klasik bir fonksiyon yazın.<br>2. Bir ok fonksiyonu (<code>=></code>) tanımlayıp ikisinin sonucunu da konsola yazdırın.",
      "expectedOutput": "7 12",
      "quiz": {
        "question": "function f(x) { const y = x * 2; } console.log(f(5)); kodu ne yazdırır?",
        "options": [
          "10",
          "0",
          "undefined",
          "ReferenceError verir"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Değer döndüren bir klasik fonksiyon ve bir modern ok fonksiyonu yazıp sonuçlarını konsola basın.\n",
      "mustInclude": [
        "function",
        "return",
        "=>",
        "console.log"
      ],
      "errorMsg": "Hem klasik fonksiyon tanımı + değer döndürme hem de ok fonksiyonu yapısının bulunduğundan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 10,
      "lang": "JavaScript",
      "unit": 1,
      "title": "10. MİNİ PROJE: Akıllı Not, Harf & Burs Değerlendirici",
      "desc": "Çoklu koşul, devam kontrolü ve formatlı sonuç üreten fonksiyon.",
      "theory": "Tebrikler! 1. Bölümü tamamladın ve değişkenlerden ok fonksiyonlarına kadar JavaScript çekirdeğini öğrendin.<br><br>Şimdi gerçek bir burs değerlendirme modülü kodlayalım: Öğrencinin puanını ve devam durumunu alan bir fonksiyon kur. Devam şartı sağlanıyor ve puan 85 veya üstündeyse puanı <code>AA (Burslu)</code> etiketiyle, 50 veya üstündeyse <code>BB (Geçti)</code> etiketiyle, değilse <code>FF (Kaldı)</code> etiketiyle geri döndür; ardından 85/true ve 40/true sonuçlarını alt alta konsola yazdır.<br><br><strong>Dikkat:</strong> Çıktı satırlarındaki sayı, ok ve parantez formatı beklenen çıktıyla birebir tutmalıdır.",
      "theoryCode": "// İpucu: Puan ve devam parametresi alan bir değerlendirme adı tanımlayıp karar dallarıyla 85+ ve devam için Burslu, 50+ için Geçti, altı için Kaldı metnini geri yollayın.",
      "quiz": {
        "question": "const hesapla = (p, devam) => (p >= 85 && devam) ? 'Burslu' : 'Normal'; console.log(hesapla(90, false)); ne yazdırır?",
        "options": [
          "Normal",
          "Burslu",
          "false",
          "undefined"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: degerlendir(puan, devam) yazın; 85+ & devam -> '85 -> AA (Burslu)', 50+ -> '... -> BB (Geçti)', altı -> '... -> FF (Kaldı)' döndürüp (85, true) ve (40, true) yazdırın.\n",
      "mustInclude": [
        "function",
        "return",
        "else",
        "console.log"
      ],
      "errorMsg": "Değerlendirme aracında adlandırılmış yapı, geri sonuç yollama, karşıt dal mantığı ve iki satırlık çıktı adımını kontrol edin.",
      "isMiniProject": true,
      "task": "1. Puan ve devam durumunu parametre olarak alıp karar dallarına göre harfli sonucu geriye yollayan adlandırılmış bir yapı kurun.<br>2. <code>(85, true)</code> ve <code>(40, true)</code> çağrılarını yapıp sırayla <code>85 -> AA (Burslu)</code> ile <code>40 -> FF (Kaldı)</code> çıktılarını basın.",
      "expectedOutput": "85 -> AA (Burslu)\n40 -> FF (Kaldı)"
    },
    {
      "id": 11,
      "lang": "JavaScript",
      "unit": 2,
      "title": "11. Dizilere Giriş & İndeksleme",
      "desc": "Birden çok öğeyi sıralı listede tutma ve erişme.",
      "theory": "Alışveriş sepetindeki ürünleri veya ders adlarını tek tek <code>ders1</code>, <code>ders2</code> diye tutmak verimsizdir. Birden fazla veriyi sıralı bir rafta saklamak için köşeli parantezlerle <strong>Dizi (Array)</strong> oluşturulur: <code>const diller = ['HTML', 'CSS', 'JS'];</code>.<br><br>Bilgisayar biliminde sayma her zaman <strong>0'dan</strong> başlar; yani ilk elemana <code>diller[0]</code> ile ulaşılır. Dizide toplam kaç eleman olduğunu ise <code>.length</code> özelliği söyler.<br><br><strong>Dikkat:</strong> 3 elemanlı bir dizinin son elemanı <code>diller[3]</code> değil <code>diller[2]</code> konumundadır; olmayan indeksi okursan <code>undefined</code> döner.",
      "theoryCode": "const diller = ['HTML', 'CSS', 'JS'];\nconsole.log(diller[0], diller.length);",
      "task": "1. En az üç elemanlı bir dizi tanımlayın.<br>2. İlk elemanını indeksle seçip konsola yazdırın.",
      "expectedOutput": "HTML 3",
      "quiz": {
        "question": "const d = ['A', 'B', 'C']; console.log(d[d.length]); kodu ekrana ne basar?",
        "options": [
          "C",
          "undefined",
          "3",
          "RangeError fırlatır"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Üç programlama dili içeren bir dizi tanımlayıp ilk elemanını konsola yazdırın.\n",
      "mustInclude": [
        "[",
        "console.log"
      ],
      "errorMsg": "Köşeli parantezlerle dizi oluşturup elemanını yazdırdığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 12,
      "lang": "JavaScript",
      "unit": 2,
      "title": "12. Dizi Metotları: push, pop & includes",
      "desc": "Listeye eleman ekleme, çıkarma ve varlık kontrolü.",
      "theory": "JavaScript dizileri sabit değildir; sayfa çalışırken yeni eleman eklenip çıkarılabilir. Dizinin en sonuna yeni bir öğe eklemek için <code>.push('Kodlama')</code>, en sondakini çıkarmak için <code>.pop()</code> çağrılır.<br><br>Bir öğenin dizinin içinde bulunup bulunmadığını hızlıca sorgulamak içinse <code>.includes('Kodlama')</code> kullanılır ve sonuç <code>true</code> ya da <code>false</code> döner.<br><br><strong>Dikkat:</strong> <code>const</code> ile tanımlanan bir diziyi başka diziyle değiştiremezsin ama içindeki elemanlara <code>.push()</code> ile ekleme yapabilirsin!",
      "theoryCode": "const gorevler = ['Tasarım'];\ngorevler.push('Kodlama');\nconsole.log(gorevler, gorevler.includes('Kodlama'));",
      "task": "1. Diziye sonradan yeni bir eleman ekleyin.<br>2. Elemanın varlığını kontrol edip konsola yazdırın.",
      "expectedOutput": "[\"Tasarım\",\"Kodlama\"] true",
      "quiz": {
        "question": "const a = ['X', 'Y']; a.push('Z'); a.pop(); console.log(a.length); ne yazdırır?",
        "options": [
          "3",
          "1",
          "0",
          "2"
        ],
        "correctIndex": 3
      },
      "initialCode": "const gorevler = ['Tasarım'];\n// GÖREV: Diziye yeni görev ekleyip listede varlığını konsolda kontrol edin.\n",
      "mustInclude": [
        "push",
        "includes",
        "console.log"
      ],
      "errorMsg": "Dizi sonuna eleman ekleme ve varlık kontrolü metotlarını kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 13,
      "lang": "JavaScript",
      "unit": 2,
      "title": "13. for ve while Döngüleri",
      "desc": "Tekrarlı işlemleri sayaç veya koşul ile yürütme.",
      "theory": "Bir işi 100 kez yapmak gerektiğinde kodu kopyalamak yerine döngü kurarız. Sayacın başlangıcını, bitiş şartını ve adım artışını tek satıra koyan <code>for (let i = 1; i <= 3; i++) { ... }</code> en klasik döngüdür.<br><br>Tekrar sayısı baştan belli değilse ve yalnızca belirli bir koşul sağlandığı sürece dönmek istiyorsak <code>while (kosul)</code> kullanırız.<br><br><strong>Dikkat:</strong> Döngü sayacını mutlaka <code>let</code> ile tanımla (<code>const</code> artırılamaz!) ve artış ifadesini (<code>i++</code>) unutursan tarayıcının kilitlendiği sonsuz döngü oluşur.",
      "theoryCode": "for (let i = 1; i <= 3; i++) {\n  console.log('Adım:', i);\n}",
      "task": "1. 1'den 3'e kadar artan bir <code>for</code> döngüsü kurun.<br>2. Her adımda sayacı konsola yazdırın.",
      "expectedOutput": "Adım: 1\nAdım: 2\nAdım: 3",
      "quiz": {
        "question": "let t = 0; for (let i = 1; i <= 4; i++) { if (i === 3) continue; t += i; } console.log(t); ne yazdırır?",
        "options": [
          "7",
          "10",
          "3",
          "4"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: 1'den 3'e kadar sayan bir döngü kurup her adımı konsola yazdırın.\n",
      "mustInclude": [
        "for",
        "console.log"
      ],
      "errorMsg": "Sayaçlı tekrar bloğunun ve konsol yazdırma komutunun eksiksiz olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 14,
      "lang": "JavaScript",
      "unit": 2,
      "title": "14. Dizi İterasyonu: forEach",
      "desc": "Her eleman için fonksiyon çalıştırma.",
      "theory": "Dizileri <code>for (let i = 0; i < d.length; i++)</code> ile gezmek yerine, doğrudan her eleman için belirlediğin işlemi çalıştıran modern <code>.forEach(...)</code> metodu çok daha okunaklıdır.<br><br>Örneğin <code>dersler.forEach(d => console.log('Modül:', d));</code> yazdığında JS dizinin ilk elemanından sonuncusuna kadar sırayla hepsini <code>d</code> parametresine verir ve ok fonksiyonunu çalıştırır.<br><br><strong>Dikkat:</strong> <code>forEach</code> geriye yeni bir dizi döndürmez (<code>undefined</code> döner) ve içinde <code>break</code> komutu çalışmaz; yalnızca her öğede işlem tetiklemek içindir.",
      "theoryCode": "const dersler = ['HTML', 'CSS', 'JS'];\ndersler.forEach(d => console.log('Modül:', d));",
      "task": "1. Verilen diziyi <code>forEach</code> ile dolaşın.<br>2. Her öğeyi konsola yazdırın.",
      "expectedOutput": "Modül: HTML\nModül: CSS\nModül: JS",
      "quiz": {
        "question": "const s = [2, 4]; const r = s.forEach(x => x * 2); console.log(r); ne yazdırır?",
        "options": [
          "[4,8]",
          "[2,4]",
          "undefined",
          "12"
        ],
        "correctIndex": 2
      },
      "initialCode": "const dersler = ['HTML', 'CSS', 'JS'];\n// GÖREV: Dizinin tüm elemanlarını dizi gezme metoduyla konsola yazdırın.\n",
      "mustInclude": [
        "forEach",
        "console.log"
      ],
      "errorMsg": "Dizi üzerindeki her öğeyi gezen metot çağrısını ve çıktı komutunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 15,
      "lang": "JavaScript",
      "unit": 2,
      "title": "15. Veri Dönüştürme: map()",
      "desc": "Orijinal diziyi bozmadan yeni biçimlenmiş dizi üretme.",
      "theory": "Gerçek web projelerinde elimizdeki veri listesini dönüştürmemiz gerekir: örneğin tüm ürün fiyatlarına %20 KDV ekleyip ekrana basmak gibi! İşte orijinal diziyi hiç bozmadan her elemandan yeni bir değer üreterek <strong>yeni bir dizi</strong> oluşturan metot <code>.map()</code>'tir.<br><br><code>const kdvli = fiyatlar.map(f => f * 1.2);</code> satırı eski <code>fiyatlar</code> dizisine dokunmaz, birebir aynı uzunlukta dönüşmüş yeni dizi döndürür.<br><br><strong>Dikkat:</strong> <code>map</code> içine yazdığın ok fonksiyonunun mutlaka bir değer döndürmesi (ya tek satır ok ya da <code>return</code>) şarttır; yoksa tüm öğeler <code>undefined</code> olur!",
      "theoryCode": "const fiyatlar = [100, 200, 300];\nconst kdvli = fiyatlar.map(f => f * 1.2);\nconsole.log(kdvli);",
      "task": "1. Sayılar dizisindeki her fiyatı dönüştüren bir <code>.map()</code> yazın.<br>2. Oluşan yeni diziyi konsola yazdırın.",
      "expectedOutput": "[120,240,360]",
      "quiz": {
        "question": "const r = [1, 2, 3].map(n => n * 3); console.log(r[1]); kodu ne yazdırır?",
        "options": [
          "3",
          "6",
          "9",
          "[3,6,9]"
        ],
        "correctIndex": 1
      },
      "initialCode": "const fiyatlar = [100, 200, 300];\n// GÖREV: Tüm fiyatları dönüştürüp yeni diziyi konsola yazdırın.\n",
      "mustInclude": [
        "map",
        "console.log"
      ],
      "errorMsg": "Diziyi kurala göre yeni bir diziye dönüştüren metot çağrısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 16,
      "lang": "JavaScript",
      "unit": 2,
      "title": "16. Arama & Filtreleme: filter() & find()",
      "desc": "Koşula uyan alt kümeyi süzme veya ilk eşleşmeyi bulma.",
      "theory": "Bazen elimizdeki büyük listeden yalnızca şarta uyanları ayıklamak isteriz. <code>.filter(n => n >= 60)</code> koşulu sağlayan <strong>tüm elemanlardan</strong> yeni bir alt dizi üretir (örneğin arama veya kategori filtreleme).<br><br>Eğer tüm listeyi değil sadece o şarta uyan <strong>ilk tek kaydı</strong> (örneğin ID'si eşleşen kullanıcıyı) arıyorsan <code>.find(n => n > 80)</code> kullanılır.<br><br><strong>Dikkat:</strong> <code>filter()</code> eşleşme bulamazsa boş dizi <code>[]</code> döner, <code>find()</code> ise bulamazsa doğrudan <code>undefined</code> döner!",
      "theoryCode": "const notlar = [45, 72, 90, 58];\nconst gecenler = notlar.filter(n => n >= 60);\nconst yuksek = notlar.find(n => n > 80);\nconsole.log(gecenler, yuksek);",
      "task": "1. <code>.filter()</code> ile 60 ve üzeri notları süzün.<br>2. <code>.find()</code> ile ilk yüksek notu bulup ikisini yazdırın.",
      "expectedOutput": "[72,90] 90",
      "quiz": {
        "question": "const a = [10, 25, 40]; console.log(a.find(x => x > 20), a.filter(x => x > 20).length); ne basar?",
        "options": [
          "[25,40] 2",
          "40 2",
          "25 1",
          "25 2"
        ],
        "correctIndex": 3
      },
      "initialCode": "const notlar = [45, 72, 90, 58];\n// GÖREV: Koşula uyanları süzün ve ilk eşleşen yüksek notu bulup yazdırın.\n",
      "mustInclude": [
        "filter",
        "find",
        "console.log"
      ],
      "errorMsg": "Hem koşula göre dizi süzme metodunu hem de ilk eşleşmeyi bulan arama metodunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 17,
      "lang": "JavaScript",
      "unit": 2,
      "title": "17. Özetleme & Toplam Hesabı: reduce()",
      "desc": "Tüm dizi öğelerini tek bir toplam değere indirgeme.",
      "theory": "Elimizdeki tüm skorları toplamak veya sepetteki ürünlerin genel toplam tutarını tek bir sayıya indirmek için <strong><code>.reduce()</code></strong> kullanılır.<br><br><code>xpListesi.reduce((acc, x) => acc + x, 0)</code> yapısında iki kavram vardır: <code>acc</code> (accumulator) önceki adımlardan biriken toplamı taşıyan kumbaradır, sondaki <code>0</code> ise kumbaranın başlangıç değeridir; <code>x</code> ise sıradaki dizi öğesidir.<br><br><strong>Dikkat:</strong> Başlangıç değeri olan <code>, 0</code> parametresini koymayı unutmak özellikle boş dizilerde veya nesne dizilerinde hatalı sonuçlara yol açar.",
      "theoryCode": "const xpListesi = [50, 120, 80];\nconst toplamXp = xpListesi.reduce((acc, x) => acc + x, 0);\nconsole.log('Toplam XP:', toplamXp);",
      "task": "1. Verilen dizideki tüm sayıları <code>.reduce()</code> ile toplayın.<br>2. Başlangıç değerini 0 vererek toplamı konsola yazdırın.",
      "expectedOutput": "Toplam XP: 250",
      "quiz": {
        "question": "const r = [5, 10, 15].reduce((t, n) => t + n, 10); console.log(r); ne yazdırır?",
        "options": [
          "40",
          "30",
          "10",
          "35"
        ],
        "correctIndex": 0
      },
      "initialCode": "const xpListesi = [50, 120, 80];\n// GÖREV: Listedeki tüm puanları tek bir toplamda birleştirip yazdırın.\n",
      "mustInclude": [
        "reduce",
        "console.log"
      ],
      "errorMsg": "Diziyi tek bir özet değere indirgeyen metodun başlangıç değeriyle kullanıldığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 18,
      "lang": "JavaScript",
      "unit": 2,
      "title": "18. Nesneler (Objects) & Metotlar",
      "desc": "Anahtar-değer çiftleriyle varlık modelleme.",
      "theory": "Bir kullanıcı veya araba tek bir sayıdan ibaret değildir; adı, modeli ve kendi eylemleri vardır. İlişkili verileri <code>anahtar: değer</code> çiftleriyle tek çatı altında toplayan yapıya <strong>Nesne (Object)</strong> denir: <code>const arac = { marka: 'TOGG', model: 'T10X' };</code>.<br><br>Özelliklere nokta (<code>arac.marka</code>) ile ulaşılır. Nesne içindeki kendi fonksiyonuna (metoduna) <code>this.marka</code> yazarak o nesnenin kendi alanlarını okutabilirsin.<br><br><strong>Dikkat:</strong> Nesne içindeki metotlarda <code>this</code> bağlantısının kaybolmaması için ok fonksiyonu yerine <code>bilgi() { ... }</code> sözdizimi tercih edilir.",
      "theoryCode": "const arac = {\n  marka: 'TOGG',\n  model: 'T10X',\n  bilgi() { return `${this.marka} ${this.model}`; }\n};\nconsole.log(arac.bilgi());",
      "task": "1. Özelliklere sahip bir nesne tanımlayın.<br>2. Özelliğini veya metodunu çağırıp sonucu konsola yazdırın.",
      "expectedOutput": "TOGG T10X",
      "quiz": {
        "question": "const u = { ad: 'Kalem', fiyat: 20 }; delete u.fiyat; console.log(u.fiyat); ne basar?",
        "options": [
          "0",
          "null",
          "undefined",
          "ReferenceError"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: En az iki özelliğe sahip bir nesne tanımlayıp özelliğini konsola yazdırın.\n",
      "mustInclude": [
        "object",
        "console.log"
      ],
      "errorMsg": "Anahtar-değer çiftlerinden oluşan bir nesne tanımlayıp çıktısını konsola bastığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 19,
      "lang": "JavaScript",
      "unit": 2,
      "title": "19. Destructuring, Spread (...) & JSON",
      "desc": "Modern nesne açma, kopyalama ve sunucu JSON formatı.",
      "theory": "Modern React/JS kodlarında sık göreceğin üç güçlü kısayol vardır:<br><br>1) <strong>Destructuring (Parçalama):</strong> <code>const { ad } = kisi;</code> diyerek nesne içindeki alanları doğrudan değişkene çekersin.<br>2) <strong>Spread (<code>...</code>):</strong> <code>{ ...kisi, puan: 100 }</code> mevcut nesneyi bozmadan tüm alanlarını yeni nesneye kopyalar.<br>3) <strong>JSON:</strong> Sunuculara nesne doğrudan gitmez; <code>JSON.stringify(nesne)</code> ile metne çevrilir, gelirken <code>JSON.parse(metin)</code> ile geri nesneye açılır.<br><br><strong>Dikkat:</strong> <code>...</code> sığ kopya oluşturduğu için orijinal veriyi bozmadan güvenli güncelleme sağlar.",
      "theoryCode": "const kisi = { ad: 'Ada', rol: 'Dev' };\nconst { ad } = kisi;\nconst guncel = { ...kisi, puan: 100 };\nconst jsonStr = JSON.stringify(guncel);\nconsole.log(ad, jsonStr);",
      "task": "1. Nesneden parçalama ataması yapın ve yayma operatörü (<code>...</code>) ile kopyalayın.<br>2. Yeni nesneyi <code>JSON.stringify</code> ile metne dönüştürüp yazdırın.",
      "expectedOutput": "Ada {\"ad\":\"Ada\",\"rol\":\"Dev\",\"puan\":100}",
      "quiz": {
        "question": "const o = { a: 1, b: 2 }; const k = { ...o, b: 9 }; console.log(k.b, o.b); ne yazdırır?",
        "options": [
          "9 9",
          "9 2",
          "2 2",
          "SyntaxError verir"
        ],
        "correctIndex": 1
      },
      "initialCode": "const kisi = { ad: 'Ada', rol: 'Dev' };\n// GÖREV: Nesne parçalama, yayma ile genişletme ve JSON'a çevirme adımlarını uygulayın.\n",
      "mustInclude": [
        "destructure",
        "...",
        "json",
        "console.log"
      ],
      "errorMsg": "Nesne parçalama ataması, yayma operatörü ve JSON dönüştürme çağrısının tümünü kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 20,
      "lang": "JavaScript",
      "unit": 2,
      "title": "20. MİNİ PROJE: E-Ticaret Sepet & Stok Analiz Motoru",
      "desc": "Stokta olanları süzme, ara tutar hesaplama ve genel toplam raporu.",
      "theory": "Harikasın! Dizi metotları, nesneler ve modern ES6 sözdizimiyle 2. Bölümü bitirdin.<br><br>Şimdi bir e-ticaret sepet analiz motoru yazalım: Verilen sepet dizisinde yalnızca stokta olan ürünleri ayır, her ürünün <code>fiyat * adet</code> ara tutarını çıkar ve tüm stokta olan ürünlerin genel toplamını hesapla. Çıktı olarak hem stoktaki ürün adedini hem toplam sepet tutarını iki satır hâlinde raporla.<br><br><strong>Dikkat:</strong> Stokta olmayan ürünler kesinlikle toplama ve adede dahil edilmemelidir.",
      "theoryCode": "// İpucu: Sepetteki öğelerden yalnızca stokta bulunanları süzün; kalanların fiyatını adetle çarpıp tek genel toplama indirgeyerek adet ve toplamı iki satır yazdırın.",
      "quiz": {
        "question": "[{ f: 10, s: true }, { f: 50, s: false }].filter(u => u.s).reduce((t, u) => t + u.f, 0) sonucu kaçtır?",
        "options": [
          "60",
          "50",
          "0",
          "10"
        ],
        "correctIndex": 3
      },
      "initialCode": "const sepet = [\n  { ad: 'Klavye', fiyat: 500, adet: 1, stokta: true },\n  { ad: 'Mouse', fiyat: 250, adet: 2, stokta: true },\n  { ad: 'Kulaklık', fiyat: 900, adet: 1, stokta: false }\n];\n// GÖREV: Stoktakileri süzüp 'Stoktaki Ürün: 2' ve 'Sepet Toplamı: 1000 TL' yazdırın.\n",
      "mustInclude": [
        "filter",
        "map",
        "reduce",
        "console.log"
      ],
      "errorMsg": "Sepet analizinde stok süzme, öğe dönüştürme, tek toplama indirgeme ve çıktı adımlarını kontrol edin.",
      "isMiniProject": true,
      "task": "1. Verilen sepette yalnızca stokta bulunan ürünleri ayırın.<br>2. Ayıklanan ürünlerin her biri için fiyat çarpı adet tutarını çıkarıp tümünü tek toplama indirgeyin.<br>3. İki satırda <code>Stoktaki Ürün: 2</code> ve <code>Sepet Toplamı: 1000 TL</code> yazdırın.",
      "expectedOutput": "Stoktaki Ürün: 2\nSepet Toplamı: 1000 TL"
    },
    {
      "id": 21,
      "lang": "JavaScript",
      "unit": 3,
      "title": "21. DOM Seçimi: getElementById & querySelector",
      "desc": "Sayfadaki HTML etiketlerini JavaScript'te yakalama.",
      "theory": "Bu dersten itibaren artık sadece konsola değil <strong>canlı HTML sayfasına</strong> hükmediyoruz! Tarayıcı bir HTML sayfasını okuduğunda arka planda <strong>DOM</strong> (Document Object Model) adı verilen bir ağaç haritası çıkarır.<br><br>Sayfadaki herhangi bir etiketi JavaScript ile yakalamak için iki ana yol vardır: benzersiz <code>id</code> için <code>document.getElementById('ana-baslik')</code>, CSS seçici mantığıyla (<code>.sinif</code>, <code>#id</code>, <code>button</code>) seçmek için ise <code>document.querySelector('.kaydet-btn')</code> kullanılır.<br><br><strong>Dikkat:</strong> <code>getElementById</code> içine <code>#</code> işareti konulmazken, <code>querySelector</code> içine mutlaka <code>#</code> veya <code>.</code> konur!",
      "theoryCode": "const baslik = document.getElementById('ana-baslik');\nconst buton = document.querySelector('.kaydet-btn');\nconsole.log('Seçildi:', baslik.id, buton.className);",
      "task": "1. Sayfadan hem <code>getElementById</code> hem de <code>querySelector</code> ile öğeler seçin.<br>2. Seçilen öğelerin bilgisini konsola yazdırın.",
      "expectedOutput": "Seçildi: ana-baslik kaydet-btn",
      "quiz": {
        "question": "document.getElementById('#baslik') şeklinde başına '#' konularak çağrılırsa ne gerçekleşir?",
        "options": [
          "ID adında '#' olmadığı için null döner",
          "#baslik elementini başarıyla seçer",
          "querySelector gibi CSS araması yapar",
          "SyntaxError fırlatarak durur"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Hem kimlik tabanlı hem de CSS seçicisi tabanlı DOM seçimi yapıp konsola yazdırın.\n",
      "mustInclude": [
        "getElementById",
        "querySelector",
        "console.log"
      ],
      "errorMsg": "Her iki DOM seçme yönteminin de kullanılıp konsola yazdırıldığını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 22,
      "lang": "JavaScript",
      "unit": 3,
      "title": "22. İçerik Güncelleme: textContent & innerHTML",
      "desc": "Sayfadaki metni ve HTML şablonunu dinamik değiştirme.",
      "theory": "Sayfadaki bir başlığı ya da durum kutusunu seçtikten sonra içindeki yazıyı kullanıcıya göre değiştirebilirsin.<br><br>Güvenli ve standart yol <code>kutu.textContent = 'Bağlantı Aktif';</code> yazmaktır; içine yazılan her şeyi düz metin olarak işler ve kötü amaçlı HTML sızmalarını (XSS) engeller. İçine gerçek <code>&lt;li&gt;</code> veya <code>&lt;strong&gt;</code> etiketleri basmak gerektiğinde ise <code>innerHTML</code> kullanılır.<br><br><strong>Dikkat:</strong> Kullanıcıdan gelen metni asla doğrudan <code>innerHTML</code> içine basma; düz yazı için her zaman <code>textContent</code> güvenlidir.",
      "theoryCode": "const kutu = document.querySelector('.durum');\nkutu.textContent = 'Bağlantı Aktif';\nconsole.log('Metin:', kutu.textContent);",
      "task": "1. <code>querySelector</code> ile bir eleman seçin.<br>2. <code>textContent</code> özelliğini yeni bir mesajla güncelleyip konsola basın.",
      "expectedOutput": "Metin: Bağlantı Aktif",
      "quiz": {
        "question": "Kötü amaçlı '<script>' etiketlerinin çalışmasını önleyip sadece düz yazı yazmak için hangisi seçilmelidir?",
        "options": [
          "element.innerHTML",
          "element.outerHTML",
          "element.textContent",
          "document.write"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Bir DOM elemanı seçip metin içeriğini güvenli özellikle güncelleyerek konsola yazdırın.\n",
      "mustInclude": [
        "querySelector",
        "textContent",
        "console.log"
      ],
      "errorMsg": "CSS seçicisiyle eleman yakalama, güvenli metin içeriği güncelleme ve çıktı komutunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 23,
      "lang": "JavaScript",
      "unit": 3,
      "title": "23. Dinamik Stil (style) & Sınıf Yönetimi (classList)",
      "desc": "Tema açıp kapama ve anlık görsel sınıf değiştirme.",
      "theory": "Bir uyarı kartını kırmızıya boyamak ya da seçilen bir kutuya parlak kenarlık eklemek için JS ile CSS'i anlık yönetiriz.<br><br>Tekil CSS özelliğini doğrudan değiştirmek için <code>kart.style.borderColor = '#38bdf8';</code> kullanılır (CSS'teki tireli isimler JS'te <code>camelCase</code> olur). Ancak gerçek projelerde daha temiz olanı önceden CSS'te tanımlanan sınıfları <code>kart.classList.add('aktif')</code>, <code>.remove()</code> veya <code>.toggle()</code> ile takıp çıkarmaktır.<br><br><strong>Dikkat:</strong> <code>classList</code> metotlarına sınıf adını verirken başına nokta (<code>.</code>) koyma!",
      "theoryCode": "const kart = document.getElementById('kart');\nkart.style.borderColor = '#38bdf8';\nkart.classList.add('aktif');",
      "task": "1. Seçilen elemanın <code>style</code> özelliğinden bir görsel değeri değiştirin.<br>2. <code>classList</code> ile bir CSS sınıfı ekleyin veya değiştirin.",
      "expectedOutput": "[DOM] #kart classList.add('aktif') uygulandı.",
      "quiz": {
        "question": "kart.classList.toggle('aktif') komutu elemanın sınıfları üzerinde ne yapar?",
        "options": [
          "Her çağrıda sınıfı kalıcı olarak ekler",
          "Sadece satır içi style değerini siler",
          "Elemanın id bilgisini 'aktif' yapar",
          "'aktif' sınıfı varsa kaldırır, yoksa ekler"
        ],
        "correctIndex": 3
      },
      "initialCode": "const kart = document.getElementById('kart');\n// GÖREV: Kartın satır içi stilini güncelleyip sınıf listesine yeni sınıf ekleyin.\n",
      "mustInclude": [
        "style",
        "classList"
      ],
      "errorMsg": "Elemanın hem satır içi stil özelliğini hem de sınıf listesi yöneticisini kullandığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 24,
      "lang": "JavaScript",
      "unit": 3,
      "title": "24. data-* Nitelikleri & dataset Okuma",
      "desc": "HTML butonları üzerinden JS'ye ID ve işlem verisi taşıma.",
      "theory": "Bir e-ticaret sayfasında 50 tane 'Sepete Ekle' butonu varsa hangi butona basıldığında hangi ürün ID'sinin seçileceğini HTML'in özel <code>data-*</code> nitelikleriyle çözeriz.<br><br>Örneğin HTML tarafında <code>data-id=\"1\"</code> ve <code>data-action=\"kaydet\"</code> tanımlanmışsa, JavaScript bu butonu yakaladığında otomatik oluşan <code>buton.dataset.id</code> ve <code>buton.dataset.action</code> alanlarından veriyi anında okur.<br><br><strong>Dikkat:</strong> HTML'de tireli yazılan <code>data-user-id</code> niteliği, JS <code>dataset</code> içinde <code>dataset.userId</code> biçiminde okunur.",
      "theoryCode": "const buton = document.querySelector('.islem-btn');\nconsole.log('Kayıt ID:', buton.dataset.id, 'İşlem:', buton.dataset.action);",
      "task": "1. Seçilen butonun <code>dataset</code> özelliğinden veri okuyun.<br>2. Okunan kimlik/işlem bilgisini konsola yazdırın.",
      "expectedOutput": "Kayıt ID: 1 İşlem: kaydet",
      "quiz": {
        "question": "<button data-user-role=\"admin\"> HTML öğesindeki role verisi JS dataset üzerinden nasıl okunur?",
        "options": [
          "btn.dataset.role",
          "btn.dataset.userRole",
          "btn.dataset['data-user-role']",
          "btn.getData('userRole')"
        ],
        "correctIndex": 1
      },
      "initialCode": "const buton = document.querySelector('.islem-btn');\n// GÖREV: Butonun özel veri niteliklerini okuyup konsola yazdırın.\n",
      "mustInclude": [
        "dataset",
        "console.log"
      ],
      "errorMsg": "Elemanın veri niteliği kümesine erişip değerini konsola yazdırdığınızı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 25,
      "lang": "JavaScript",
      "unit": 3,
      "title": "25. Olay Dinleyicileri (addEventListener & e.target)",
      "desc": "Kullanıcı tıklamalarını ve etkileşimlerini yakalama.",
      "theory": "Kullanıcı bir butona tıkladığında, klavyeden yazdığında veya fareyi kaydırdığında tarayıcı bunu bir <strong>Olay (Event)</strong> olarak yayınlar.<br><br>Bir elementi nöbete dikmek için <code>btn.addEventListener('click', (e) => { ... });</code> yazarız. Buradaki <code>e</code> olay nesnesidir ve o olayı tam olarak hangi HTML öğesinin tetiklediğini <code>e.target</code> üzerinden öğreniriz.<br><br><strong>Dikkat:</strong> Dinleyici fonksiyonu tanımlarken parantez açıp <code>fonk()</code> diye hemen çağırma; sadece fonksiyon referansını veya ok fonksiyonunu ver!",
      "theoryCode": "const btn = document.getElementById('gonder-btn');\nbtn.addEventListener('click', (e) => {\n  console.log('Tetikleyen:', e.target.id);\n});",
      "task": "1. Seçilen elemana <code>click</code> olayını dinleyen bir <code>addEventListener</code> bağlayın.<br>2. Olay içinde konsola mesaj yazdırın.",
      "expectedOutput": "[Event] #gonder-btn 'click' dinleyicisi eklendi.\nTetikleyen: gonder-btn",
      "quiz": {
        "question": "btn.addEventListener('click', selamla()); şeklinde sonuna '()' yazılırsa ne olur?",
        "options": [
          "Fonksiyon tıklamayı beklemeden sayfa açılır açılmaz hemen çalışır",
          "Her tıklamada iki kat hızlı tetiklenir",
          "Sözdizimi hatası yüzünden kod hiç yüklenmez",
          "Sadece sağ tıklamalarda çalışmaya başlar"
        ],
        "correctIndex": 0
      },
      "initialCode": "const btn = document.getElementById('gonder-btn');\n// GÖREV: Butona tıklama olayını dinleyen bir fonksiyon bağlayın.\n",
      "mustInclude": [
        "addEventListener",
        "click"
      ],
      "errorMsg": "Butona tıklama olayını yakalayan olay dinleyicisini doğru olay adıyla bağlayın.",
      "isMiniProject": false
    },
    {
      "id": 26,
      "lang": "JavaScript",
      "unit": 3,
      "title": "26. Form Yönetimi & e.preventDefault()",
      "desc": "Form gönderiminde sayfanın yenilenmesini durdurma.",
      "theory": "Kullanıcı bir HTML <code>&lt;form&gt;</code> içindeki Gönder butonuna bastığında tarayıcı varsayılan olarak sayfayı yeniler ve JS belleğindeki tüm verilerin uçup gitmesine neden olur.<br><br>Modern tek sayfa uygulamalarında (SPA) bunu durdurmak için formun <code>submit</code> olayının en ilk satırına <strong><code>e.preventDefault();</code></strong> yazılır! Ardından form içindeki input'un yazdığı değeri <code>input.value</code> ile güvenle okuyabilirsin.<br><br><strong>Dikkat:</strong> <code>e.preventDefault()</code> unutulursa sayfa yenilenir ve ne konsol çıktın kalır ne de eklediğin öğe!",
      "theoryCode": "const form = document.getElementById('kayit-form');\nform.addEventListener('submit', (e) => {\n  e.preventDefault();\n  console.log('Form sayfa yenilenmeden yakalandı!');\n});",
      "task": "1. Forma <code>submit</code> olayı için dinleyici ekleyin.<br>2. Varsayılan sayfa yenilenmesini <code>e.preventDefault()</code> ile durdurun.",
      "expectedOutput": "[Event] #kayit-form 'submit' dinleyicisi eklendi.\nForm sayfa yenilenmeden yakalandı!",
      "quiz": {
        "question": "Form gönderiminde e.preventDefault() çağrılmazsa kullanıcı butona bastığında ne olur?",
        "options": [
          "Formdaki input değerleri otomatik JSON olur",
          "Sayfa yenilenmez ama değerler null döner",
          "Tarayıcı formu varsayılan olarak gönderir ve sayfayı yeniler",
          "Tarayıcı formu kaydetmeden sekmeden çıkar"
        ],
        "correctIndex": 2
      },
      "initialCode": "const form = document.getElementById('kayit-form');\n// GÖREV: Form gönderim olayını yakalayıp tarayıcının varsayılan yenileme davranışını engelleyin.\n",
      "mustInclude": [
        "addEventListener",
        "preventDefault"
      ],
      "errorMsg": "Form olay dinleyicisi içinde sayfa yenilenmesini durduran metodu çağırdığınızdan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 27,
      "lang": "JavaScript",
      "unit": 3,
      "title": "27. Dinamik DOM Üretimi (createElement & appendChild)",
      "desc": "Çalışma anında sayfaya yeni liste öğeleri veya kartlar ekleme.",
      "theory": "Kullanıcı yeni bir yorum yazdığında ya da sepete ürün eklediğinde bu HTML etiketi sayfa açılırken orada yoktu; JS ile sıfırdan üretip ekrana takmamız gerekir.<br><br>Bunun 3 altın adımı vardır: 1) <code>const li = document.createElement('li');</code> ile etiketi bellekte yarat, 2) <code>li.textContent = 'Yeni Ders';</code> ile içini doldur, 3) <code>liste.appendChild(li);</code> ile sayfadaki gerçek listenin içine ekle.<br><br><strong>Dikkat:</strong> <code>createElement</code> tek başına öğeyi ekranda göstermez; <code>appendChild</code> ile bir kapsayıcıya bağlanana kadar görünmez kalır.",
      "theoryCode": "const liste = document.getElementById('gorev-listesi');\nconst li = document.createElement('li');\nli.textContent = 'Yeni Görev Kartı';\nliste.appendChild(li);",
      "task": "1. Yeni bir öğe düğümü oluşturun (<code>createElement</code>).<br>2. İçeriğini yazıp hedef kapsayıcıya <code>appendChild</code> ile ekleyin.",
      "expectedOutput": "[DOM] <LI> eklendi.",
      "quiz": {
        "question": "const p = document.createElement('p'); p.textContent = 'Selam'; kodu neden tek başına ekranda görünmez?",
        "options": [
          "p etiketine CSS width değeri verilmediği için",
          "appendChild veya benzeri metotla DOM ağacına bağlanmadığı için",
          "textContent yerine innerHTML yazılmadığı için",
          "createElement fonksiyonu asenkron çalıştığı için"
        ],
        "correctIndex": 1
      },
      "initialCode": "const liste = document.getElementById('gorev-listesi');\n// GÖREV: Dinamik olarak yeni bir liste öğesi düğümü oluşturup kapsayıcıya ekleyin.\n",
      "mustInclude": [
        "createElement",
        "appendChild"
      ],
      "errorMsg": "Yeni DOM düğümü oluşturma ve onu kapsayıcıya ekleme adımlarının ikisini de kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 28,
      "lang": "JavaScript",
      "unit": 3,
      "title": "28. String & Math Yardımcıları",
      "desc": "Arama normalizasyonu ve rastgele sayı üretme.",
      "theory": "Projelerde sıkça hem metinleri normalize etmemiz (büyük/küçük harf duyarsız arama) hem de rastgele puan, kupon veya ID üretmemiz gerekir.<br><br><code>metin.trim().toLowerCase()</code> baştaki boşlukları silip küçük harfe indirgerken <code>.includes(...)</code> parça arar. Sayı tarafında ise <code>Math.random()</code> 0 ile 1 arası sayı üretir; <code>Math.floor(Math.random() * 10) + 1</code> ile 1–10 arası tam sayı elde edersin.<br><br><strong>Dikkat:</strong> <code>Math.random()</code> hiçbir zaman tam olarak <code>1</code> döndürmez; alt tam sayıya yuvarlayan <code>Math.floor()</code> ile birlikte kullanılır.",
      "theoryCode": "const metin = 'Modern JavaScript';\nconst varMi = metin.toUpperCase().includes('JS') || metin.toUpperCase().includes('JAVA');\nconst sans = Math.floor(Math.random() * 10) + 1;\nconsole.log(varMi, sans >= 1);",
      "task": "1. Metni <code>toUpperCase()</code> ile büyütüp <code>includes()</code> ile arayın.<br>2. <code>Math.random()</code> ve <code>Math.floor()</code> ile rastgele tam sayı üretip yazdırın.",
      "expectedOutput": "true true",
      "quiz": {
        "question": "console.log('  JS '.trim().toLowerCase() === 'js', Math.floor(4.9)); ne yazdırır?",
        "options": [
          "true 5",
          "false 4",
          "false 5",
          "true 4"
        ],
        "correctIndex": 3
      },
      "initialCode": "const metin = 'Modern JavaScript';\n// GÖREV: Metni büyük harfe çevirerek kontrol edin ve 1-10 arası rastgele tam sayı üretip yazdırın.\n",
      "mustInclude": [
        "toUpperCase",
        "Math.random",
        "console.log"
      ],
      "errorMsg": "Metin büyütme metodu, rastgele sayı üretimi ve konsol yazdırma adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 29,
      "lang": "JavaScript",
      "unit": 3,
      "title": "29. Zamanlayıcılar (setTimeout) & LocalStorage Kalıcılığı",
      "desc": "Gecikmeli bildirim ve sayfayı yenileyince kaybolmayan veri.",
      "theory": "İki kullanışlı tarayıcı API'si uygulamanı profesyonel seviyeye taşır:<br><br>1) <code>setTimeout(() => { ... }, 100);</code> belirlenen milisaniye (1000ms = 1sn) sonra bildirimi gizlemek gibi tek seferlik gecikmeli iş yapar.<br>2) <code>localStorage.setItem('ayarlar', JSON.stringify(ayar))</code> sayfa kapatılıp açılsa bile veriyi tarayıcıda kalıcı saklar!<br><br><strong>Dikkat:</strong> <code>localStorage</code> yalnızca <code>string</code> kabul eder; nesne ve dizileri mutlaka <code>JSON.stringify</code> ile metne çevirerek yaz.",
      "theoryCode": "const ayar = { tema: 'koyu' };\nlocalStorage.setItem('ayarlar', JSON.stringify(ayar));\nsetTimeout(() => console.log('Kaydedildi!'), 500);",
      "task": "1. Bir nesneyi JSON formatına çevirip <code>localStorage</code> içine kaydedin.<br>2. <code>setTimeout</code> ile zamanlanmış mesaj yazdırın.",
      "expectedOutput": "[LocalStorage] 'ayarlar' = '{\"tema\":\"koyu\"}' kaydedildi.\n[Zamanlayıcı] 500ms çalıştırıldı\nKaydedildi!",
      "quiz": {
        "question": "localStorage.setItem('u', { id: 1 }); sonrası JSON.parse gerekmeden nesneye neden ulaşılamaz?",
        "options": [
          "localStorage sayı içeren nesneleri reddeder",
          "setItem metodu nesneyi otomatik şifreler",
          "localStorage her veriyi string yaptığı için '[object Object]' yazar",
          "id anahtarı tarayıcı için ayrılmış kelimedir"
        ],
        "correctIndex": 2
      },
      "initialCode": "const ayar = { tema: 'koyu' };\n// GÖREV: Ayarı JSON metni olarak tarayıcı yerel belleğine kaydedin ve zamanlayıcıyla mesaj yazdırın.\n",
      "mustInclude": [
        "localStorage",
        "json",
        "setTimeout"
      ],
      "errorMsg": "Veriyi JSON'a çevirme, yerel tarayıcı belleğine yazma ve zamanlayıcı çağırma adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 30,
      "lang": "JavaScript",
      "unit": 3,
      "title": "30. MİNİ PROJE: Kalıcı Hafızalı İnteraktif Görev Listesi",
      "desc": "DOM olayları, dinamik liste ve kalıcı tarayıcı belleği entegrasyonu.",
      "theory": "Müthiş! DOM seçimi, olay dinleme, dinamik öğe üretme ve yerel depolama konularıyla 3. Bölümü tamamladın.<br><br>Şimdi hem canlı önizleme sahnesinde çalışan hem veriyi kalıcı kaydeden bir görev modülü yaz: Sahnedeki giriş kutusundan (<code>#gorev-input</code>) değeri al, ekleme düğmesine tıklama olayı bağla, boş olmayan görev metnini hem yeni liste öğesi olarak kapsayıcıya tak hem dizide biriktirip tarayıcı belleğine yaz.<br><br><strong>Dikkat:</strong> Giriş değeri boşluk içeriyorsa temizleyip boş değer eklenmesini engellemek iyi bir korumadır.",
      "theoryCode": "// İpucu: Ekle düğmesine tıklama olayı bağlayın; giriş değerini okuyup yeni liste düğümü üretin, kapsayıcıya bağlayın ve diziyi metin formatına çevirip tarayıcı belleğine yazın.",
      "quiz": {
        "question": "Todo uygulamasında liste elemanlarını sayfadan silmeden tümünü temizlemek ve hafızayı sıfırlamak için hangisi gerekir?",
        "options": [
          "Kapsayıcının innerHTML'ini boşaltıp localStorage'ı güncellemek",
          "Sadece input.value değerini null yapmak",
          "Her li elementine yeni bir addEventListener eklemek",
          "JSON.stringify ile sayfadaki HTML'i dondurmak"
        ],
        "correctIndex": 0
      },
      "initialCode": "const input = document.getElementById('gorev-input');\nconst btn = document.getElementById('ekle-btn');\nconst liste = document.getElementById('gorev-listesi');\nconst gorevler = [];\n// GÖREV: Tıklamada input değerini okuyup yeni <li> ile listeye ekleyin, gorevler dizisine kaydedip tarayıcı belleğine yazın.\n",
      "mustInclude": [
        "addEventListener",
        "createElement",
        "appendChild",
        "localStorage",
        "JSON"
      ],
      "errorMsg": "Görev yöneticisinde olay dinleyiciyi, yeni liste düğümü üretip bağlamayı ve tarayıcı belleğine metin olarak kaydetmeyi kontrol edin.",
      "isMiniProject": true,
      "task": "1. Ekle düğmesine tıklama olayı tanımlayıp giriş kutusundaki değeri okuyun.<br>2. Yeni liste öğesi düğümü oluşturup metnini doldurduktan sonra liste kapsayıcısının içine takın.<br>3. Öğeyi diziye ekleyip metin formatına dönüştürerek tarayıcı hafızasına kalıcı yazın.",
      "expectedOutput": "Olay dinleyicisi bağlanır, liste öğesi DOM'a eklenir ve liste belleğe kaydedilir."
    },
    {
      "id": 31,
      "lang": "JavaScript",
      "unit": 4,
      "title": "31. Hata Yönetimi: try, catch & throw",
      "desc": "Bozuk JSON veya ağ hatalarında uygulamanın çökmesini önleme.",
      "theory": "Kullanıcı hatalı bir veri gönderirse veya sunucudan bozuk bir metin dönerse JavaScript kodu o satırda kilitlenir ve sayfanın geri kalan tüm butonları çalışmaz hâle gelir.<br><br>Bunu önlemek için riskli kodu <code>try { ... }</code> bloğu içine alırız. İçeride hata fırlarsa program çökmez, akış hemen <code>catch (err) { ... }</code> bloğuna atlar; orada <code>err.name</code> ve <code>err.message</code> bilgilerini okuruz. İstersek <code>throw new Error('Mesaj')</code> ile kendimiz de hata üretebiliriz.<br><br><strong>Dikkat:</strong> <code>catch</code> içini asla sessizce boş bırakma; hatayı konsola veya kullanıcıya bildir.",
      "theoryCode": "try {\n  const veri = JSON.parse('{bozuk_json}');\n  console.log(veri);\n} catch (err) {\n  console.log('Hata güvenle yakalandı:', err.name);\n}",
      "task": "1. <code>try { ... } catch (err) { ... }</code> bloğu kurun.<br>2. İçine bilinçli bir hata tetikleyip <code>catch</code> içinde yakalandığını konsola yazdırın.",
      "expectedOutput": "Hata güvenle yakalandı: SyntaxError",
      "quiz": {
        "question": "try { JSON.parse('bozuk'); console.log('A'); } catch (e) { console.log('B'); } kodu ne yazdırır?",
        "options": [
          "A",
          "A ardından B",
          "Program çöküp durur",
          "B"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: Bozuk bir JSON ayrıştırma işlemini hata yakalama bloğuyla koruyup hata türünü konsola yazdırın.\n",
      "mustInclude": [
        "try",
        "catch",
        "console.log"
      ],
      "errorMsg": "Hata koruma ve yakalama bloklarının konsol çıktısıyla birlikte kurulduğundan emin olun.",
      "isMiniProject": false
    },
    {
      "id": 32,
      "lang": "JavaScript",
      "unit": 4,
      "title": "32. Kapsam (Scope) & Closure (Kapanış) Mantığı",
      "desc": "İç fonksiyonların kendi özel state değişkenini hatırlaması.",
      "theory": "Değişkenlerin nerelerden erişilebildiğine <strong>Kapsam (Scope)</strong> denir: fonksiyon içinde <code>let/const</code> ile açılan değişkene dışarıdan ulaşılamaz. Ancak JavaScript'in sihirli bir yeteneği vardır.<br><br>Bir iç fonksiyon, kendisini doğuran dış fonksiyon işini bitirip kapansa bile dış kapsamdaki değişkeni (ör. <code>let sayi = 0;</code>) sırt çantasında saklayıp hatırlamaya devam eder! Buna <strong>Closure (Kapanış)</strong> denir ve sayacı dış müdahaleye kapalı private tutar.<br><br><strong>Dikkat:</strong> <code>sayacUret()</code> her çağrıldığında sıfırdan yepyeni bağımsız bir çanta/sayaç üretir.",
      "theoryCode": "function sayacUret() {\n  let sayi = 0;\n  return function() {\n    sayi += 1;\n    return sayi;\n  };\n}\nconst artir = sayacUret();\nconsole.log(artir(), artir());",
      "task": "1. İçinde yerel <code>let</code> sayacı olan ve iç fonksiyon döndüren bir üretici fonksiyon yazın.<br>2. İki kez çağırıp değerin arttığını konsolda görün.",
      "expectedOutput": "1 2",
      "quiz": {
        "question": "function f() { let c = 5; return () => ++c; } const x = f(); console.log(x(), x()); ne basar?",
        "options": [
          "6 6",
          "6 7",
          "5 6",
          "5 5"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Yerel bir sayaç değişkenini koruyup artıran closure fonksiyonu yazın ve 2 kez çağırıp yazdırın.\n",
      "mustInclude": [
        "function",
        "let",
        "return",
        "console.log"
      ],
      "errorMsg": "Üretici fonksiyon, değişebilen yerel sayaç, fonksiyon döndürme ve çıktı adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 33,
      "lang": "JavaScript",
      "unit": 4,
      "title": "33. Asenkron Mantık & Promise Yapısı",
      "desc": "Gelecekte tamamlanacak işlemleri Promise ile modelleme.",
      "theory": "Sunucudan veri çekmek 1–2 saniye sürer; JS tüm siteyi dondurup beklemek yerine işi arkada başlatıp sonucu temsil eden bir söz kâğıdı verir: buna <strong>Promise</strong> denir.<br><br><code>new Promise((resolve, reject) => ...)</code> üç durumda olabilir: bekliyor (pending), başarıyla çözüldü (<code>resolve</code>) veya reddedildi (<code>reject</code>). Başarı sonucunu yakalamak için arkasına <code>.then(cevap => ...)</code>, hata için <code>.catch(...)</code> eklenir.<br><br><strong>Dikkat:</strong> Asenkron bir sonucun değerini normal senkron satırda doğrudan okuyamazsın; ancak <code>.then</code> veya sonraki dersteki <code>await</code> ile alırsın.",
      "theoryCode": "const soz = new Promise((resolve) => {\n  resolve('Veri Hazır!');\n});\nsoz.then(cevap => console.log(cevap));",
      "task": "1. <code>new Promise</code> ile çözümlenen bir söz oluşturun.<br>2. <code>.then()</code> ile gelen sonucu konsola yazdırın.",
      "expectedOutput": "Veri Hazır!",
      "quiz": {
        "question": "Bir Promise başarılı sonuçla tamamlandığında sonucu yakalayan ve reddedildiğinde çalışan metot ikilisi nedir?",
        "options": [
          ".await() ve .try()",
          ".resolve() ve .reject()",
          ".then() ve .catch()",
          ".done() ve .fail()"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Başarıyla çözümlenen bir asenkron işlem sözü oluşturup sonucunu zincirle yakalayarak yazdırın.\n",
      "mustInclude": [
        "Promise",
        "console.log"
      ],
      "errorMsg": "Asenkron söz nesnesi oluşturma ve sonucu konsola yazdırma adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 34,
      "lang": "JavaScript",
      "unit": 4,
      "title": "34. Modern async / await Fonksiyonları",
      "desc": "Asenkron kodları senkron kadar sade okunaklı yazma.",
      "theory": "İç içe onlarca <code>.then().then()</code> yazmak kodu karmaşıklaştırır. Modern ES2017 ile gelen <strong><code>async / await</code></strong> sözdizimi asenkron kodu yukarıdan aşağı düz senkron kod kadar okunaklı kılar.<br><br>Fonksiyonun başına <code>async</code> eklediğinde içeride Promise döndüren her işlemin önüne <code>await</code> koyarak sonucu doğrudan değişkene alırsın. Hataları yakalamak için ise etrafına klasik <code>try / catch</code> sarılır.<br><br><strong>Dikkat:</strong> <code>await</code> yalnızca <code>async</code> işaretli fonksiyonun içinde kullanılabilir (aksi hâlde <code>SyntaxError</code> verir) ve <code>async</code> fonksiyon her zaman Promise döndürür.",
      "theoryCode": "async function profilGetir() {\n  try {\n    const mesaj = await Promise.resolve('Profil Yüklendi');\n    console.log(mesaj);\n  } catch (err) {\n    console.log(err.message);\n  }\n}\nprofilGetir();",
      "task": "1. Bir <code>async</code> fonksiyon ve içinde <code>try / catch</code> bloğu kurun.<br>2. <code>await</code> ile sonucu bekleyip konsola yazdırın.",
      "expectedOutput": "Profil Yüklendi",
      "quiz": {
        "question": "async function test() { return 42; } fonksiyonu çağrıldığında console.log(typeof test()) ne tür döndürür?",
        "options": [
          "object (Promise nesnesi döner)",
          "number",
          "undefined",
          "function"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Hata yakalama bloğu içeren bir asenkron fonksiyon yazıp await ile sonucu alarak konsola yazdırın.\n",
      "mustInclude": [
        "async",
        "await",
        "try",
        "console.log"
      ],
      "errorMsg": "Asenkron fonksiyon bildirimi, bekleme ifadesi, hata yakalama bloğu ve çıktı komutunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 35,
      "lang": "JavaScript",
      "unit": 4,
      "title": "35. API'den Veri Çekme: fetch (GET)",
      "desc": "Backend sunucusundan JSON verisi alıp kullanma.",
      "theory": "Gerçek web projelerinde hava durumu, ürün listesi veya kullanıcı profili sunucudan <strong><code>fetch()</code></strong> API'si ile çekilir.<br><br>İki aşamalıdır: 1) <code>const res = await fetch('/api/kullanici');</code> sunucudan ham HTTP yanıtını alır. 2) <code>const data = await res.json();</code> gelen ham gövdeyi gerçek JavaScript nesnesine çözer!<br><br><strong>Dikkat:</strong> En sık yapılan hata ikinci adımı unutmaktır — <code>res.json()</code> da asenkron bir işlem olduğu için başına mutlaka ikinci kez <code>await</code> konulmalıdır!",
      "theoryCode": "async function kullaniciYukle() {\n  const res = await fetch('/api/kullanici');\n  const data = await res.json();\n  console.log('Kullanıcı:', data.ad, 'Durum:', data.durum);\n}\nkullaniciYukle();",
      "task": "1. <code>async</code> bir fonksiyon içinde <code>await fetch('/api/kullanici')</code> çağrısı yapın.<br>2. Yanıtı <code>.json()</code> ile ayrıştırıp konsola yazdırın.",
      "expectedOutput": "[Fetch] GET /api/kullanici -> 200 OK\nKullanıcı: COD+ Öğrenci Durum: Aktif",
      "quiz": {
        "question": "await fetch('/api/veri') satırında neden doğrudan JSON verisine değil res.json() beklenerek erişilir?",
        "options": [
          "fetch sunucudan yalnızca HTML tablosu döndürdüğü için",
          "res.json() veriyi localStorage içine yazdığı için",
          "İlk istek güvenlik gereği veriyi şifreli bıraktığı için",
          "İlk await HTTP başlığını, ikinci await gövde akışını çözdüğü için"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: API uç noktasından veri çekip JSON olarak ayrıştırarak kullanıcı bilgisini konsola yazdırın.\n",
      "mustInclude": [
        "async",
        "await",
        "fetch",
        "console.log"
      ],
      "errorMsg": "Asenkron fonksiyon içinde ağ isteği çağrısı ve bekleme akışıyla konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 36,
      "lang": "JavaScript",
      "unit": 4,
      "title": "36. Sunucuya Veri Gönderme (fetch POST)",
      "desc": "Form verilerini backend'e JSON gövdesiyle gönderme.",
      "theory": "Sadece veri okumak (<code>GET</code>) yetmez; kullanıcı yeni kayıt oluşturduğunda veya yorum gönderdiğinde sunucuya veri yollamamız gerekir.<br><br>Bunun için <code>fetch(url, ayarlar)</code> ikinci parametresinde <code>method: 'POST'</code>, verinin JSON olduğunu bildiren <code>headers: { 'Content-Type': 'application/json' }</code> ve <code>body: JSON.stringify({ ad: 'Ada' })</code> gönderilir.<br><br><strong>Dikkat:</strong> <code>body</code> içine JS nesnesi ham olarak verilemez; ağ üzerinden yalnızca metin aktığı için metne çevirmek şarttır.",
      "theoryCode": "async function kayitGonder() {\n  const res = await fetch('/api/kayit', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ ad: 'Ada' })\n  });\n  const yanit = await res.json();\n  console.log('Sunucu Metodu:', yanit.metod);\n}\nkayitGonder();",
      "task": "1. <code>fetch</code> isteğini <code>method: 'POST'</code> ve <code>JSON.stringify(...)</code> gövdesiyle kurun.<br>2. Dönen yanıtı konsola yazdırın.",
      "expectedOutput": "[Fetch] POST /api/kayit -> 200 OK\nSunucu Metodu: POST",
      "quiz": {
        "question": "fetch('/api/kayit', { method: 'POST', body: ... }) isteğinde body alanı neden JSON.stringify() ile sarılır?",
        "options": [
          "Sunucunun GET isteğine dönüşmesini önlemek için",
          "HTTP istek gövdesi ham JS nesnesi yerine metin (JSON) beklediği için",
          "Tarayıcının CORS kontrolünü tamamen kapatmak için",
          "İsteğin senkron biçimde çalışmasını zorlamak için"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: Sunucuya POST yöntemi ve JSON gövdesiyle veri gönderip yanıtı konsola yazdırın.\n",
      "mustInclude": [
        "async",
        "await",
        "fetch",
        "json",
        "console.log"
      ],
      "errorMsg": "Asenkron ağ isteği, JSON gövde dönüşümü ve konsol çıktısı adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 37,
      "lang": "JavaScript",
      "unit": 4,
      "title": "37. ES6 Sınıfları (class & constructor)",
      "desc": "Nesne yönelimli şablonlar ve metotlar tanımlama.",
      "theory": "Aynı yapıda 100 öğrenci veya 50 sipariş kartı üretirken her seferinde manuel nesne yazmak yerine ES6 <strong>Sınıf (<code>class</code>)</strong> şablonu kurulur.<br><br>Nesne <code>new Ogrenci('Ada', 250)</code> komutuyla doğduğu anda otomatik çalışan özel başlangıç metoduna <code>constructor(ad, puan)</code> denir. İçeride <code>this.ad = ad;</code> diyerek veriyi o nesneye bağlar, altına da ortak metotlar yazarız.<br><br><strong>Dikkat:</strong> Sınıflar klasik fonksiyonlar gibi yukarı taşınmaz (hoisting olmaz); önce <code>class</code> tanımla, sonra <code>new</code> ile üret!",
      "theoryCode": "class Ogrenci {\n  constructor(ad, puan) {\n    this.ad = ad;\n    this.puan = puan;\n  }\n  ozet() { return `${this.ad}: ${this.puan} XP`; }\n}\nconst o1 = new Ogrenci('Ada', 250);\nconsole.log(o1.ozet());",
      "task": "1. Kurucu metot ve en az bir davranış metodu içeren bir <code>class</code> yazın.<br>2. <code>new</code> ile nesne türetip sonucunu konsola yazdırın.",
      "expectedOutput": "Ada: 250 XP",
      "quiz": {
        "question": "class Uye { constructor(ad) { this.ad = ad; } } const u = new Uye('Ece'); u.ad nedir?",
        "options": [
          "'Ece'",
          "undefined",
          "'Uye'",
          "TypeError verir"
        ],
        "correctIndex": 0
      },
      "initialCode": "// GÖREV: Kurucusu ve metodu olan bir sınıf tanımlayın; nesne üretip metodunu konsola yazdırın.\n",
      "mustInclude": [
        "class",
        "constructor",
        "console.log"
      ],
      "errorMsg": "Sınıf tanımı, kurucu metot ve konsol çıktı adımlarının eksiksiz olduğunu kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 38,
      "lang": "JavaScript",
      "unit": 4,
      "title": "38. Kalıtım (extends & super)",
      "desc": "Ortak sınıf özelliklerini alt sınıflara aktarma.",
      "theory": "Hem Öğrenci hem Mentor sınıflarında ortak <code>ad</code> alanı varsa aynı kodu tekrar yazmak yerine ortak özellikleri ata sınıfa (<code>Kullanici</code>) koyup <code>class Mentor extends Kullanici</code> diyerek miras alırız.<br><br>Alt sınıf kendi <code>constructor</code>'ını yazıyorsa, üst sınıfın kurucusunu tetiklemek ve <code>this</code> bağlamını açmak için en üst satırda mutlaka <strong><code>super(ad);</code></strong> çağrılmalıdır.<br><br><strong>Dikkat:</strong> <code>super()</code> çağrılmadan önce <code>this.alan = ...</code> yazmaya çalışırsan JavaScript <code>ReferenceError</code> fırlatır!",
      "theoryCode": "class Kullanici {\n  constructor(ad) { this.ad = ad; }\n}\nclass Mentor extends Kullanici {\n  constructor(ad, alan) {\n    super(ad);\n    this.alan = alan;\n  }\n}\nconst m = new Mentor('Can', 'Web');\nconsole.log(m.ad, m.alan);",
      "task": "1. Üst sınıftan miras alan <code>extends</code> ile bir alt sınıf kurun.<br>2. Kurucuda <code>super(...)</code> çağrısı yapıp alt sınıf nesnesini yazdırın.",
      "expectedOutput": "Can Web",
      "quiz": {
        "question": "class Alt extends Ust { constructor(a) { this.a = a; super(a); } } kodu neden ReferenceError fırlatır?",
        "options": [
          "Alt sınıf içinde constructor tanımlanamaz",
          "extends yerine implements kullanılmalıdır",
          "super() çağrılmadan önce 'this' kullanılamaz",
          "this.a yerine Ust.a yazılmalıdır"
        ],
        "correctIndex": 2
      },
      "initialCode": "class Kullanici { constructor(ad) { this.ad = ad; } }\n// GÖREV: Kullanici sınıfından miras alan bir alt sınıf ve üst kurucu çağrısı yazıp konsola basın.\n",
      "mustInclude": [
        "class",
        "extends",
        "super",
        "console.log"
      ],
      "errorMsg": "Alt sınıf kalıtımı, üst kurucu çağrısı ve konsol çıktı adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 39,
      "lang": "JavaScript",
      "unit": 4,
      "title": "39. State + Render Mimari Deseni (COD+ Yaklaşımı)",
      "desc": "Veriyi tek merkezde tutup arayüzü bu veriden otomatik çizme.",
      "theory": "Şimdi COD+ gibi modern web uygulamalarının kalbindeki mimari sırrı öğreniyoruz: <strong>State + Render Deseni!</strong> Doğrudan dağınık DOM parçalarını yama yapar gibi değiştirmek yerine, veriyi tek bir <code>state</code> nesnesinde tutarız.<br><br>Ardından <code>render()</code> fonksiyonu o anki <code>state</code> verisini okuyup ekranı sıfırdan tek seferde <code>innerHTML</code> ile çizer. Veri her güncellendiğinde sadece <code>render()</code> çağrılır ve arayüz ile veri daima %100 senkron kalır.<br><br><strong>Dikkat:</strong> Tek bir merkezî durum tutmak karmaşık ekran senkronizasyon hatalarını kökten yok eder.",
      "theoryCode": "const state = { gorevler: ['HTML', 'CSS', 'JS'] };\nfunction render() {\n  const alan = document.getElementById('liste');\n  alan.innerHTML = state.gorevler.map(g => `<li>${g}</li>`).join('');\n  console.log('Render edildi:', alan.innerHTML);\n}\nrender();",
      "task": "1. Bir <code>state</code> verisi tanımlayın ve onu HTML dizisine dönüştürüp <code>innerHTML</code> içine basan bir <code>render()</code> fonksiyonu yazın.<br>2. Çıktıyı konsolda gözlemleyin.",
      "expectedOutput": "Render edildi: <li>HTML</li><li>CSS</li><li>JS</li>",
      "quiz": {
        "question": "State + Render mimarisinde ekrana yeni bir görev eklendiğinde arayüzün güncellenmesi nasıl sağlanır?",
        "options": [
          "Sayfa konumundan HTML etiketi elle kopyalanıp yapıştırılır",
          "Tarayıcı F5 ile yenilenip localStorage sıfırlanır",
          "Her satır için ayrı bir setInterval zamanlayıcısı açılır",
          "state verisi güncellenip render() tek merkezden yeniden çağrılır"
        ],
        "correctIndex": 3
      },
      "initialCode": "const state = { gorevler: ['HTML', 'CSS', 'JS'] };\n// GÖREV: Veriyi kapsayıcının HTML içeriğine işleyen bir çizim fonksiyonu yazıp çağırarak konsola yazdırın.\n",
      "mustInclude": [
        "const",
        "function",
        "innerHTML",
        "console.log"
      ],
      "errorMsg": "Sabit state verisi, çizim fonksiyonu, HTML içerik güncelleme ve çıktı adımlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 40,
      "lang": "JavaScript",
      "unit": 4,
      "title": "40. MİNİ PROJE: Asenkron API Veri Kartı & Önbellek Motoru",
      "desc": "Hata korumalı async/await ağ isteği, canlı DOM kartı ve önbellek.",
      "theory": "Tebrikler! Temel, DOM ve Asenkron JavaScript yolculuğunun zirvesine ulaştın.<br><br>Bu projede sunucudan asenkron kullanıcı verisini çekip hata bloğuyla koruyacağız; dönen veriyi yeni bir sayfa düğümü olarak canlı sahnedeki kapsayıcıya bağlayacak ve aynı veriyi tarayıcı belleğine kalıcı kaydedeceğiz. Hem canlı DOM çıktısını hem konsol onayını üret.<br><br><strong>Dikkat:</strong> Asenkron işlem akışı içinde ağ isteği beklenmeden alt satıra geçilmemesine dikkat et.",
      "theoryCode": "// İpucu: Zaman uyumsuz ana görev içinde hata yakalama bloğu açarak sunucudan veriyi çekip çözümleyin; gelen bilgiyi yeni DOM öğesiyle listeye bağlayın ve belleğe yazın.",
      "quiz": {
        "question": "Async API çağrısında yükleme hatası yaşansa bile uygulamanın kilitlenmemesi için ne yapılmalıdır?",
        "options": [
          "await anahtar kelimesini kaldırıp kodu senkron koşturmak",
          "await fetch çağrısını try / catch içine alıp catch dalında kullanıcıyı bilgilendirmek",
          "Dönen yanıtı önce localStorage'dan silip sonra JSON.parse etmek",
          "document.createElement çağrısını sadece catch içine yazmak"
        ],
        "correctIndex": 1
      },
      "initialCode": "const liste = document.getElementById('gorev-listesi');\n// GÖREV: /api/kullanici adresinden veriyi asenkron ve hata koruma altında çekip <li> oluşturun, #gorev-listesi'ne bağlayın ve 'kullanici' anahtarıyla belleğe kaydedin.\n",
      "mustInclude": [
        "async",
        "await",
        "fetch",
        "try",
        "catch",
        "createElement",
        "localStorage"
      ],
      "errorMsg": "Final akışında zaman uyumsuz bekleme, ağ isteği, hata koruma bloğu, dinamik DOM kartı ve yerel depolamayı kontrol edin.",
      "isMiniProject": true,
      "task": "1. Zaman uyumsuz ve hata yakalama korumalı bir fonksiyon içinde <code>/api/kullanici</code> adresine istek atıp veriyi çözün.<br>2. Gelen kullanıcı adıyla yeni bir <code>&lt;li&gt;</code> öğesi yaratıp liste kapsayıcısına ekleyin.<br>3. Veriyi metin olarak tarayıcı hafızasına yazıp sonucu konsolda onaylayın.",
      "expectedOutput": "API isteği başarıyla tamamlanır, DOM öğesi üretilir ve veri belleğe kaydedilir."
    },
    {
      "id": 41,
      "lang": "JavaScript",
      "unit": 5,
      "title": "41. Güvenli Erişim: Optional Chaining (?.) & Nullish (??)",
      "desc": "Eksik nesne alanlarında uygulamanın çökmesini tek operatörle önleme.",
      "theory": "API'lerden gelen kullanıcı verisinde bazen <code>profil</code> alt nesnesi hiç bulunmaz. Doğrudan <code>kullanici.profil.sehir</code> okursan JavaScript <code>TypeError: Cannot read properties of undefined</code> fırlatıp uygulamayı bozar!<br><br>İşte soru işareti-nokta (<strong>Optional Chaining: <code>?.</code></strong>) burada devreye girer: <code>kullanici?.profil?.sehir</code> soldaki parça boşsa çökmez, sessizce <code>undefined</code> verir. Arkasına eklenen çift soru işareti (<strong>Nullish Coalescing: <code>??</code></strong>) ise değer <code>null</code> veya <code>undefined</code> ise sağdaki yedeği döndürür.<br><br><strong>Dikkat:</strong> <code>||</code> operatörü <code>0</code> ve <code>''</code> değerlerini de yedekle ezerken, <code>??</code> yalnızca <code>null</code> ve <code>undefined</code> durumunda devreye girer!",
      "theoryCode": "const kullanici = { ad: 'Ada' };\nconst sehir = kullanici?.profil?.sehir ?? 'Belirtilmedi';\nconsole.log(sehir);",
      "task": "1. İçinde <code>profil</code> bulunmayan kullanıcı nesnesinin şehrine <code>?.</code> ile güvenle ulaşın.<br>2. Eksik durumda <code>??</code> ile <code>'Belirtilmedi'</code> yedeğini atayıp yazdırın.",
      "expectedOutput": "Belirtilmedi",
      "quiz": {
        "question": "const cfg = { tema: '' }; console.log(cfg.tema ?? 'acik', cfg.tema || 'acik'); ne yazdırır?",
        "options": [
          "' acik' (boş metinde ?? korur, || ezer)",
          "acik acik",
          "'' ''",
          "acik ''"
        ],
        "correctIndex": 0
      },
      "initialCode": "const kullanici = { ad: 'Ada' };\n// GÖREV: Güvenli zincirleme (?.) ve boş yedekleme (??) ile şehir değerini ('Belirtilmedi') yazdırın.\n",
      "mustInclude": [
        "?.",
        "??",
        "console.log"
      ],
      "errorMsg": "Güvenli zincirleme erişimini, boş değer yedeğini ve yazdırma çağrısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 42,
      "lang": "JavaScript",
      "unit": 5,
      "title": "42. Modern Koleksiyonlar: Set & Map",
      "desc": "Tekrarsız etiket kümesi ve her türden anahtar kabul eden hızlı harita.",
      "theory": "Bir haberin etiketlerinde aynı etiketin iki kez eklenmesini engellemek için dizi yerine <code>new Set(...)</code> kullanılır: <strong>Set</strong> otomatik olarak yalnızca benzersiz öğeleri saklar ve eleman sayısını <code>.size</code> ile verir.<br><br>İkinci modern koleksiyonumuz <code>new Map()</code> ise normal nesneye benzer ama anahtar olarak sayı hatta nesne bile kabul eder; <code>.set(anahtar, deger)</code> ile yazar, <code>.get(anahtar)</code> ile O(1) hızda okursun.<br><br><strong>Dikkat:</strong> Dizi uzunluğu <code>.length</code> iken, Set ve Map koleksiyonlarının boyutu <code>.size</code> özelliğiyle okunur!",
      "theoryCode": "const etiketler = new Set(['JS', 'Web', 'JS']);\nconst puanlar = new Map();\npuanlar.set('Ada', 95);\nconsole.log(etiketler.size, puanlar.get('Ada'));",
      "task": "1. Tekrarlı öğeler içeren bir <code>new Set(...)</code> ve bir <code>new Map()</code> oluşturun.<br>2. Küme boyutunu ve haritadan okunan puanı yan yana yazdırın.",
      "expectedOutput": "2 95",
      "quiz": {
        "question": "const s = new Set([10, 20, 20, 30]); s.add(10); console.log(s.size); ne yazdırır?",
        "options": [
          "5",
          "4",
          "3",
          "undefined"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Tekrarlı öğeleri eleyen bir Set (size=2) ve Ada->95 tutan Map oluşturup '2 95' yazdırın.\n",
      "mustInclude": [
        "new Set",
        "new Map",
        "console.log"
      ],
      "errorMsg": "Tekrarsız küme ve anahtar-değer haritası koleksiyonlarıyla konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 43,
      "lang": "JavaScript",
      "unit": 5,
      "title": "43. Dizi Sıralama (sort), some & every",
      "desc": "Sayısal sıralama tuzağını aşma ve tek satırlık koşul taramaları.",
      "theory": "JavaScript'te <code>[10, 2].sort()</code> yazdığında JS sayıları metin gibi alfabetik sıralayıp <code>[10, 2]</code> bırakır! Sayısal sıralama için mutlaka karşılaştırma kuralı verilir: büyükten küçüğe <code>[...dizi].sort((a, b) => b - a)</code> (yayma ile kopyalayarak orijinali koruruz!).<br><br>Ayrıca kontrol amaçlı iki çok pratik metot vardır: <code>.some(...)</code> en az bir eleman şartı sağlıyorsa <code>true</code> döner; <code>.every(...)</code> ise listedeki <strong>her</strong> eleman şartı sağlıyorsa <code>true</code> döner.<br><br><strong>Dikkat:</strong> <code>.sort()</code> orijinal diziyi yerinde değiştirir; bu yüzden kopya <code>[...dizi].sort(...)</code> almak güvenli alışkanlıktır.",
      "theoryCode": "const notlar = [70, 95, 45];\nconst sirali = [...notlar].sort((a, b) => b - a);\nconsole.log(sirali, notlar.some(n => n >= 90), notlar.every(n => n >= 50));",
      "task": "1. Verilen dizinin kopyasını <code>sort((a, b) => b - a)</code> ile büyükten küçüğe sıralayın.<br>2. 90 üstü var mı (<code>some</code>) ve hepsi 50 üstü mü (<code>every</code>) sonuçlarıyla birlikte yazdırın.",
      "expectedOutput": "[95,70,45] true false",
      "quiz": {
        "question": "console.log([5, 12, 2].sort()); kodu karşılaştırma fonksiyonu verilmediği için ne yazdırır?",
        "options": [
          "[2,5,12]",
          "[12,2,5]",
          "[12,5,2]",
          "TypeError verir"
        ],
        "correctIndex": 1
      },
      "initialCode": "const notlar = [70, 95, 45];\n// GÖREV: Büyükten küçüğe sıralı kopyayı, some(>=90) ve every(>=50) sonuçlarını yazdırın.\n",
      "mustInclude": [
        "sort",
        "some",
        "every",
        "console.log"
      ],
      "errorMsg": "Sıralama karşılaştırması ile kısmi ve tam liste doğrulama metotlarını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 44,
      "lang": "JavaScript",
      "unit": 5,
      "title": "44. Tarih (Date) & Sayı/Para Biçimlendirme",
      "desc": "Fatura tarihi yılını alma ve ondalık hassasiyetini sabitleme.",
      "theory": "E-ticaret sepetinde <code>0.1 + 0.2</code> sonucu <code>0.30000000000000004</code> çıktığında kullanıcıya doğrudan basılmaz; fiyat etiketleri için <code>fiyat.toFixed(2)</code> kullanılarak virgülden sonra tam 2 basamak (<code>'149.90'</code>) garanti edilir.<br><br>Tarih/saat işleri için <code>new Date(2026, 0, 15)</code> kullanılır ve <code>.getFullYear()</code> ile tam yıl alınır.<br><br><strong>Dikkat:</strong> JavaScript'te aylar 0'dan başlar (0 = Ocak, 11 = Aralık) ve <code>.toFixed(2)</code> sayı değil biçimlenmiş <code>string</code> döndürür!",
      "theoryCode": "const tarih = new Date(2026, 0, 15);\nconst tutar = 149.9;\nconsole.log(`${tarih.getFullYear()} ${tutar.toFixed(2)} TL`);",
      "task": "1. Verilen tarih nesnesinin tam yılını <code>getFullYear()</code> ile alın.<br>2. Tutarı <code>toFixed(2)</code> ile iki ondalık basamağa sabitleyip <code>2026 149.90 TL</code> yazdırın.",
      "expectedOutput": "2026 149.90 TL",
      "quiz": {
        "question": "const p = 19.5; console.log(typeof p.toFixed(2), p.toFixed(2)); kodu ne yazdırır?",
        "options": [
          "number 19.5",
          "number 19.50",
          "string 19.5",
          "string 19.50"
        ],
        "correctIndex": 3
      },
      "initialCode": "const tarih = new Date(2026, 0, 15);\nconst tutar = 149.9;\n// GÖREV: Yılı ve iki basamaklı tutarı '2026 149.90 TL' biçiminde konsola yazdırın.\n",
      "mustInclude": [
        "template",
        "console.log"
      ],
      "errorMsg": "Yıl okuma, ondalık sabitleme ve şablon metin yazdırma adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 45,
      "lang": "JavaScript",
      "unit": 5,
      "title": "45. Event Delegation (Olay Yetkilendirme) & closest()",
      "desc": "Yüzlerce dinamik elemanı tek ortak dinleyiciyle verimli yönetme.",
      "theory": "Listede sonradan eklenen 100 tane Sil butonu varsa hepsine ayrı ayrı <code>addEventListener</code> bağlamak hem belleği şişirir hem yeni eklenen butonlarda çalışmaz!<br><br>Profesyonel çözüm <strong>Event Delegation (Olay Yetkilendirme)</strong> desenidir: Tek bir dinleyici doğrudan üst kapsayıcıya (<code>#kart-listesi</code>) bağlanır. İçeride <code>const btn = e.target.closest('button');</code> çağrılarak tıklanan hedefin gerçekten bir buton olup olmadığı kontrol edilir ve <code>btn.dataset.id</code> okunur.<br><br><strong>Dikkat:</strong> Dinamik oluşturulan öğelerin olaylarını yönetmek için üst kapsayıcıyı dinlemek altın kuraldır.",
      "theoryCode": "const liste = document.getElementById('kart-listesi');\nliste.addEventListener('click', (e) => {\n  const btn = e.target.closest('button');\n  if (btn) console.log('Seçilen ID:', btn.dataset.id);\n});",
      "task": "1. Üst kapsayıcı <code>#kart-listesi</code> üzerine tek bir <code>click</code> dinleyicisi bağlayın.<br>2. İçeride <code>e.target.closest('button')</code> ile tıklanan butonu bulup <code>dataset.id</code> bilgisini yazdırın.",
      "expectedOutput": "Seçilen ID: 1",
      "quiz": {
        "question": "Event Delegation deseninde kapsayıcıya bağlı tek dinleyicinin buton içindeki bir ikon tıklandığında bile butonu yakalamasını sağlayan metot nedir?",
        "options": [
          "e.target.closest('button')",
          "e.target.parentNode.find()",
          "document.getElementById('button')",
          "e.preventDefault()"
        ],
        "correctIndex": 0
      },
      "initialCode": "const liste = document.getElementById('kart-listesi');\n// GÖREV: #kart-listesi üzerine click dinleyicisi koyup closest('button') ve dataset.id ile 'Seçilen ID: ...' yazdırın.\n",
      "mustInclude": [
        "addEventListener",
        "closest",
        "console.log"
      ],
      "errorMsg": "Ortak kapsayıcı olay dinleyicisini, üst öğe eşleştirme metodunu ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 46,
      "lang": "JavaScript",
      "unit": 5,
      "title": "46. Canlı Arama & Anlık Liste Filtreleme (input Olayı)",
      "desc": "Kullanıcı her harf yazdığında sonuç listesini anlık güncelleyen arama.",
      "theory": "Kullanıcı arama kutusuna harf bastığı anda sayfa yenilenmeden listeyi daraltmak için formun gönderilmesini beklemeyiz; input kutusunun <strong><code>'input'</code></strong> olayını dinleriz!<br><br>Her harf girişinde arama metnini <code>.toLowerCase()</code> ile küçültüp dizideki öğeleri <code>.filter(k => k.toLowerCase().includes(q))</code> ile süzer ve eşleşen sonuçları DOM kapsayıcısına yazarız.<br><br><strong>Dikkat:</strong> Büyük/küçük harf yüzünden eşleşme kaçırmamak için hem aranan kelimeyi hem liste öğesini <code>toLowerCase()</code> yapmayı unutma.",
      "theoryCode": "const kurslar = ['HTML5', 'CSS3', 'JavaScript', 'JS DOM'];\nconst arama = document.getElementById('arama-input');\nconst liste = document.getElementById('sonuc-listesi');\narama.addEventListener('input', () => {\n  const q = arama.value.toLowerCase();\n  const eslesen = kurslar.filter(k => k.toLowerCase().includes(q));\n  liste.innerHTML = eslesen.map(k => `<li>${k}</li>`).join('');\n  console.log('Bulunan:', eslesen.length);\n});",
      "task": "1. <code>#arama-input</code> öğesine <code>'input'</code> olay dinleyicisi ekleyin.<br>2. Girilen ifadeye göre <code>kurslar</code> dizisini filtreleyip <code>#sonuc-listesi</code> içine yazın ve sayıyı loglayın.",
      "expectedOutput": "Bulunan: 0",
      "quiz": {
        "question": "Kullanıcı arama kutusuna her yeni karakter yazdığında (Enter'a basmadan) anında tetiklenen DOM olayı hangisidir?",
        "options": [
          "submit",
          "load",
          "input",
          "scroll"
        ],
        "correctIndex": 2
      },
      "initialCode": "const kurslar = ['HTML5', 'CSS3', 'JavaScript', 'JS DOM'];\nconst arama = document.getElementById('arama-input');\nconst liste = document.getElementById('sonuc-listesi');\n// GÖREV: 'input' olayında arama.value ile kurslar'ı filtreleyip #sonuc-listesi'ne basarak 'Bulunan: ...' yazdırın.\n",
      "mustInclude": [
        "addEventListener",
        "filter",
        "innerHTML",
        "console.log"
      ],
      "errorMsg": "Anlık girdi dinleyicisini, filtrelemeyi, DOM çizimini ve log adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 47,
      "lang": "JavaScript",
      "unit": 5,
      "title": "47. Paralel Asenkron İstekler: Promise.all()",
      "desc": "Bağımsız API çağrılarını tek tek beklemek yerine aynı anda başlatma.",
      "theory": "Bir kontrol paneli açılırken kullanıcı bilgisini ve skorunu iki ayrı API adresinden çekmemiz gerektiğinde arka arkaya iki <code>await fetch</code> yazmak toplam bekleme süresini iki katına çıkarır.<br><br>Birbirine bağlı olmayan bağımsız istekleri aynı anda fırlatıp tümünün tamamlanmasını tek seferde beklemek için <strong><code>Promise.all([...])</code></strong> ve dizi parçalama (<code>const [a, b] = await Promise.all([...])</code>) kullanılır.<br><br><strong>Dikkat:</strong> <code>Promise.all</code> içindeki isteklerden biri başarısız olursa tüm blok reddedilir; mutlaka <code>try/catch</code> ile koru.",
      "theoryCode": "async function panelYukle() {\n  const [uRes, pRes] = await Promise.all([\n    fetch('/api/kullanici'),\n    fetch('/api/puan')\n  ]);\n  const kullanici = await uRes.json();\n  console.log('Paralel:', kullanici.ad);\n}\npanelYukle();",
      "task": "1. İki <code>fetch</code> çağrısını <code>Promise.all([...])</code> ile aynı anda başlatıp bekleyin.<br>2. İlk yanıttan çözülen kullanıcı adını konsola yazdırın.",
      "expectedOutput": "Paralel: COD+ Öğrenci",
      "quiz": {
        "question": "2 saniye süren iki bağımsız API isteği await Promise.all([f1(), f2()]) ile çağrılırsa toplam bekleme süresi yaklaşık ne kadar sürer?",
        "options": [
          "~4 saniye (İstekler sırayla birbirini bekler)",
          "~0 saniye (await hiç bekleme yapmaz)",
          "~1 saniye (Her isteği yarıda keser)",
          "~2 saniye (İki istek aynı anda paralel koşar)"
        ],
        "correctIndex": 3
      },
      "initialCode": "// GÖREV: Promise.all ile /api/kullanici ve /api/puan isteklerini paralel bekleyip 'Paralel: COD+ Öğrenci' yazdırın.\n",
      "mustInclude": [
        "async",
        "await",
        "Promise.all",
        "fetch",
        "console.log"
      ],
      "errorMsg": "Zaman uyumsuz paralel birleştirme çağrısını, ağ isteklerini ve çıktı adımını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 48,
      "lang": "JavaScript",
      "unit": 5,
      "title": "48. Kalıcı CRUD Veri Deposu (JSON + LocalStorage Servisi)",
      "desc": "Tekrar kullanılabilir kaydet / yükle / sil depo katmanı tasarlama.",
      "theory": "Küçük uygulamalarda her yere dağınık <code>localStorage.setItem</code> yazmak yerine tüm veri okuma/yazma işini tek bir <strong>Depo (Repository)</strong> servisine toplarız.<br><br>Bu serviste <code>kaydet(anahtar, veri)</code> metodu veriyi metne dönüştürüp yazar; <code>yukle(anahtar)</code> ise hafızadan okur ve boşsa <code>?? '[]'</code> yedeğini kullanarak <code>JSON.parse</code> ile daima temiz bir dizi döndürür.<br><br><strong>Dikkat:</strong> Hafıza ilk kez boşken <code>localStorage.getItem(...)</code> <code>null</code> döndürür; doğrudan parse edip döngü kurarsan hata çıkar, her zaman boş dizi yedeği koy!",
      "theoryCode": "const depo = {\n  kaydet(k, veri) { localStorage.setItem(k, JSON.stringify(veri)); },\n  yukle(k) { return JSON.parse(localStorage.getItem(k) ?? '[]'); }\n};\ndepo.kaydet('notlar', ['JS', 'DOM']);\nconst liste = depo.yukle('notlar');\nconsole.log(liste.length, liste[0]);",
      "task": "1. <code>kaydet</code> ve <code>yukle</code> metotlarına sahip <code>depo</code> nesnesini kurun.<br>2. <code>['JS', 'DOM']</code> dizisini kaydedip geri yükleyerek uzunluğunu ve ilk öğeyi yazdırın.",
      "expectedOutput": "2 JS",
      "quiz": {
        "question": "JSON.parse(localStorage.getItem('yok') ?? '[]') ifadesinde 'yok' anahtarı hiç kaydedilmemişse sonuç ne döner?",
        "options": [
          "null",
          "[] (Boş dizi)",
          "SyntaxError fırlatır",
          "undefined"
        ],
        "correctIndex": 1
      },
      "initialCode": "// GÖREV: kaydet ve yukle metotlu depo nesnesi yazıp 'notlar'a ['JS', 'DOM'] yazarak geri okuyup '2 JS' yazdırın.\n",
      "mustInclude": [
        "localStorage",
        "json",
        "??",
        "console.log"
      ],
      "errorMsg": "Yerel depolama depo nesnesini, JSON dönüşümlerini, boş yedeklemeyi ve konsol çıktısını kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 49,
      "lang": "JavaScript",
      "unit": 5,
      "title": "49. Modüler Mimari: ES Modules (export / import) & Kapsülleme",
      "desc": "Gerçek projelerde dosyaları ayırma ve modül fabrikası kurma.",
      "theory": "Gerçek bir web projesinde (VS Code / Vite ortamında) 1500 satırlık tek bir <code>script.js</code> yerine kodu dosya dosya böleriz: veri için <code>state.js</code> içinde <code>export const ekle = ...;</code> yazar, ana dosyada <code>import { ekle } from './state.js';</code> ile çağırırız (HTML'de <code>&lt;script type=\"module\"&gt;</code> gerekir).<br><br>Tarayıcı dosya sınırının olmadığı tek dosya/sandbox içinde ise bu modül yalıtımını <strong>Modül Fabrikası (Module Pattern)</strong> ile kurarız: dışa yalnızca izin verilen <code>ekle</code> ve <code>ozet</code> metotlarını açarız, iç dizi dış müdahaleye kapalı kalır.<br><br><strong>Dikkat:</strong> Modüler kodda durum (state) dizisini doğrudan dışarıdan bozmak yerine modülün metotları üzerinden değiştirmelisin.",
      "theoryCode": "function UygulamaModulu() {\n  const kayitlar = [];\n  return {\n    ekle(ad) { kayitlar.push(ad); },\n    ozet() { return `Modül Hazır: ${kayitlar.length} kayıt`; }\n  };\n}\nconst app = UygulamaModulu();\napp.ekle('Auth');\napp.ekle('Router');\nconsole.log(app.ozet());",
      "task": "1. İçindeki diziyi dışarıdan gizleyen bir <code>UygulamaModulu()</code> fabrikası yazın ve <code>ekle</code>/<code>ozet</code> metotlarını dışa döndürün.<br>2. İki kayıt ekleyip <code>Modül Hazır: 2 kayıt</code> çıktısını basın.",
      "expectedOutput": "Modül Hazır: 2 kayıt",
      "quiz": {
        "question": "Tarayıcıda çalışan bir HTML sayfasında başka bir dosyadan import / export kullanabilmek için script etiketi nasıl yazılmalıdır?",
        "options": [
          "<script mode=\"es6\" src=\"app.js\"></script>",
          "<script async=\"module\" src=\"app.js\"></script>",
          "<script type=\"module\" src=\"app.js\"></script>",
          "<module src=\"app.js\"></module>"
        ],
        "correctIndex": 2
      },
      "initialCode": "// GÖREV: Gizli kayitlar dizisi ve { ekle, ozet } döndüren UygulamaModulu fabrikasını yazıp 2 kayıt ekleyerek özeti yazdırın.\n",
      "mustInclude": [
        "function",
        "push",
        "return",
        "console.log"
      ],
      "errorMsg": "Modüler fabrika yapısını, dizi ekleme metodunu, dışa açılan dönüş nesnesini ve çıktıyı kontrol edin.",
      "isMiniProject": false
    },
    {
      "id": 50,
      "lang": "JavaScript",
      "unit": 5,
      "title": "50. BİTİRME PROJESİ: Tam Özellikli Kalıcı Görev & Arama Uygulaması",
      "desc": "State, Olaylar, Filtreli Arama, Canlı DOM Çizimi, JSON ve Hata Koruması.",
      "theory": "Büyük finale ulaştın! Artık sıfırdan etkileşimli bir ön yüz web uygulaması kurabilecek tüm JavaScript mimarisine sahipsin.<br><br>Son projende canlı sahnedeki ekleme düğmesi ile arama kutusunu tek motorda birleştir: İlk olarak hata koruma bloğu altında başlangıç verisini diziye al; ekleme olayında girişten yeni görevi diziye ekle, liste kapsayıcısına yeni DOM düğümü tak, veriyi tarayıcı belleğine yaz ve arama olayında süzülen sonuçları ekrana bas.<br><br><strong>Dikkat:</strong> Canlı sahnede çalıştırıldığında görev listesi hem görsel kartta güncellenmeli hem kalıcı hafızaya yazılmalıdır.",
      "theoryCode": "// İpucu: Hata yakalama bloğu içinde olay dinleyicileri kurun; yeni öğe eklemede DOM düğümü üretip liste kapsayıcısına takın, veriyi metne çevirip belleğe yazın ve arama olayında diziyi süzerek çizin.",
      "quiz": {
        "question": "Bir ön yüz web uygulamasında kullanıcı etkileşimi, canlı DOM güncellemesi ve kalıcı veri güvenliğini hangi dörtlü en temiz biçimde kurar?",
        "options": [
          "State dizisi + olay dinleyici + süzme/çizim + tarayıcı belleği (JSON)",
          "Yalnızca sayfa içi inline style atamaları",
          "Sonsuz while döngüsü içinde sabit alert() çağrıları",
          "Yalnızca Math.random() ve typeof kontrolleri"
        ],
        "correctIndex": 0
      },
      "initialCode": "const input = document.getElementById('yeni-gorev');\nconst btn = document.getElementById('ekle-btn');\nconst filtre = document.getElementById('filtre-input');\nconst liste = document.getElementById('gorev-listesi');\nconst gorevler = [];\n// GÖREV: Hata koruma altında ekleme olayında <li> oluşturup liste'ye ekleyin, belleğe yazın; arama olayında süzülmüş öğeleri çizin ve özet yazdırın.\n",
      "mustInclude": [
        "addEventListener",
        "filter",
        "createElement",
        "appendChild",
        "localStorage",
        "JSON",
        "try",
        "catch"
      ],
      "errorMsg": "Final projenizde olay yönetimini, liste süzmeyi, yeni DOM öğesi üretip eklemeyi, tarayıcı belleği kaydını ve hata koruma bloğunu kontrol edin.",
      "isMiniProject": true,
      "task": "1. Hata yakalama koruma bloğu içinde ekle düğmesine tıklama olayı bağlayın; girişten değeri okuyup yeni liste düğümü oluşturarak kapsayıcıya takın ve diziyi metin olarak tarayıcı belleğine yazın.<br>2. Arama kutusuna girdi olayı bağlayıp dizideki öğeleri arama metnine göre süzerek liste kapsayıcısına aktarın.<br>3. İşlem onayını konsola yazdırın.",
      "expectedOutput": "Görev eklendi, filtrelendi ve kalıcı belleğe kaydedildi."
    }
  ]
};

function getActiveCourseData(lang) {
    const raw = lang || (typeof selectedLang !== 'undefined' ? selectedLang : 'html');
    const key = (typeof getLanguageKey === 'function')
        ? getLanguageKey(raw)
        : String(raw || 'html').toLowerCase().trim();
    return courseDataByLang[key] || courseDataByLang.html;
}

// Aktif ders dizisi (geriye dönük tam uyumluluk)
let courseData = courseDataByLang.html;

function setCourseDataForLang(lang) {
    courseData = getActiveCourseData(lang);
    return courseData;
}
