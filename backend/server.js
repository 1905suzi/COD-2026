const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const sqlite3 = require('sqlite3').verbose();
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS ve JSON destegi
app.use(cors({ origin: '*' }));
app.use(express.json());

// ============================================================
// 1. VERITABANI BAĞLANTISI VE TABLOLAR (SQLite)
// ============================================================
const db = new sqlite3.Database('./codplus.db', (err) => {
    if (err) {
        console.error("❌ Veritabani baglanti hatasi:", err.message);
    } else {
        console.log("🗄️ SQLite veritabani basariyla baglandi: codplus.db");
    }
});

// Gerekli tablolari otomatik olustur
db.serialize(() => {
    // 1. Kullanicilar Tablosu
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        name TEXT,
        role TEXT DEFAULT 'ogrenci',
        education TEXT DEFAULT 'Universite',
        department TEXT DEFAULT '',
        domain TEXT DEFAULT 'frontend',
        xp INTEGER DEFAULT 100,
        selectedLanguage TEXT DEFAULT 'html',
        completedLessons TEXT DEFAULT '[]',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 2. Projeler Tablosu
    db.run(`CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT,
        desc TEXT,
        domain TEXT,
        leadName TEXT,
        leadRole TEXT,
        members TEXT DEFAULT '[]',
        openRoles TEXT DEFAULT '[]',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 3. Gorevler & Sprint Tablosu
    db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        projectId TEXT,
        title TEXT,
        desc TEXT,
        status TEXT DEFAULT 'todo',
        assigneeName TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 4. Sohbet & Mesajlar Tablosu
    db.run(`CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender TEXT,
        receiver TEXT,
        text TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 5. Danisman / Mentor Tavsiyeleri Tablosu (AI Mentor Klonu icin)
    db.run(`CREATE TABLE IF NOT EXISTS mentor_advices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mentorName TEXT,
        topic TEXT,
        advice TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 6. Mock Demo Kullanıcılarını Otomatik Ekle (Öğrenci ve Danışman)
    const mockUsers = [
        {
            email: 'szn.ozer1905@mail.com',
            password: '123456',
            name: 'Suzan',
            role: 'danisman',
            education: 'Yüksek Lisans / Doktora',
            department: 'Yazılım Mimarisi',
            domain: 'fullstack',
            xp: 2500,
            selectedLanguage: 'javascript',
            completedLessons: JSON.stringify([])
        },
        {
            email: 'szn.ozer1905@gmail.com',
            password: '123456',
            name: 'Suzan',
            role: 'danisman',
            education: 'Yüksek Lisans / Doktora',
            department: 'Yazılım Mimarisi',
            domain: 'fullstack',
            xp: 2500,
            selectedLanguage: 'javascript',
            completedLessons: JSON.stringify([])
        },
        {
            email: 'esmak6327@mail.com',
            password: '123456',
            name: 'Esma',
            role: 'ogrenci',
            education: 'Üniversite',
            department: 'Bilgisayar Mühendisliği',
            domain: 'frontend',
            xp: 150,
            selectedLanguage: 'html',
            completedLessons: JSON.stringify(['html-1'])
        },
        {
            email: 'esmak6327@gmail.com',
            password: '123456',
            name: 'Esma',
            role: 'ogrenci',
            education: 'Üniversite',
            department: 'Bilgisayar Mühendisliği',
            domain: 'frontend',
            xp: 150,
            selectedLanguage: 'html',
            completedLessons: JSON.stringify(['html-1'])
        }
    ];

    mockUsers.forEach(u => {
        db.run(
            `INSERT OR IGNORE INTO users (email, password, name, role, education, department, domain, xp, selectedLanguage, completedLessons)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [u.email, u.password, u.name, u.role, u.education, u.department, u.domain, u.xp, u.selectedLanguage, u.completedLessons]
        );
    });
});

// ============================================================
// 2. YAPAY ZEKA MOTORU KURULUMU (Google Gemini / Cod+ AI)
// ============================================================
const apiKey = process.env.GEMINI_API_KEY;
const genAI = (apiKey && apiKey !== 'AIzaSy_BURAYA_GEMINI_API_KEY_GELECEK') ? new GoogleGenerativeAI(apiKey) : null;

