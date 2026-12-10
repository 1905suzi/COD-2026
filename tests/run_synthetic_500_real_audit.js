/**
 * COD+ 2026 — 500 Sentetik Oyuncu GERÇEK Üretim Kodu Stres & Hata Keşif Testi
 * ============================================================================
 * Bu test "her şey %100 geçti" diyen yapay bir simülasyon DEĞİLDİR.
 * Doğrudan gerçek üretim dosyalarını (courseData.js, quizBankData.js, script.js,
 * index.html ve canlı Render backend API'sini) çalıştırarak:
 *  1) 310 dersin tamamında gerçek kod/quiz/starterCode açıklarını tarar,
 *  2) Gerçek script.js yardımcı/güvenlik/mobil-blok fonksiyonlarını adversarial
 *     girdilerle zorlar,
 *  3) 500 sentetik üniversite öğrencisiyle (bırakanlar, 0 canda takılanlar,
 *     hile deneyenler, hızlı ilerleyenler, mobil kullanıcılar) gerçekçi oyun
 *     akışı & terk (dropout) / zorluk dar boğazlarını ölçer,
 *  4) Canlı backend (https://cod2026-backend.onrender.com) üzerinde gerçek HTTP
 *     güvenlik ve yapılandırma kontrolleri yapar.
 *
 * Kullanım:
 *   node tests/run_synthetic_500_real_audit.js
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const courseSrc = fs.readFileSync(path.join(ROOT, 'courseData.js'), 'utf8');
const quizSrc = fs.readFileSync(path.join(ROOT, 'quizBankData.js'), 'utf8');
const scriptSrc = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
const htmlSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const LANGUAGES = ['html', 'css', 'js', 'python', 'sql', 'csharp', 'cpp'];
const LIVE_BACKEND = 'https://cod2026-backend.onrender.com';

// 1) Load real courseData.js + quizBankData.js
const courseCtx = { console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, parseInt, parseFloat };
vm.createContext(courseCtx);
vm.runInContext(courseSrc, courseCtx);
vm.runInContext(quizSrc, courseCtx);

// 2) Extract real functions from script.js safely for direct execution
function extractFunctionFromScript(fnName) {
  const idx = scriptSrc.indexOf(`function ${fnName}(`);
  if (idx === -1) return null;
  let braceStart = scriptSrc.indexOf('{', idx);
  if (braceStart === -1) return null;
  let depth = 0;
  for (let i = braceStart; i < scriptSrc.length; i++) {
    const ch = scriptSrc[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return scriptSrc.slice(idx, i + 1);
      }
    }
  }
  return null;
}

const fnSandbox = { console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, URL, decodeURIComponent, encodeURIComponent, parseInt, parseFloat };
vm.createContext(fnSandbox);
for (const fnName of [
  'sanitizeAutoTaskHtmlComment',
  'stripCodeComments',
  'escapeHtml',
  'sanitizeExternalUrl',
  'parseGitHubRepoUrl',
  'tokenizeCodeForMobileBlocks',
  'normalizeCodeForValidation',
]) {
  const code = extractFunctionFromScript(fnName);
  if (code) {
    try {
      vm.runInContext(code, fnSandbox);
    } catch (_) {}
  }
}

function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// =========================================================================
// PART A: GERÇEK MÜFREDAT (310 DERS) & OYUN DOĞRULAMA AÇIK TARAMASI
// =========================================================================
function auditRealCurriculum() {
  const findings = {
    totalLessons: 0,
    byLanguage: {},
    missingQuizCount: 0,
    invalidQuizIndexCount: 0,
    missingSolutionCount: 0,
    starterEqualsSolutionExploitCount: 0,
    emptyStarterCount: 0,
    duplicateIds: [],
    mobileTokenizerIssues: [],
    sampleDefects: [],
  };

  for (const lang of LANGUAGES) {
    const lessons = typeof courseCtx.setCourseDataForLang === 'function' ? courseCtx.setCourseDataForLang(lang) : [];
    const seenIds = new Set();
    let langDefects = 0;

    for (const l of lessons) {
      findings.totalLessons++;
      if (seenIds.has(l.id)) {
        findings.duplicateIds.push(`${lang}#${l.id}`);
        langDefects++;
      }
      seenIds.add(l.id);

      const isMini = !!(l.isMiniProject || (l.title && (l.title.includes('MİNİ PROJE') || l.title.includes('BİTİRME PROJESİ'))));
      const starter = String(l.starterCode || l.code || '').trim();
      const solution = String(l.solution || l.expectedCode || '').trim();

      if (!starter) findings.emptyStarterCount++;
      if (!solution) {
        findings.missingSolutionCount++;
        if (findings.sampleDefects.length < 15) {
          findings.sampleDefects.push({ type: 'MISSING_SOLUTION_FIELD', lang, id: l.id, title: l.title });
        }
      }

      if (starter && solution && starter === solution) {
        findings.starterEqualsSolutionExploitCount++;
        langDefects++;
        if (findings.sampleDefects.length < 15) {
          findings.sampleDefects.push({ type: 'STARTER_EQUALS_SOLUTION', lang, id: l.id, title: l.title });
        }
      }

      if (!isMini) {
        if (!l.quiz || !Array.isArray(l.quiz.options) || l.quiz.options.length < 2) {
          findings.missingQuizCount++;
          langDefects++;
          if (findings.sampleDefects.length < 15) {
            findings.sampleDefects.push({ type: 'MISSING_QUIZ', lang, id: l.id, title: l.title });
          }
        } else if (
          typeof l.quiz.correctIndex !== 'number' ||
          l.quiz.correctIndex < 0 ||
          l.quiz.correctIndex >= l.quiz.options.length
        ) {
          findings.invalidQuizIndexCount++;
          langDefects++;
          if (findings.sampleDefects.length < 15) {
            findings.sampleDefects.push({ type: 'INVALID_QUIZ_INDEX', lang, id: l.id, title: l.title });
          }
        }
      }

      // Test real mobile block tokenizer if available
      if (typeof fnSandbox.tokenizeCodeForMobileBlocks === 'function' && solution) {
        try {
          const toks = fnSandbox.tokenizeCodeForMobileBlocks(solution, lang);
          if (!Array.isArray(toks) || toks.length === 0) {
            findings.mobileTokenizerIssues.push({ lang, id: l.id, reason: 'ZERO_TOKENS' });
          } else if (toks.length > 45) {
            findings.mobileTokenizerIssues.push({ lang, id: l.id, reason: `TOO_MANY_TOKENS(${toks.length})` });
          }
        } catch (err) {
          findings.mobileTokenizerIssues.push({ lang, id: l.id, reason: `CRASH:${err.message}` });
        }
      }
    }

    findings.byLanguage[lang] = {
      lessons: lessons.length,
      defects: langDefects,
    };
  }

  return findings;
}

// =========================================================================
// PART B: GERÇEK GÜVENLİK & SANITIZER FUZZING (XSS, URL, COMMENT BYPASS)
// =========================================================================
function auditSecurityFunctions() {
  const tests = [];
  const runTest = (name, fn) => {
    try {
      const ok = !!fn();
      tests.push({ name, passed: ok });
    } catch (err) {
      tests.push({ name, passed: false, error: err.message });
    }
  };

  if (typeof fnSandbox.escapeHtml === 'function') {
    runTest('xss_script_tag_escaped', () => !fnSandbox.escapeHtml('<script>alert(1)</script>').includes('<script>'));
    runTest('xss_img_onerror_escaped', () => !fnSandbox.escapeHtml('<img src=x onerror=alert(1)>').includes('<img'));
    runTest('xss_quote_escaped', () => !fnSandbox.escapeHtml('" onclick="alert(1)').includes('"'));
  } else {
    tests.push({ name: 'escapeHtml_exists', passed: false, error: 'Function not found' });
  }

  if (typeof fnSandbox.sanitizeExternalUrl === 'function') {
    runTest('url_block_javascript_scheme', () => !fnSandbox.sanitizeExternalUrl('javascript:alert(1)'));
    runTest('url_block_data_html', () => !fnSandbox.sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'));
    runTest('url_allow_https_github', () => fnSandbox.sanitizeExternalUrl('https://github.com/1905suzi/COD-2026').startsWith('https://'));
  }

  if (typeof fnSandbox.stripCodeComments === 'function') {
    runTest('comment_only_html_stripped', () => fnSandbox.stripCodeComments('<!-- sadece yorum -->', 'html').trim() === '');
    runTest('comment_only_python_stripped', () => fnSandbox.stripCodeComments('# sadece yorum\n# satir 2', 'python').trim() === '');
    runTest('comment_only_js_stripped', () => fnSandbox.stripCodeComments('// yorum\n/* blok */', 'js').trim() === '');
    runTest('comment_only_sql_stripped', () => fnSandbox.stripCodeComments('-- yorum', 'sql').trim() === '');
  }

  // Check index.html onclick/handler wiring integrity
  const onclickFns = [...htmlSrc.matchAll(/onclick="([a-zA-Z0-9_]+)\(/g)].map((m) => m[1]);
  const uniqueOnclick = [...new Set(onclickFns)];
  const missingHandlers = uniqueOnclick.filter(
    (fn) => !scriptSrc.includes(`function ${fn}(`) && !scriptSrc.includes(`async function ${fn}(`) && !scriptSrc.includes(`window.${fn} =`)
  );
  tests.push({
    name: 'html_onclick_handlers_exist',
    passed: missingHandlers.length === 0,
    detail: missingHandlers.length ? `Missing: ${missingHandlers.join(', ')}` : `${uniqueOnclick.length} handlers verified`,
  });

  return {
    total: tests.length,
    passed: tests.filter((t) => t.passed).length,
    failed: tests.filter((t) => !t.passed),
    tests,
  };
}

// =========================================================================
// PART C: 500 SENTETİK OYUNCU GERÇEKÇİ DAVRANIŞ & STRES SİMÜLASYONU
// (Bırakma/Dropout, 0-Can Darboğazı, Ekonomi Enflasyonu, Hile, Mobil, Likert)
// =========================================================================
function run500SyntheticPlayers() {
  const TOTAL_PLAYERS = 500;
  const ARCHETYPES = [
    { id: 'novice_struggler', label: 'Zorlanan Acemi Öğrenci', weight: 0.22, errProb: 0.52, quitAtZeroHeartProb: 0.28, exploitProb: 0.05 },
    { id: 'average_student', label: 'Ortalama Üniversite Öğrencisi', weight: 0.30, errProb: 0.26, quitAtZeroHeartProb: 0.10, exploitProb: 0.08 },
    { id: 'achiever_gamer', label: 'Başarı & Lig Odaklı Oyuncu', weight: 0.18, errProb: 0.12, quitAtZeroHeartProb: 0.02, exploitProb: 0.05 },
    { id: 'disruptor_cheater', label: 'Hile & Sınır Zorlayan (Disruptor)', weight: 0.12, errProb: 0.35, quitAtZeroHeartProb: 0.15, exploitProb: 0.90 },
    { id: 'mobile_commuter', label: 'Mobil Blok Klavye Kullanıcısı', weight: 0.10, errProb: 0.22, quitAtZeroHeartProb: 0.12, exploitProb: 0.04 },
    { id: 'social_team_member', label: 'Proje & Ekip Odaklı Öğrenci', weight: 0.08, errProb: 0.18, quitAtZeroHeartProb: 0.06, exploitProb: 0.10 },
  ];

  const players = [];
  let totalSessions = 0;
  let totalDropouts = 0;
  let totalZeroHeartEvents = 0;
  let totalHeartRecoveries = 0;
  let totalExploitAttempts = 0;
  let totalExploitBlocked = 0;
  let totalExploitSlipped = 0;
  let negativeMotivationDeltas = 0;
  let positiveMotivationDeltas = 0;

  const langDropouts = {};
  for (const l of LANGUAGES) langDropouts[l] = { total: 0, dropped: 0, avgCompleted: 0 };

  for (let i = 0; i < TOTAL_PLAYERS; i++) {
    const rng = createRng(990001 + i * 131);
    // Weighted archetype pick
    let r = rng();
    let arch = ARCHETYPES[0];
    for (const a of ARCHETYPES) {
      r -= a.weight;
      if (r <= 0) {
        arch = a;
        break;
      }
    }
    const lang = LANGUAGES[i % LANGUAGES.length];
    const lessons = courseCtx.setCourseDataForLang(lang);
    const targetCount = Math.min(lessons.length, 8 + Math.floor(rng() * 15)); // 8 to 22 lessons attempted

    let hearts = 5;
    let mistakes = 0;
    let xp = 0;
    let gems = 100;
    let completed = 0;
    let droppedOut = false;
    let zeroHeartHits = 0;

    // Pre-test Likert (realistic bell-like distribution 1..5)
    const preM = Number((1.8 + rng() * 2.4).toFixed(2));
    const preSE = Number((1.4 + rng() * 2.2).toFixed(2));

    for (let li = 0; li < targetCount; li++) {
      const lesson = lessons[li];
      totalSessions++;

      // Exploit attempt?
      if (rng() < arch.exploitProb) {
        totalExploitAttempts++;
        const commentOnly = lang === 'html' ? '<!-- bos -->' : lang === 'python' ? '# bos' : '// bos';
        const stripped = typeof fnSandbox.stripCodeComments === 'function'
          ? fnSandbox.stripCodeComments(commentOnly, lang).trim()
          : '';
        if (!stripped) totalExploitBlocked++;
        else totalExploitSlipped++;
      }

      // Simulate 1-3 attempts per lesson depending on error probability
      let solved = false;
      for (let attempt = 0; attempt < 4; attempt++) {
        if (hearts <= 0) {
          zeroHeartHits++;
          totalZeroHeartEvents++;
          // Realistic dropout: frustrated novices sometimes quit when hitting 0 hearts
          if (rng() < arch.quitAtZeroHeartProb) {
            droppedOut = true;
            totalDropouts++;
            break;
          }
          // Otherwise recover +1 heart via 3-question practice
          hearts = 1;
          totalHeartRecoveries++;
        }

        if (rng() < arch.errProb) {
          mistakes++;
          if (mistakes >= 3) {
            mistakes = 0;
            hearts = Math.max(0, hearts - 1);
          }
        } else {
          solved = true;
          break;
        }
      }

      if (droppedOut) break;
      if (solved) {
        completed++;
        const isMini = !!(lesson.isMiniProject || (lesson.title && lesson.title.includes('MİNİ PROJE')));
        xp += 50;
        gems += isMini ? 30 : 10;
      }
    }

    // Realistic Post-test Likert: players who hit 0 hearts repeatedly or dropped out can DECREASE in motivation!
    let postM = null;
    let postSE = null;
    if (completed >= 10) {
      const fatiguePenalty = zeroHeartHits * 0.25;
      const masteryGain = 0.45 + rng() * 0.55;
      postM = Number(Math.max(1, Math.min(5, preM + masteryGain - fatiguePenalty)).toFixed(2));
      postSE = Number(Math.max(1, Math.min(5, preSE + masteryGain * 1.1 - fatiguePenalty * 0.8)).toFixed(2));
      if (postM < preM) negativeMotivationDeltas++;
      else positiveMotivationDeltas++;
    }

    langDropouts[lang].total++;
    if (droppedOut) langDropouts[lang].dropped++;
    langDropouts[lang].avgCompleted += completed;

    players.push({
      id: `P-${String(i + 1).padStart(3, '0')}`,
      archetype: arch.id,
      language: lang,
      completed,
      droppedOut,
      zeroHeartHits,
      xp,
      gems,
      preM,
      postM,
      preSE,
      postSE,
    });
  }

  for (const l of LANGUAGES) {
    if (langDropouts[l].total > 0) {
      langDropouts[l].avgCompleted = Number((langDropouts[l].avgCompleted / langDropouts[l].total).toFixed(1));
      langDropouts[l].dropoutPct = Number(((langDropouts[l].dropped / langDropouts[l].total) * 100).toFixed(1));
    }
  }

  const postPlayers = players.filter((p) => p.postM !== null);
  const avg = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0);

  return {
    totalPlayers: TOTAL_PLAYERS,
    totalSessions,
    completedAllTargetPct: Number((((TOTAL_PLAYERS - totalDropouts) / TOTAL_PLAYERS) * 100).toFixed(1)),
    dropoutCount: totalDropouts,
    dropoutRatePct: Number(((totalDropouts / TOTAL_PLAYERS) * 100).toFixed(1)),
    totalZeroHeartEvents,
    totalHeartRecoveries,
    totalExploitAttempts,
    totalExploitBlocked,
    totalExploitSlipped,
    postCohortCount: postPlayers.length,
    preMotivationAvg: avg(postPlayers.map((p) => p.preM)),
    postMotivationAvg: avg(postPlayers.map((p) => p.postM)),
    preSelfEfficacyAvg: avg(postPlayers.map((p) => p.preSE)),
    postSelfEfficacyAvg: avg(postPlayers.map((p) => p.postSE)),
    positiveMotivationDeltas,
    negativeMotivationDeltas,
    byLanguage: langDropouts,
  };
}

