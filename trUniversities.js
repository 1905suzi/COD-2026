/**
 * COD+ 2026 — Türkiye'deki Tüm YÖK Onaylı Devlet & Vakıf Üniversiteleri (208 Üniversite)
 * Şehir, kısaltma (ODTÜ, İTÜ, YTÜ, BOÜN vb.) ve Türkçe karakter duyarsız canlı arama + seçim doğrulaması.
 */
(function (global) {
    const TR_UNIVERSITIES = [
        // Adana
        { name: "Çukurova Üniversitesi", city: "Adana", type: "Devlet", alias: "cu cukurova" },
        { name: "Adana Alparslan Türkeş Bilim ve Teknoloji Üniversitesi", city: "Adana", type: "Devlet", alias: "atu" },
        // Adıyaman
        { name: "Adıyaman Üniversitesi", city: "Adıyaman", type: "Devlet" },
        // Afyonkarahisar
        { name: "Afyon Kocatepe Üniversitesi", city: "Afyonkarahisar", type: "Devlet", alias: "aku" },
        { name: "Afyonkarahisar Sağlık Bilimleri Üniversitesi", city: "Afyonkarahisar", type: "Devlet", alias: "afsu" },
        // Ağrı
        { name: "Ağrı İbrahim Çeçen Üniversitesi", city: "Ağrı", type: "Devlet", alias: "aicu" },
        // Aksaray
        { name: "Aksaray Üniversitesi", city: "Aksaray", type: "Devlet", alias: "asu" },
        // Amasya
        { name: "Amasya Üniversitesi", city: "Amasya", type: "Devlet" },
        // Ankara
        { name: "Ankara Üniversitesi", city: "Ankara", type: "Devlet", alias: "au" },
        { name: "Orta Doğu Teknik Üniversitesi", city: "Ankara", type: "Devlet", alias: "odtu metu" },
        { name: "Hacettepe Üniversitesi", city: "Ankara", type: "Devlet", alias: "hu" },
        { name: "Gazi Üniversitesi", city: "Ankara", type: "Devlet", alias: "gu" },
        { name: "Ankara Yıldırım Beyazıt Üniversitesi", city: "Ankara", type: "Devlet", alias: "aybu" },
        { name: "Ankara Hacı Bayram Veli Üniversitesi", city: "Ankara", type: "Devlet", alias: "ahbvu" },
        { name: "Ankara Sosyal Bilimler Üniversitesi", city: "Ankara", type: "Devlet", alias: "asbu" },
        { name: "Ankara Müzik ve Güzel Sanatlar Üniversitesi", city: "Ankara", type: "Devlet", alias: "mgu" },
        { name: "İhsan Doğramacı Bilkent Üniversitesi", city: "Ankara", type: "Vakıf", alias: "bilkent" },
        { name: "Başkent Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "TOBB Ekonomi ve Teknoloji Üniversitesi", city: "Ankara", type: "Vakıf", alias: "tobb etu" },
        { name: "Atılım Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "Çankaya Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "TED Üniversitesi", city: "Ankara", type: "Vakıf", alias: "tedu" },
        { name: "Ufuk Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "Yüksek İhtisas Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "Ankara Bilim Üniversitesi", city: "Ankara", type: "Vakıf", alias: "abu" },
        { name: "Ankara Medipol Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "Lokman Hekim Üniversitesi", city: "Ankara", type: "Vakıf" },
        { name: "Ostim Teknik Üniversitesi", city: "Ankara", type: "Vakıf", alias: "ostim" },
        { name: "Türk Hava Kurumu Üniversitesi", city: "Ankara", type: "Vakıf", alias: "thku" },
        { name: "Jandarma ve Sahil Güvenlik Akademisi", city: "Ankara", type: "Devlet", alias: "jsga" },
        { name: "Polis Akademisi", city: "Ankara", type: "Devlet" },
        // Antalya
        { name: "Akdeniz Üniversitesi", city: "Antalya", type: "Devlet", alias: "akdu" },
        { name: "Alanya Alaaddin Keykubat Üniversitesi", city: "Antalya", type: "Devlet", alias: "alku" },
        { name: "Antalya Bilim Üniversitesi", city: "Antalya", type: "Vakıf", alias: "abu" },
        { name: "Antalya Belek Üniversitesi", city: "Antalya", type: "Vakıf" },
        { name: "Alanya Üniversitesi", city: "Antalya", type: "Vakıf", alias: "ahep" },
        // Ardahan
        { name: "Ardahan Üniversitesi", city: "Ardahan", type: "Devlet" },
        // Artvin
        { name: "Artvin Çoruh Üniversitesi", city: "Artvin", type: "Devlet" },
        // Aydın
        { name: "Aydın Adnan Menderes Üniversitesi", city: "Aydın", type: "Devlet", alias: "adu" },
        // Balıkesir
        { name: "Balıkesir Üniversitesi", city: "Balıkesir", type: "Devlet", alias: "baun" },
        { name: "Bandırma Onyedi Eylül Üniversitesi", city: "Balıkesir", type: "Devlet", alias: "banu" },
        // Bartın
        { name: "Bartın Üniversitesi", city: "Bartın", type: "Devlet" },
        // Batman
        { name: "Batman Üniversitesi", city: "Batman", type: "Devlet" },
        // Bayburt
        { name: "Bayburt Üniversitesi", city: "Bayburt", type: "Devlet" },
        // Bilecik
        { name: "Bilecik Şeyh Edebali Üniversitesi", city: "Bilecik", type: "Devlet", alias: "bseu" },
        // Bingöl
        { name: "Bingöl Üniversitesi", city: "Bingöl", type: "Devlet" },
        // Bitlis
        { name: "Bitlis Eren Üniversitesi", city: "Bitlis", type: "Devlet", alias: "beu" },
        // Bolu
        { name: "Bolu Abant İzzet Baysal Üniversitesi", city: "Bolu", type: "Devlet", alias: "baibu aibu" },
        // Burdur
        { name: "Burdur Mehmet Akif Ersoy Üniversitesi", city: "Burdur", type: "Devlet", alias: "maku" },
        // Bursa
        { name: "Bursa Uludağ Üniversitesi", city: "Bursa", type: "Devlet", alias: "buu uludag" },
        { name: "Bursa Teknik Üniversitesi", city: "Bursa", type: "Devlet", alias: "btu" },
        { name: "Mudanya Üniversitesi", city: "Bursa", type: "Vakıf" },
        // Çanakkale
        { name: "Çanakkale Onsekiz Mart Üniversitesi", city: "Çanakkale", type: "Devlet", alias: "comu" },
        // Çankırı
        { name: "Çankırı Karatekin Üniversitesi", city: "Çankırı", type: "Devlet", alias: "caku" },
        // Çorum
        { name: "Hitit Üniversitesi", city: "Çorum", type: "Devlet" },
        // Denizli
        { name: "Pamukkale Üniversitesi", city: "Denizli", type: "Devlet", alias: "pau" },
        // Diyarbakır
        { name: "Dicle Üniversitesi", city: "Diyarbakır", type: "Devlet" },
        // Düzce
        { name: "Düzce Üniversitesi", city: "Düzce", type: "Devlet", alias: "du" },
        // Edirne
        { name: "Trakya Üniversitesi", city: "Edirne", type: "Devlet", alias: "tu" },
        // Elazığ
        { name: "Fırat Üniversitesi", city: "Elazığ", type: "Devlet", alias: "fu" },
        // Erzincan
        { name: "Erzincan Binali Yıldırım Üniversitesi", city: "Erzincan", type: "Devlet", alias: "ebyu" },
        // Erzurum
        { name: "Atatürk Üniversitesi", city: "Erzurum", type: "Devlet", alias: "atauni" },
        { name: "Erzurum Teknik Üniversitesi", city: "Erzurum", type: "Devlet", alias: "etu" },
        // Eskişehir
        { name: "Anadolu Üniversitesi", city: "Eskişehir", type: "Devlet" },
        { name: "Eskişehir Osmangazi Üniversitesi", city: "Eskişehir", type: "Devlet", alias: "esogu ogu" },
        { name: "Eskişehir Teknik Üniversitesi", city: "Eskişehir", type: "Devlet", alias: "estu" },
        // Gaziantep
        { name: "Gaziantep Üniversitesi", city: "Gaziantep", type: "Devlet", alias: "gaun" },
        { name: "Gaziantep İslam Bilim ve Teknoloji Üniversitesi", city: "Gaziantep", type: "Devlet", alias: "gibtu" },
        { name: "Hasan Kalyoncu Üniversitesi", city: "Gaziantep", type: "Vakıf", alias: "hku" },
        { name: "Sanko Üniversitesi", city: "Gaziantep", type: "Vakıf" },
        // Giresun
        { name: "Giresun Üniversitesi", city: "Giresun", type: "Devlet", alias: "grsu" },
        // Gümüşhane
        { name: "Gümüşhane Üniversitesi", city: "Gümüşhane", type: "Devlet" },
        // Hakkari
        { name: "Hakkari Üniversitesi", city: "Hakkari", type: "Devlet" },
        // Hatay
        { name: "Hatay Mustafa Kemal Üniversitesi", city: "Hatay", type: "Devlet", alias: "mku hmku" },
        { name: "İskenderun Teknik Üniversitesi", city: "Hatay", type: "Devlet", alias: "iste" },
        // Iğdır
        { name: "Iğdır Üniversitesi", city: "Iğdır", type: "Devlet" },
        // Isparta
        { name: "Süleyman Demirel Üniversitesi", city: "Isparta", type: "Devlet", alias: "sdu" },
        { name: "Isparta Uygulamalı Bilimler Üniversitesi", city: "Isparta", type: "Devlet", alias: "isubu" },
        // İstanbul (Devlet)
        { name: "İstanbul Üniversitesi", city: "İstanbul", type: "Devlet", alias: "iu" },
        { name: "İstanbul Üniversitesi-Cerrahpaşa", city: "İstanbul", type: "Devlet", alias: "iuc cerrahpasa" },
        { name: "İstanbul Teknik Üniversitesi", city: "İstanbul", type: "Devlet", alias: "itu" },
        { name: "Boğaziçi Üniversitesi", city: "İstanbul", type: "Devlet", alias: "boun bu" },
        { name: "Yıldız Teknik Üniversitesi", city: "İstanbul", type: "Devlet", alias: "ytu" },
        { name: "Marmara Üniversitesi", city: "İstanbul", type: "Devlet", alias: "mu" },
        { name: "Galatasaray Üniversitesi", city: "İstanbul", type: "Devlet", alias: "gsu" },
        { name: "Mimar Sinan Güzel Sanatlar Üniversitesi", city: "İstanbul", type: "Devlet", alias: "msgsu" },
        { name: "İstanbul Medeniyet Üniversitesi", city: "İstanbul", type: "Devlet", alias: "imu" },
        { name: "Türk-Alman Üniversitesi", city: "İstanbul", type: "Devlet", alias: "tau" },
        { name: "Sağlık Bilimleri Üniversitesi", city: "İstanbul", type: "Devlet", alias: "sbu" },
        { name: "Milli Savunma Üniversitesi", city: "İstanbul", type: "Devlet", alias: "msu" },
        { name: "Türk-Japon Bilim ve Teknoloji Üniversitesi", city: "İstanbul", type: "Devlet" },
        // İstanbul (Vakıf)
        { name: "Koç Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "ku" },
        { name: "Sabancı Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "su" },
        { name: "Özyeğin Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "ozu" },
        { name: "Bahçeşehir Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "bau" },
        { name: "İstanbul Bilgi Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "bilgi" },
        { name: "Yeditepe Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Kadir Has Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "khas" },
        { name: "Işık Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "MEF Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "mef" },
        { name: "Acıbadem Mehmet Ali Aydınlar Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "acibadem" },
        { name: "Altınbaş Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Bezm-i Alem Vakıf Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "bezmialem" },
        { name: "Biruni Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Demiroğlu Bilim Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Doğuş Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Fatih Sultan Mehmet Vakıf Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "fsmvu" },
        { name: "Fenerbahçe Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "fbu" },
        { name: "Haliç Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "İbn Haldun Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "ihu" },
        { name: "İstanbul 29 Mayıs Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "İstanbul Arel Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "arel" },
        { name: "İstanbul Atlas Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "atlas" },
        { name: "İstanbul Aydın Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "iau" },
        { name: "İstanbul Beykent Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "beykent" },
        { name: "İstanbul Esenyurt Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "İstanbul Galata Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "galata" },
        { name: "İstanbul Gedik Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "gedik" },
        { name: "İstanbul Gelişim Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "igu gelisim" },
        { name: "İstanbul Kent Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "kent" },
        { name: "İstanbul Kültür Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "iku kultur" },
        { name: "İstanbul Medipol Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "medipol" },
        { name: "İstanbul Nişantaşı Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "nisantasi" },
        { name: "İstanbul Okan Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "okan" },
        { name: "İstanbul Rumeli Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "rumeli" },
        { name: "İstanbul Sabahattin Zaim Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "izu" },
        { name: "İstanbul Sağlık ve Sosyal Bilimler Meslek Yüksekokulu", city: "İstanbul", type: "Vakıf" },
        { name: "İstanbul Sağlık ve Teknoloji Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "istun" },
        { name: "İstanbul Şişli Meslek Yüksekokulu", city: "İstanbul", type: "Vakıf" },
        { name: "İstanbul Ticaret Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "ticaret" },
        { name: "İstanbul Topkapı Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "topkapi" },
        { name: "İstanbul Yeni Yüzyıl Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "iyyu" },
        { name: "İstinye Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "isu" },
        { name: "Maltepe Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Piri Reis Üniversitesi", city: "İstanbul", type: "Vakıf", alias: "pru" },
        { name: "Üsküdar Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Beykoz Üniversitesi", city: "İstanbul", type: "Vakıf" },
        { name: "Ataşehir Adıgüzel Meslek Yüksekokulu", city: "İstanbul", type: "Vakıf" },
        // İzmir
        { name: "Ege Üniversitesi", city: "İzmir", type: "Devlet", alias: "eu" },
        { name: "Dokuz Eylül Üniversitesi", city: "İzmir", type: "Devlet", alias: "deu" },
        { name: "İzmir Yüksek Teknoloji Enstitüsü", city: "İzmir", type: "Devlet", alias: "iyte" },
        { name: "İzmir Katip Çelebi Üniversitesi", city: "İzmir", type: "Devlet", alias: "ikcu" },
        { name: "İzmir Bakırçay Üniversitesi", city: "İzmir", type: "Devlet" },
        { name: "İzmir Demokrasi Üniversitesi", city: "İzmir", type: "Devlet", alias: "idu" },
        { name: "İzmir Ekonomi Üniversitesi", city: "İzmir", type: "Vakıf", alias: "ieu" },
        { name: "Yaşar Üniversitesi", city: "İzmir", type: "Vakıf" },
        { name: "İzmir Tınaztepe Üniversitesi", city: "İzmir", type: "Vakıf" },
        { name: "İzmir Kavram Meslek Yüksekokulu", city: "İzmir", type: "Vakıf" },
        // Kahramanmaraş
        { name: "Kahramanmaraş Sütçü İmam Üniversitesi", city: "Kahramanmaraş", type: "Devlet", alias: "ksu" },
        { name: "Kahramanmaraş İstiklal Üniversitesi", city: "Kahramanmaraş", type: "Devlet", alias: "kiu" },
        // Karabük
        { name: "Karabük Üniversitesi", city: "Karabük", type: "Devlet", alias: "kbu" },
        // Karaman
        { name: "Karamanoğlu Mehmetbey Üniversitesi", city: "Karaman", type: "Devlet", alias: "kmu" },
        // Kars
        { name: "Kafkas Üniversitesi", city: "Kars", type: "Devlet", alias: "kau" },
        // Kastamonu
        { name: "Kastamonu Üniversitesi", city: "Kastamonu", type: "Devlet" },
        // Kayseri
        { name: "Erciyes Üniversitesi", city: "Kayseri", type: "Devlet", alias: "eru" },
        { name: "Abdullah Gül Üniversitesi", city: "Kayseri", type: "Devlet", alias: "agu" },
        { name: "Kayseri Üniversitesi", city: "Kayseri", type: "Devlet", alias: "kayu" },
        { name: "Nuh Naci Yazgan Üniversitesi", city: "Kayseri", type: "Vakıf", alias: "nny" },
        // Kırıkkale
        { name: "Kırıkkale Üniversitesi", city: "Kırıkkale", type: "Devlet", alias: "kku" },
        // Kırklareli
        { name: "Kırklareli Üniversitesi", city: "Kırklareli", type: "Devlet", alias: "klu" },
        // Kırşehir
        { name: "Kırşehir Ahi Evran Üniversitesi", city: "Kırşehir", type: "Devlet", alias: "ahievran" },
        // Kilis
        { name: "Kilis 7 Aralık Üniversitesi", city: "Kilis", type: "Devlet" },
        // Kocaeli
        { name: "Kocaeli Üniversitesi", city: "Kocaeli", type: "Devlet", alias: "kou" },
        { name: "Gebze Teknik Üniversitesi", city: "Kocaeli", type: "Devlet", alias: "gtu" },
        { name: "Kocaeli Sağlık ve Teknoloji Üniversitesi", city: "Kocaeli", type: "Vakıf", alias: "kostu" },
        // Konya
        { name: "Selçuk Üniversitesi", city: "Konya", type: "Devlet", alias: "su" },
        { name: "Necmettin Erbakan Üniversitesi", city: "Konya", type: "Devlet", alias: "neu" },
        { name: "Konya Teknik Üniversitesi", city: "Konya", type: "Devlet", alias: "ktun" },
        { name: "KTO Karatay Üniversitesi", city: "Konya", type: "Vakıf", alias: "karatay" },
        { name: "Konya Gıda ve Tarım Üniversitesi", city: "Konya", type: "Vakıf", alias: "kgtu" },
        // Kütahya
        { name: "Kütahya Dumlupınar Üniversitesi", city: "Kütahya", type: "Devlet", alias: "dpu" },
        { name: "Kütahya Sağlık Bilimleri Üniversitesi", city: "Kütahya", type: "Devlet", alias: "ksbu" },
        // Malatya
        { name: "İnönü Üniversitesi", city: "Malatya", type: "Devlet" },
        { name: "Malatya Turgut Özal Üniversitesi", city: "Malatya", type: "Devlet", alias: "mtu" },
        // Manisa
        { name: "Manisa Celal Bayar Üniversitesi", city: "Manisa", type: "Devlet", alias: "mcbu cbu" },
        // Mardin
        { name: "Mardin Artuklu Üniversitesi", city: "Mardin", type: "Devlet", alias: "mau" },
        // Mersin
        { name: "Mersin Üniversitesi", city: "Mersin", type: "Devlet", alias: "meu mersin" },
        { name: "Tarsus Üniversitesi", city: "Mersin", type: "Devlet", alias: "tarsus mersin" },
        { name: "Çağ Üniversitesi", city: "Mersin", type: "Vakıf", alias: "cag mersin" },
        { name: "Toros Üniversitesi", city: "Mersin", type: "Vakıf", alias: "toros mersin" },
        // Muğla
        { name: "Muğla Sıtkı Koçman Üniversitesi", city: "Muğla", type: "Devlet", alias: "msku" },
        // Muş
        { name: "Muş Alparslan Üniversitesi", city: "Muş", type: "Devlet", alias: "maun" },
        // Nevşehir
        { name: "Nevşehir Hacı Bektaş Veli Üniversitesi", city: "Nevşehir", type: "Devlet", alias: "nevu" },
        { name: "Kapadokya Üniversitesi", city: "Nevşehir", type: "Vakıf", alias: "kun" },
        // Niğde
        { name: "Niğde Ömer Halisdemir Üniversitesi", city: "Niğde", type: "Devlet", alias: "ohu nohu" },
        // Ordu
        { name: "Ordu Üniversitesi", city: "Ordu", type: "Devlet", alias: "odu" },
        // Osmaniye
        { name: "Osmaniye Korkut Ata Üniversitesi", city: "Osmaniye", type: "Devlet", alias: "oku" },
        // Rize
        { name: "Recep Tayyip Erdoğan Üniversitesi", city: "Rize", type: "Devlet", alias: "rteu" },
        // Sakarya
        { name: "Sakarya Üniversitesi", city: "Sakarya", type: "Devlet", alias: "sau" },
        { name: "Sakarya Uygulamalı Bilimler Üniversitesi", city: "Sakarya", type: "Devlet", alias: "subu" },
        // Samsun
        { name: "Ondokuz Mayıs Üniversitesi", city: "Samsun", type: "Devlet", alias: "omu" },
        { name: "Samsun Üniversitesi", city: "Samsun", type: "Devlet", alias: "samu" },
        // Siirt
        { name: "Siirt Üniversitesi", city: "Siirt", type: "Devlet" },
        // Sinop
        { name: "Sinop Üniversitesi", city: "Sinop", type: "Devlet" },
        // Sivas
        { name: "Sivas Cumhuriyet Üniversitesi", city: "Sivas", type: "Devlet", alias: "scu cumhuriyet" },
        { name: "Sivas Bilim ve Teknoloji Üniversitesi", city: "Sivas", type: "Devlet", alias: "sbtu" },
        // Şanlıurfa
        { name: "Harran Üniversitesi", city: "Şanlıurfa", type: "Devlet", alias: "hru urfa" },
        // Şırnak
        { name: "Şırnak Üniversitesi", city: "Şırnak", type: "Devlet" },
        // Tekirdağ
        { name: "Tekirdağ Namık Kemal Üniversitesi", city: "Tekirdağ", type: "Devlet", alias: "nku" },
        // Tokat
        { name: "Tokat Gaziosmanpaşa Üniversitesi", city: "Tokat", type: "Devlet", alias: "togu gop" },
        // Trabzon
        { name: "Karadeniz Teknik Üniversitesi", city: "Trabzon", type: "Devlet", alias: "ktu" },
        { name: "Trabzon Üniversitesi", city: "Trabzon", type: "Devlet", alias: "tru" },
        { name: "Avrasya Üniversitesi", city: "Trabzon", type: "Vakıf" },
        // Tunceli
        { name: "Munzur Üniversitesi", city: "Tunceli", type: "Devlet" },
        // Uşak
        { name: "Uşak Üniversitesi", city: "Uşak", type: "Devlet" },
        // Van
        { name: "Van Yüzüncü Yıl Üniversitesi", city: "Van", type: "Devlet", alias: "yyu" },
        // Yalova
        { name: "Yalova Üniversitesi", city: "Yalova", type: "Devlet" },
        // Yozgat
        { name: "Yozgat Bozok Üniversitesi", city: "Yozgat", type: "Devlet", alias: "bozok" },
        // Zonguldak
        { name: "Zonguldak Bülent Ecevit Üniversitesi", city: "Zonguldak", type: "Devlet", alias: "beun" },
        // KKTC (YÖK Denkliği Olan Başlıca Üniversiteler)
        { name: "Doğu Akdeniz Üniversitesi", city: "KKTC", type: "Devlet", alias: "dau emu kktc" },
        { name: "Yakın Doğu Üniversitesi", city: "KKTC", type: "Vakıf", alias: "ydu neu kktc" },
        { name: "Uluslararası Kıbrıs Üniversitesi", city: "KKTC", type: "Vakıf", alias: "uku ciu kktc" },
        { name: "Girne Amerikan Üniversitesi", city: "KKTC", type: "Vakıf", alias: "gau kktc" },
        { name: "Lefke Avrupa Üniversitesi", city: "KKTC", type: "Vakıf", alias: "lau kktc" },
        { name: "ODTÜ Kuzey Kıbrıs Kampusu", city: "KKTC", type: "Devlet", alias: "odtu kkk kktc" },
        { name: "İTÜ-KKTC Eğitim Araştırma Yerleşkeleri", city: "KKTC", type: "Devlet", alias: "itu kktc" },
        { name: "Kıbrıs İlim Üniversitesi", city: "KKTC", type: "Vakıf", alias: "kiu kktc" },
        { name: "Final Uluslararası Üniversitesi", city: "KKTC", type: "Vakıf", alias: "fiu kktc" },
        { name: "Girne Üniversitesi", city: "KKTC", type: "Vakıf", alias: "kktc" }
    ];

    function normalizeTr(str) {
        return String(str || "")
            .replace(/İ/g, "i")
            .replace(/I/g, "i")
            .replace(/ı/g, "i")
            .toLowerCase()
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c")
            .replace(/\s+/g, " ")
            .trim();
    }

    const UNI_NAME_SET = new Set(TR_UNIVERSITIES.map((u) => normalizeTr(u.name)));

    function isValidTurkishUniversity(value) {
        const clean = normalizeTr(value);
        if (!clean) return false;
        return UNI_NAME_SET.has(clean);
    }

    function searchTurkishUniversities(query, limit = 12) {
        const q = normalizeTr(query);
        if (!q) return TR_UNIVERSITIES.slice(0, limit);

        const scored = [];
        for (const u of TR_UNIVERSITIES) {
            const nName = normalizeTr(u.name);
            const nCity = normalizeTr(u.city);
            const nAlias = normalizeTr(u.alias || "");
            let score = 0;

            if (nName.startsWith(q)) score = 100;
            else if (nCity.startsWith(q)) score = 90;
            else if (nAlias.split(" ").some((a) => a && a.startsWith(q))) score = 85;
            else if (nName.includes(q)) score = 70;
            else if (nCity.includes(q)) score = 60;
            else if (nAlias.includes(q)) score = 50;

            if (score > 0) scored.push({ u, score });
        }

        scored.sort((a, b) => b.score - a.score || a.u.name.localeCompare(b.u.name, "tr"));
        return scored.slice(0, limit).map((x) => x.u);
    }

    function attachUniversityAutocomplete(inputId) {
        const input = document.getElementById(inputId);
        if (!input || input.dataset.trUniBound === "1") return;
        input.dataset.trUniBound = "1";
        input.setAttribute("autocomplete", "off");

        const parent = input.parentElement;
        if (parent && getComputedStyle(parent).position === "static") {
            parent.style.position = "relative";
        }

        const dropdown = document.createElement("div");
        dropdown.className = "tr-uni-dropdown";
        dropdown.style.cssText = [
            "display:none",
            "position:absolute",
            "left:0",
            "right:0",
            "top:calc(100% + 4px)",
            "z-index:99999",
            "max-height:230px",
            "overflow-y:auto",
            "background:#0b1222",
            "border:1px solid rgba(56,189,248,0.45)",
            "border-radius:12px",
            "box-shadow:0 14px 36px rgba(2,6,23,0.85)",
            "padding:4px"
        ].join(";");
        parent.appendChild(dropdown);

        let activeIndex = -1;
        let currentItems = [];

        function hide() {
            dropdown.style.display = "none";
            activeIndex = -1;
        }

        function selectItem(uni) {
            input.value = uni.name;
            input.dataset.selectedUni = uni.name;
            input.style.borderColor = "rgba(52, 211, 153, 0.7)";
            hide();
            input.dispatchEvent(new Event("change", { bubbles: true }));
        }

        function render(query) {
            currentItems = searchTurkishUniversities(query, 14);
            activeIndex = -1;
            if (currentItems.length === 0) {
                dropdown.innerHTML = `<div style="padding:10px 12px; font-size:12px; color:#f87171;">❌ Eşleşen Türkiye üniversitesi bulunamadı. Lütfen şehir veya üniversite adı yazın (ör. "mer", "ist", "ank").</div>`;
                dropdown.style.display = "block";
                return;
            }
            dropdown.innerHTML = currentItems.map((u, idx) => `
                <div class="tr-uni-opt" data-idx="${idx}" style="padding:8px 11px; border-radius:8px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; transition:background 0.12s;">
                    <span style="font-size:12.5px; color:#f8fafc; font-weight:600;">${u.name}</span>
                    <span style="font-size:10.5px; color:#94a3b8; white-space:nowrap; background:rgba(148,163,184,0.12); padding:2px 7px; border-radius:6px;">${u.city} · ${u.type}</span>
                </div>
            `).join("");
            dropdown.style.display = "block";

            dropdown.querySelectorAll(".tr-uni-opt").forEach((el) => {
                el.addEventListener("mouseenter", () => {
                    el.style.background = "rgba(56,189,248,0.16)";
                });
                el.addEventListener("mouseleave", () => {
                    el.style.background = "transparent";
                });
                el.addEventListener("mousedown", (ev) => {
                    ev.preventDefault();
                    const idx = Number(el.dataset.idx);
                    if (currentItems[idx]) selectItem(currentItems[idx]);
                });
            });
        }

        input.addEventListener("focus", () => render(input.value));
        input.addEventListener("input", () => {
            if (!isValidTurkishUniversity(input.value)) {
                input.style.borderColor = "";
            }
            render(input.value);
        });
        input.addEventListener("keydown", (e) => {
            if (dropdown.style.display === "none") return;
            const opts = dropdown.querySelectorAll(".tr-uni-opt");
            if (e.key === "ArrowDown") {
                e.preventDefault();
                activeIndex = Math.min(opts.length - 1, activeIndex + 1);
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                activeIndex = Math.max(0, activeIndex - 1);
            } else if (e.key === "Enter" && activeIndex >= 0 && currentItems[activeIndex]) {
                e.preventDefault();
                selectItem(currentItems[activeIndex]);
                return;
            } else if (e.key === "Escape") {
                hide();
                return;
            } else {
                return;
            }
            opts.forEach((o, i) => {
                o.style.background = i === activeIndex ? "rgba(56,189,248,0.22)" : "transparent";
                if (i === activeIndex) o.scrollIntoView({ block: "nearest" });
            });
        });
        input.addEventListener("blur", () => setTimeout(hide, 150));
    }

    function initAllUniversityAutocompletes() {
        attachUniversityAutocomplete("preg-institution");
        attachUniversityAutocomplete("new-proj-university");
    }

    global.TR_UNIVERSITIES = TR_UNIVERSITIES;
    global.searchTurkishUniversities = searchTurkishUniversities;
    global.isValidTurkishUniversity = isValidTurkishUniversity;
    global.attachUniversityAutocomplete = attachUniversityAutocomplete;
    global.initAllUniversityAutocompletes = initAllUniversityAutocompletes;

    if (typeof document !== "undefined") {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", initAllUniversityAutocompletes);
        } else {
            initAllUniversityAutocompletes();
        }
    }
})(window);