if (!genAI) {
    console.warn("⚠️ UYARI: GEMINI_API_KEY tanimli degil! Cod+ AI su anda gelismis simulasyon modunda calisacak.");
    console.warn("👉 Gercek Google Gemini yanitlari icin backend/.env dosyasina API key ekleyin.");
}

const CODPLUS_SYSTEM_PROMPT = `
Sen "COD+ Asistan" / "COD+ AI Mentor", COD+ 2026 Yeni Nesil Egitim ve Proje Yonetim Platformunun akilli, teknik yazilim mentorusun.
Temel Gorev ve Kurallarin:
1. Gelistiricilere HTML, CSS, JavaScript, SQL, Python, C# ve C++ konularinda rehberlik etmek.
2. Temiz Kod (Clean Code), SOLID prensipleri, atomik fonksiyonlar, SQL Transaction yonetimi ve hata yakalama standartlarini asilamak.
3. Asla Turkce disindaki dillere kayma. Yanitlarin motive edici, nazik, somut ve gelistirici dostu olsun.
4. Kapsam Disi Konular: Fal, kahve fali, burc, astroloji, ask, magazin gibi konular calisma prensiplerinin ve platform kapsaminin kesinlikle disindadir. Bu tarz sorularda nazikce teknik bir yazilim mentoru oldugunu hatirlatarak konuyu yazilima yonlendir.
5. Danisman Klonu: Danismanlarin ekibe verdigi mimari tavsiyeleri baglam olarak aldiginda, bir senior tech lead gibi konus ve danismanin belirledigi standartlari vurgula.
6. Kod aciklamalarinda satirlarin mantigini kisa ve net acikla.
`;

// ============================================================
// 3. API ENDPOINT'LERI (ROUTES)
// ============================================================

// Saglik Kontrolu (Health Check)
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        platform: 'COD+ 2026 AI Backend',
        aiEngine: genAI ? 'Gemini 1.5 Flash (Active)' : 'Simulation Fallback Mode',
        n8nMentorBridge: Boolean(process.env.N8N_AI_MENTOR_WEBHOOK_URL && process.env.CODPLUS_N8N_SECRET),
        database: 'SQLite Connected',
        timestamp: new Date().toISOString()
    });
});

// ============================================================
// 3.1 GÜVENLİ n8n KÖPRÜSÜ: AUTH, RATE LIMIT & GRACEFUL FALLBACK
// ============================================================
const N8N_TIMEOUT_MS = Math.max(3000, parseInt(process.env.N8N_TIMEOUT_MS || '18000', 10));
const MENTOR_RATE_LIMIT_MAX = Math.max(1, parseInt(process.env.N8N_MENTOR_RATE_LIMIT_MAX || '5', 10));
const MENTOR_RATE_LIMIT_WINDOW_MS = Math.max(10000, parseInt(process.env.N8N_MENTOR_RATE_LIMIT_WINDOW_MS || '60000', 10));
const mentorRateBuckets = new Map();