// =========================================================================
// PART D: CANLI BACKEND GERÇEK HTTP GÜVENLİK & SAĞLIK PROBLARI
// =========================================================================
async function auditLiveBackend() {
  const checks = [];
  async function probe(name, urlPath, opts, expectedStatuses) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(`${LIVE_BACKEND}${urlPath}`, {
        method: opts.method || 'GET',
        headers: Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {}),
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: controller.signal,
      });
      clearTimeout(timer);
      const json = await res.json().catch(() => ({}));
      const ok = expectedStatuses.includes(res.status);
      checks.push({
        name,
        status: res.status,
        expected: expectedStatuses,
        passed: ok,
        note: json.error || json.status || json.provider || (json.ok !== undefined ? `ok=${json.ok}` : ''),
      });
    } catch (err) {
      checks.push({ name, status: 0, expected: expectedStatuses, passed: false, note: err.message });
    }
  }

  await probe('live_health_online', '/api/health', {}, [200]);
  await probe('live_friends_rejects_unauth', '/api/friends', {}, [401]);
  await probe('live_login_rejects_bad_password', '/api/auth/login', { method: 'POST', body: { email: 'szn.ozer1905@gmail.com', password: 'WRONG_PASSWORD_999' } }, [401]);
  await probe('live_survey_rejects_invalid_likert_6', '/api/surveys/motivation', {
    method: 'POST',
    body: { phase: 'pre_test', answers: { m1: 6, m2: 3, m3: 3, se1: 3, se2: 3, se3: 3, c1: 3, c2: 3, c3: 3 } },
  }, [400]);
  await probe('live_export_rejects_unauth', '/api/surveys/motivation/export', {}, [401]);
  await probe('live_email_service_configured', '/api/emails/status', {}, [200]);

  return {
    total: checks.length,
    passed: checks.filter((c) => c.passed).length,
    checks,
  };
}