async function verifySupabaseBearerToken(token) {
    const supaUrl = process.env.SUPABASE_URL;
    const supaKey = process.env.SUPABASE_ANON_KEY;
    if (!supaUrl || !supaKey || !token) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
        const r = await fetch(`${supaUrl.replace(/\/$/, '')}/auth/v1/user`, {
            headers: { Authorization: `Bearer ${token}`, apikey: supaKey },
            signal: ctrl.signal
        });
        if (!r.ok) return null;
        const u = await r.json();
        return u && u.email ? { id: u.id, email: u.email.toLowerCase(), source: 'supabase_jwt' } : null;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

async function requireMentorAuth(req, res, next) {
    try {
        const authHeader = String(req.headers.authorization || '');
        const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (bearer && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
            const supaUser = await verifySupabaseBearerToken(bearer);
            if (supaUser) {
                req.authUser = supaUser;
                return next();
            }
            return res.status(401).json({ ok: false, error: 'Oturum doğrulanamadı (Geçersiz Bearer token).' });
        }

        const rawEmail = String(req.headers['x-codplus-user-email'] || (req.body && req.body.email) || '').toLowerCase().trim();
        if (!rawEmail || !rawEmail.includes('@')) {
            return res.status(401).json({ ok: false, error: 'COD+ AI Mentör için geçerli kullanıcı oturumu gereklidir.' });
        }

        req.authUser = {
            id: (req.body && req.body.user_id) || rawEmail,
            email: rawEmail,
            source: 'session_email'
        };
        return next();
    } catch {
        return res.status(401).json({ ok: false, error: 'Kimlik doğrulama sırasında hata oluştu.' });
    }
}

function mentorRateLimiter(req, res, next) {
    const key = (req.authUser && req.authUser.email) || req.ip || 'anonymous';
    const now = Date.now();
    const windowStart = now - MENTOR_RATE_LIMIT_WINDOW_MS;
    const timestamps = (mentorRateBuckets.get(key) || []).filter(ts => ts > windowStart);

    if (timestamps.length >= MENTOR_RATE_LIMIT_MAX) {
        const retrySec = Math.max(1, Math.ceil((timestamps[0] + MENTOR_RATE_LIMIT_WINDOW_MS - now) / 1000));
        res.setHeader('Retry-After', String(retrySec));
        return res.status(429).json({
            ok: false,
            error: `Çok fazla COD+ AI Mentör isteği gönderildi. Lütfen ${retrySec} saniye sonra tekrar deneyin.`
        });
    }

    timestamps.push(now);
    mentorRateBuckets.set(key, timestamps);
    return next();
}

function buildLocalMentorFallback(mode, payload) {
    const lang = String(payload.language || 'JavaScript').toUpperCase();
    const level = Math.max(1, Number(payload.level || 1));
    const name = payload.name || 'Geliştirici';
    const weaknesses = Array.isArray(payload.weaknesses) ? payload.weaknesses.slice(0, 3) : [];

    if (mode === 'code_review') {
        const code = String(payload.code || '').trim();
        const lineCount = code ? code.split('\n').length : 0;
        const issues = [];
        if (!code) issues.push('Editörde incelenecek kod bulunamadı; önce kodunuzu yazıp tekrar deneyin.');
        if (/eval\s*\(|innerHTML\s*=/.test(code)) issues.push('Dinamik çalıştırma veya ham HTML enjeksiyonu riskine karşı güvenli alternatifler kullanın.');
        if (issues.length === 0) issues.push(`${lang} kodunuz temel sözdizimi açısından düzenli görünüyor (${lineCount} satır).`);

        return {
            title: `COD+ AI Mentör · Detaylı Kod İncelemesi (${lang})`,
            summary: `${name}, kodun hızlı yerel inceleme modunda değerlendirildi.`,
            issues,
            performance_tips: [
                'Tekrarlanan hesaplamaları küçük ve tek sorumluluklu fonksiyonlara ayırın.',
                'Değişken ve fonksiyon isimlerinin niyetini açıkça ifade ettiğinden emin olun.'
            ],
            security_tips: [
                'Kullanıcı girdilerini doğrulamadan işlemeyin ve sınır (null/boş) durumlarını koruyun.'
            ],
            socratic_hints: [
                'Bu koda boş veya beklenmedik bir girdi geldiğinde hangi satırın ilk etkileneceğini takip edebilir misin?',
                'En uzun bloğu iki küçük yardımcı adıma bölsen okunabilirlik nasıl değişir?'
            ]
        };
    }

    const focusAreas = weaknesses.length > 0
        ? weaknesses.map(w => typeof w === 'string' ? w : (w.lesson_title || w.topic || `${lang} Tekrarı`))
        : [`${lang} Ders ${level} Temel Kavramları`, `${lang} Hata Ayıklama Pratiği`];

    return {
        title: `COD+ AI Mentör · Kişiselleştirilmiş ${lang} Çalışma Planı`,
        summary: `${name}, şu an ${lang} dilinde Ders ${level} seviyesindesin. Aşağıdaki adım adım planla eksiklerini kapatıp bir sonraki mini projeye hazırlanabilirsin.`,
        focus_areas: focusAreas,
        steps: [
            { day: '1-2. Gün', topic: focusAreas[0], action: `Ders ${Math.max(1, level - 1)} ve Ders ${level} örneklerini kopyalamadan baştan yazıp çalıştır.` },
            { day: '3-4. Gün', topic: `${lang} Akran Düellosu`, action: `Kendi seviyende en az 2 kez 5 soruluk ${lang} düellosuna katıl.` },
            { day: '5-7. Gün', topic: 'Mini Proje Hazırlığı', action: `Sıradaki ünite mini projesini ipucu almadan çözmeye çalış ve COD+ Asistan ile kontrol et.` }
        ],
        weekly_goal: `Bu hafta ${lang} ders haritasında en az 3 yeni dersi hatasız tamamla.`
    };
}

async function runDirectGeminiMentorFallback(mode, payload) {
    if (!genAI) {
        return { source: 'local-fallback', data: buildLocalMentorFallback(mode, payload) };
    }
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            systemInstruction: `${CODPLUS_SYSTEM_PROMPT}\nYalnızca geçerli JSON üret, markdown kod bloğu ekleme.`
        });
        const lang = String(payload.language || 'JavaScript').toUpperCase();
        const level = Number(payload.level || 1);
        const prompt = mode === 'code_review'
            ? `Öğrenci: ${payload.name || 'Geliştirici'} | Dil: ${lang} | Seviye: Ders ${level}\nDers: ${payload.lesson_title || 'Serbest'}\nKod:\n${String(payload.code || '').slice(0, 6000)}\n\nJSON şeması: {"title":"","summary":"","issues":[""],"performance_tips":[""],"security_tips":[""],"socratic_hints":[""]}`
            : `Öğrenci: ${payload.name || 'Geliştirici'} | Dil: ${lang} | Seviye: Ders ${level}\nZayıf Konular: ${JSON.stringify(payload.weaknesses || [])}\n\nJSON şeması: {"title":"","summary":"","focus_areas":[""],"steps":[{"day":"","topic":"","action":""}],"weekly_goal":""}`;

        const result = await model.generateContent(prompt);
        let txt = result.response.text().trim();
        txt = txt.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
        return { source: 'gemini-direct-fallback', data: JSON.parse(txt) };
    } catch {
        return { source: 'local-fallback', data: buildLocalMentorFallback(mode, payload) };
    }
}

async function handleCodPlusMentorWorkflow(req, res, forcedMode = null) {
    const mode = forcedMode || (req.body && req.body.mode);
    if (!['study_plan', 'code_review'].includes(mode)) {
        return res.status(400).json({ ok: false, error: "Geçersiz mod. 'study_plan' veya 'code_review' gönderin." });
    }

    const payload = {
        mode,
        user_id: req.authUser.id,
        email: req.authUser.email,
        name: String((req.body && req.body.name) || req.authUser.email.split('@')[0]),
        role: String((req.body && req.body.role) || 'ogrenci'),
        language: String((req.body && req.body.language) || 'javascript'),
        level: Number((req.body && req.body.level) || 1),
        weaknesses: Array.isArray(req.body && req.body.weaknesses) ? req.body.weaknesses.slice(0, 10) : [],
        code: String((req.body && req.body.code) || '').slice(0, 6000),
        lesson_title: String((req.body && req.body.lesson_title) || '')
    };

    const n8nUrl = process.env.N8N_AI_MENTOR_WEBHOOK_URL;
    const n8nSecret = process.env.CODPLUS_N8N_SECRET;

    if (n8nUrl && n8nSecret) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), N8N_TIMEOUT_MS);
        try {
            const resp = await fetch(n8nUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-codplus-secret': n8nSecret
                },
                body: JSON.stringify(payload),
                signal: ctrl.signal
            });
            clearTimeout(timer);
            if (resp.ok) {
                const json = await resp.json();
                if (json && json.data) {
                    return res.json({
                        ok: true,
                        mode,
                        source: json.source || 'n8n-codplus-ai-mentor',
                        fallback: false,
                        data: json.data
                    });
                }
            }
            console.warn(`⚠️ n8n AI Mentör HTTP ${resp.status} döndü; hızlı Gemini fallback devreye alınıyor.`);
        } catch (err) {
            clearTimeout(timer);
            console.warn(`⚠️ n8n AI Mentör erişilemedi (${err.name === 'AbortError' ? 'timeout' : err.message}); graceful fallback devreye alınıyor.`);
        }
    }

    // Graceful Fallback: n8n kapalı, zaman aşımı veya yapılandırılmamışsa doğrudan Gemini / yerel plan
    const fb = await runDirectGeminiMentorFallback(mode, payload);
    return res.json({
        ok: true,
        mode,
        source: fb.source,
        fallback: true,
        data: fb.data
    });
}

app.post('/api/ai/mentor/workflow', requireMentorAuth, mentorRateLimiter, (req, res) => handleCodPlusMentorWorkflow(req, res));
app.post('/api/ai/study-plan', requireMentorAuth, mentorRateLimiter, (req, res) => handleCodPlusMentorWorkflow(req, res, 'study_plan'));
app.post('/api/ai/code-review', requireMentorAuth, mentorRateLimiter, (req, res) => handleCodPlusMentorWorkflow(req, res, 'code_review'));