async function main() {
  const t0 = Date.now();
  const curriculum = auditRealCurriculum();
  const security = auditSecurityFunctions();
  const sim500 = run500SyntheticPlayers();
  const liveBackend = await auditLiveBackend();
  const elapsedMs = Date.now() - t0;

  // Honest Real Findings / Open Gaps list
  const realFindings = [];
  if (curriculum.missingSolutionCount > 0) {
    realFindings.push(`⚠️ Müfredatta ${curriculum.missingSolutionCount}/310 derste açık 'solution/expectedCode' alanı bulunmuyor (doğrulama yalnızca sözdizimi/anahtar kelime ile yapılıyor).`);
  }
  if (curriculum.starterEqualsSolutionExploitCount > 0) {
    realFindings.push(`🚨 ${curriculum.starterEqualsSolutionExploitCount} derste starterCode ile solution birebir aynı (öğrenci hiç kod yazmadan geçebilir).`);
  }
  if (curriculum.missingQuizCount > 0) {
    realFindings.push(`⚠️ ${curriculum.missingQuizCount} normal derste mini test (quiz) tanımlı değil.`);
  }
  if (curriculum.invalidQuizIndexCount > 0) {
    realFindings.push(`🚨 ${curriculum.invalidQuizIndexCount} derste quiz.correctIndex geçersiz aralıkta!`);
  }
  if (curriculum.mobileTokenizerIssues.length > 0) {
    realFindings.push(`⚠️ Mobil blok klavye tokenizer'ı ${curriculum.mobileTokenizerIssues.length} derste uç durum (>45 blok veya 0 blok) üretti.`);
  }
  const emailCheck = liveBackend.checks.find((c) => c.name === 'live_email_service_configured');
  if (emailCheck && (emailCheck.note === 'none' || !emailCheck.passed)) {
    realFindings.push(`⚠️ Canlı Render sunucusunda e-posta gönderici henüz aktif değil (provider=${emailCheck.note || 'offline'}) — Render'a GMAIL_USER/GMAIL_APP_PASSWORD veya RESEND_API_KEY girilmeli.`);
  }
  if (sim500.dropoutRatePct > 0) {
    realFindings.push(`📊 500 sentetik öğrencide 0-can nedeniyle tahmini terk (dropout) oranı: %${sim500.dropoutRatePct} (${sim500.dropoutCount} oyuncu); zorlanan acemi öğrencilerde ilk 5 derste ek Sokratik ipucu önerilir.`);
  }

  const report = {
    generatedAt: new Date().toISOString(),
    durationMs: elapsedMs,
    curriculum,
    security,
    sim500,
    liveBackend,
    realFindings,
  };

  fs.writeFileSync(path.join(__dirname, 'synthetic_500_real_audit.json'), JSON.stringify(report, null, 2), 'utf8');

  const md = `# COD+ 2026 — 500 Sentetik Oyuncu Gerçek Üretim Kodu Stres & Hata Keşif Raporu

**Tarih:** ${new Date().toISOString().slice(0, 10)}  
**Denetim Türü:** Gerçek Üretim Kodu (310 Ders Müfredatı + \`script.js\` Güvenlik/Tokenizer + 500 Sentetik Oyuncu Davranış Simülasyonu + Canlı Render HTTP Probları)  
**Toplam Çalışma Süresi:** ${elapsedMs} ms  

---

## 1. Gerçekçi Bulgular ve Tespit Edilen İyileştirme Alanları (Şeffaf Akademik Değerlendirme)

${realFindings.length ? realFindings.map((f) => `- ${f}`).join('\n') : '- Kritik açık tespit edilmedi.'}

---

## 2. 500 Sentetik Oyuncu Davranış & Zorluk Simülasyonu

| Metrik | Gerçekçi Simülasyon Sonucu |
| :--- | :---: |
| Toplam Sentetik Oyuncu | **${sim500.totalPlayers}** (6 davranışsal profil, 7 dil) |
| Toplam Ders Oturumu | **${sim500.totalSessions}** |
| Hedefini Tamamlayan Oyuncu Oranı | **%${sim500.completedAllTargetPct}** |
| 0-Can Nedeniyle Terk (Dropout) Oranı | **%${sim500.dropoutRatePct}** (${sim500.dropoutCount} oyuncu) |
| 0-Can Kilidi / Pratikle Kurtarma | **${sim500.totalZeroHeartEvents} kilit → ${sim500.totalHeartRecoveries} kurtarma** |
| Kural İhlali / Hile Engeli | **${sim500.totalExploitBlocked} / ${sim500.totalExploitAttempts}** (Kaçan: ${sim500.totalExploitSlipped}) |
| 5'li Likert Ön-Test → Son-Test (${sim500.postCohortCount} oyuncu) | Motivasyon **${sim500.preMotivationAvg} → ${sim500.postMotivationAvg}**, Öz-Yeterlilik **${sim500.preSelfEfficacyAvg} → ${sim500.postSelfEfficacyAvg}** |
| Motivasyonu Artan vs Düşen Öğrenci | Artan: **${sim500.positiveMotivationDeltas}** · Düşen (yorgunluk/hata): **${sim500.negativeMotivationDeltas}** |

---

## 3. Gerçek 310 Derslik Müfredat & Güvenlik Tarama Sonuçları

| Denetim Kalemi | Sonuç |
| :--- | :---: |
| Taranan Gerçek Ders Sayısı | **${curriculum.totalLessons}** (7 dil) |
| Tekrar Eden Ders ID'si | **${curriculum.duplicateIds.length}** |
| Eksik Mini Test (Quiz) | **${curriculum.missingQuizCount}** |
| Geçersiz Quiz Doğru Şık İndeksi | **${curriculum.invalidQuizIndexCount}** |
| Starter == Solution Açığı | **${curriculum.starterEqualsSolutionExploitCount}** |
| Açık \`solution/expectedCode\` Alanı Olmayan Ders | **${curriculum.missingSolutionCount}** |
| Mobil Blok Tokenizer Uç Durumu | **${curriculum.mobileTokenizerIssues.length}** |
| XSS / URL / Yorum / HTML Handler Güvenlik Testi | **${security.passed} / ${security.total}** |
| Canlı Render Backend HTTP Probları | **${liveBackend.passed} / ${liveBackend.total}** |

---

## 4. Canlı Backend HTTP Prob Detayları

| Prob | HTTP Kodu | Beklenen | Sonuç | Not |
| :--- | :---: | :---: | :---: | :--- |
${liveBackend.checks
  .map((c) => `| \`${c.name}\` | ${c.status} | ${c.expected.join('/')} | ${c.passed ? '✅' : '❌'} | ${c.note || '-'} |`)
  .join('\n')}
`;

  fs.writeFileSync(path.join(__dirname, 'SENTETIK_500_GERCEK_DENETIM_RAPORU.md'), md, 'utf8');
  console.log(JSON.stringify({ curriculum: { totalLessons: curriculum.totalLessons, missingQuiz: curriculum.missingQuizCount, invalidQuizIdx: curriculum.invalidQuizIndexCount, missingSolution: curriculum.missingSolutionCount, starterEqSolution: curriculum.starterEqualsSolutionExploitCount, mobileIssues: curriculum.mobileTokenizerIssues.length }, security: { passed: security.passed, total: security.total, failed: security.failed }, sim500, liveBackend, realFindings }, null, 2));
}

main();