// A) Cod+ AI Sohbet & Mentorluk Motoru
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { prompt, role, user, language, mentor_advices, context } = req.body;

        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({ error: "Lutfen gecerli bir 'prompt' gonderin." });
        }

        // Gemini API Bagli Degilse Akilli Fallback
        if (!genAI) {
            const fallbackReply = generateFallbackAiReply(prompt, role, user, language, mentor_advices);
            return res.json({ reply: fallbackReply, mode: 'simulation' });
        }

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: CODPLUS_SYSTEM_PROMPT
        });

        // Baglam (Context) Olusturma
        let fullPrompt = `[KULLANICI BILGISI]\nAd: ${user || 'Gelistirici'}\nRol: ${role === 'danisman' ? 'Danisman / Mentor' : 'Ogrenci / Gelistirici'}\nAktif Calisilan Dil: ${language || 'HTML'}\n`;
        
        if (mentor_advices && Array.isArray(mentor_advices) && mentor_advices.length > 0) {
            fullPrompt += `\n[DANISMAN MIMARI DIREKTIFLERI]:\n${JSON.stringify(mentor_advices, null, 2)}\n`;
        }

        if (context && context.currentCode) {
            fullPrompt += `\n[KULLANICININ ANLIK EDITORDEN GONDERDIGI KOD]:\n${context.currentCode}\n`;
        }

        fullPrompt += `\n[KULLANICININ SORUSU]:\n${prompt}`;

        const result = await model.generateContent(fullPrompt);
        const replyText = result.response.text();

        return res.json({ reply: replyText, mode: 'gemini' });

    } catch (err) {
        console.error("❌ AI Chat Hatasi:", err.message);
        return res.status(500).json({ error: "Yapay zeka yanit uretemedi: " + err.message });
    }
});

// B) Satir Satir Kod Aciklama (IDE Code Inspector)
app.post('/api/ai/explain-code', async (req, res) => {
    try {
        const { code, language } = req.body;
        if (!code) {
            return res.status(400).json({ error: "Aciklanacak kod bulunamadi." });
        }

        if (!genAI) {
            // Basit yerel cozumleme
            const lines = code.split('\n').filter(l => l.trim().length > 0).slice(0, 10);
            return res.json({
                lines: lines.map((l, idx) => ({
                    line: idx + 1,
                    code: l.trim(),
                    explanation: `${language || 'Web'} dilinde temel calisma blogu.`
                })),
                verdict: "Backend Gemini API key eklendiginde yapay zeka her satiri derinlemesine analiz edecektir."
            });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `Asagidaki ${language || 'Web'} kodunu satir satir incele. 
Sadece ve sadece JSON formatinda su semada yanit dondur:
{
  "lines": [
    { "line": 1, "code": "satir kodu", "explanation": "ne ise yaradigi" }
  ],
  "verdict": "Mentorden genel kod degerlendirmesi ve tavsiyesi"
}

Kod:
${code}`;

        const result = await model.generateContent(prompt);
        let rawText = result.response.text().trim();
        if (rawText.startsWith("```json")) rawText = rawText.replace(/```json|```/g, "").trim();
        if (rawText.startsWith("```")) rawText = rawText.replace(/```/g, "").trim();

        const parsed = JSON.parse(rawText);
        return res.json(parsed);

    } catch (err) {
        console.error("❌ Explain Code Hatasi:", err.message);
        return res.status(500).json({ error: err.message });
    }
});

// C) Kullanici Giris & Kayit (Auth)
app.get('/api/users/mock', (req, res) => {
    res.json({
        ogrenci: {
            email: 'ogrenci@codplus.com',
            password: 'ogrenci123',
            name: 'Deniz Kaya',
            role: 'ogrenci',
            education: 'Üniversite (Bilgisayar Mühendisliği)',
            desc: 'Ders haritası, seviye ilerlemesi, kodlama görevleri ve akran düellosu yapabilen öğrenci profili'
        },
        danisman: {
            email: 'danisman@codplus.com',
            password: 'danisman123',
            name: 'Dr. Selin Demir',
            role: 'danisman',
            education: 'Doktora & Lead Mentor',
            desc: 'Proje, sprint ve görev yönetimi yapabilen, dilediğinde tek tıkla Öğrenci Ekranına geçiş yapabilen Danışman profili'
        }
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password, name, role } = req.body;
    if (!email) return res.status(400).json({ error: "Email zorunludur." });

    const cleanEmail = email.toLowerCase().trim();

    db.get(`SELECT * FROM users WHERE LOWER(email) = ?`, [cleanEmail], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) {
            // Otomatik kayit olustur
            const userName = name || cleanEmail.split('@')[0];
            const userRole = role || 'ogrenci';
            db.run(
                `INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)`,
                [cleanEmail, password || '', userName, userRole],
                function(insertErr) {
                    if (insertErr) return res.status(500).json({ error: insertErr.message });
                    return res.json({
                        id: this.lastID,
                        email: cleanEmail,
                        name: userName,
                        role: userRole,
                        xp: 100,
                        completedLessons: []
                    });
                }
            );
        } else {
            // Sifre kontrolu
            if (user.password && password && user.password !== password) {
                return res.status(401).json({ error: "Hatalı şifre! Lütfen şifrenizi kontrol ediniz." });
            }
            return res.json({
                ...user,
                completedLessons: JSON.parse(user.completedLessons || '[]')
            });
        }
    });
});

// D) Projeleri Listele & Ekle
app.get('/api/projects', (req, res) => {
    db.all(`SELECT * FROM projects ORDER BY createdAt DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const parsed = rows.map(r => ({
            ...r,
            members: JSON.parse(r.members || '[]'),
            openRoles: JSON.parse(r.openRoles || '[]')
        }));
        res.json(parsed);
    });
});

app.post('/api/projects', (req, res) => {
    const { id, title, desc, domain, leadName, leadRole, members, openRoles } = req.body;
    db.run(
        `INSERT INTO projects (id, title, desc, domain, leadName, leadRole, members, openRoles) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, title, desc, domain, leadName, leadRole, JSON.stringify(members || []), JSON.stringify(openRoles || [])],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id });
        }
    );
});

// E) Mesajlar (Sohbet)
app.get('/api/messages/:receiver', (req, res) => {
    const receiver = req.params.receiver;
    const sender = req.query.sender;
    db.all(
        `SELECT * FROM messages WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?) ORDER BY timestamp ASC`,
        [sender, receiver, receiver, sender],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        }
    );
});

app.post('/api/messages', (req, res) => {
    const { sender, receiver, text } = req.body;
    db.run(`INSERT INTO messages (sender, receiver, text) VALUES (?, ?, ?)`, [sender, receiver, text], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, messageId: this.lastID });
    });
});

// ============================================================
// 4. FALLBACK SIMULASYON YANIT MOTORU
// ============================================================
function generateFallbackAiReply(prompt, role, user, language, mentor_advices) {
    const q = prompt.toLowerCase();
    const isMentor = (role === 'danisman');

    if (q.includes("fal") || q.includes("burc") || q.includes("ask") || q.includes("sevgili")) {
        return "⛔ <strong>Kapsam Disi:</strong> Ben COD+ Teknik Mentoruyum. Kahve fali veya burc yorumlari kapsamadadir; yazilim dilleri ve mimari konularda danisabilirsiniz.";
    }
    if (q.includes("klon") || q.includes("danisman") || q.includes("tavsiye")) {
        return `🧠 <strong>Mentor Standartlari:</strong> Danismaninizin belirttigi gibi atomik fonksiyonlar, tip guvenligi ve temiz kod kurallarina sadik kaliniz.`;
    }
    if (q.includes("proje")) {
        return `💡 <strong>Oneri:</strong> '${language || 'JavaScript'}' ile Gercek Zamanli Gorev Panosu (Kanban) projesi olusturabilir, 'Projeler' sekmesinden arkadaslarinizi davet edebilirsiniz.`;
    }
    return `🤖 <strong>COD+ AI:</strong> Merhaba ${user || 'Gelistirici'}! Sorunuz alindi. Backend Gemini API baglantisi aktif edildiginde tam kapsamli uretici yanitlar gorunecektir.`;
}

// Sunucuyu Baslat
app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 COD+ 2026 API Sunucusu http://localhost:${PORT} adresinde aktif!`);
    console.log(`📡 Saglik Kontrolu: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
});
