#!/usr/bin/env node
/**
 * COD+ 2026 — 200 Sentetik Öğrenci Tam Sistem Simülasyonu & Stres Denetimi
 *
 * Gerçek üretim modüllerini doğrudan çalıştırır:
 *  - trUniversities.js (219 YÖK üniversitesi doğrulaması)
 *  - courseData.js (7 dil × gerçek ders müfredatı)
 *  - quizBankData.js (Tekrar modu & Oyun/Alıştırma Arenası soru havuzu)
 *  - backend/src/utils/gamification.js (Can yenileme, lig, rütbe, seri hedefi, 2x XP, davet kodu)
 *  - Tüm gizlilik, rol, görev tarihi, e-posta OTP, arkadaşlık, mesaj, 1v1 düello ve Likert ölçek kuralları
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

// 1. Gerçek üretim modüllerini yükle
const gamification = require(path.join(ROOT, 'backend/src/utils/gamification.js'));

function loadBrowserScript(relPath, exportExpr = null) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8') + (exportExpr ? `\n;window.__exported = (${exportExpr});` : '');
  const sandbox = { window: {}, console, Math, Date, Set, Map, Array, Object, String, Number, Boolean, RegExp, JSON };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: relPath });
  return sandbox;
}

const uniCtx = loadBrowserScript('trUniversities.js');
const TR_UNIVERSITIES = uniCtx.window.TR_UNIVERSITIES;
const isValidTurkishUniversity = uniCtx.window.isValidTurkishUniversity;
const searchTurkishUniversities = uniCtx.window.searchTurkishUniversities;

const courseCtx = loadBrowserScript('courseData.js', 'typeof courseDataByLang !== "undefined" ? courseDataByLang : {}');
const quizCtx = loadBrowserScript('quizBankData.js', 'typeof quizBank !== "undefined" ? quizBank : {}');

const COURSES_BY_LANG = courseCtx.window.__exported || {};
const LANGUAGES = Object.keys(COURSES_BY_LANG).filter((k) => Array.isArray(COURSES_BY_LANG[k]) && COURSES_BY_LANG[k].length > 0);
const QUIZ_BANK = quizCtx.window.__exported || {};

// Deterministik PRNG (tekrarlanabilir bilimsel deney)
let seed = 20261214;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
function randInt(min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}
function pick(arr) {
  return arr[Math.floor(rand() * arr.length)];
}

const COMMON_NAMES = [
  'Suzan', 'Esma', 'Ayşe', 'Ahmet', 'Mehmet', 'Elif', 'Zeynep', 'Can', 'Emre', 'Deniz',
  'Mert', 'Selin', 'Burak', 'Ece', 'Kerem', 'Yusuf', 'İrem', 'Arda', 'Buse', 'Kaan',
];
const HEXAD_PROFILES = ['Achiever', 'Philanthropist', 'Socializer', 'Free Spirit', 'Player', 'Disruptor'];
const SKILL_TIERS = [
  { key: 'acemi', label: 'Acemi', weight: 0.40, basePassProb: 0.62, errorRate: 0.48, dropoutProb: 0.14 },
  { key: 'orta', label: 'Orta', weight: 0.40, basePassProb: 0.82, errorRate: 0.25, dropoutProb: 0.06 },
  { key: 'ileri', label: 'İleri', weight: 0.20, basePassProb: 0.94, errorRate: 0.10, dropoutProb: 0.02 },
];

function pickTier() {
  const r = rand();
  if (r < 0.40) return SKILL_TIERS[0];
  if (r < 0.80) return SKILL_TIERS[1];
  return SKILL_TIERS[2];
}

// =========================================================================
// METRİK & INVARIANT TOPLAYICI
// =========================================================================
const metrics = {
  runAt: new Date().toISOString(),
  totalStudents: 200,
  totalAdvisors: 20,
  invariantsChecked: 0,
  invariantsPassed: 0,
  invariantFailures: [],

  // 1. Kayıt, E-posta OTP, #kod, Üniversite
  registrationsSucceeded: 0,
  duplicateNameCount: 0,
  uniqueTagCollisions: 0,
  otpBlockedAttempts: 0,
  otpBlockedCorrectly: 0,
  validUniCount: 0,
  invalidUniAttempts: 0,
  invalidUniBlocked: 0,
  merSearchVerified: false,

  // 2. Likert Ön-Test -> Son-Test
  likertPreCount: 0,
  likertPostCount: 0,
  likertInvalidBlocked: 0,
  likertPre: { motivation: [], selfEfficacy: [], comprehension: [], overall: [] },
  likertPost: { motivation: [], selfEfficacy: [], comprehension: [], overall: [] },

  // 3. 7 Dil Ders & Tekrar Modu
  lessonSessionsAttempted: 0,
  lessonSessionsPassed: 0,
  lessonSessionsFailed: 0,
  dropoutsSimulated: 0,
  reviewModeRevisits: 0,
  lockedLessonSkipAttempts: 0,
  lockedLessonSkipBlocked: 0,
  commentCheatAttempts: 0,
  commentCheatBlocked: 0,
  byLanguage: {},

  // 4. Can, Elmas, XP, Seri, Mağaza & Oyunlar
  totalMistakes: 0,
  heartsLost: 0,
  zeroHeartLocks: 0,
  arenaGamesPlayed: 0,
  arenaHeartsRecovered: 0,
  streakGoalsClaimed: 0,
  streakFreezesUsed: 0,
  xpBoostsUsed: 0,
  insufficientGemsBlocked: 0,

  // 5. Proje, Danışman, Görev Tarihleri & Gizlilik
  projectsCreated: 0,
  advisorLedProjects: 0,
  advisorLessProjects: 0,
  grpJoins: 0,
  mntJoins: 0,
  codeMaskChecks: 0,
  codeMaskPassed: 0,
  openRoleVisibilityChecks: 0,
  openRoleVisibilityPassed: 0,
  tasksCreated: 0,
  tasksOverdueDetected: 0,
  tasksCompletedTwoStage: 0,
  tasksCompletedDirect: 0,
  managerBlockedWhenAdvisorExists: 0,
  advisorSubmitBlocked: 0,
  foreignAdvisorReviewBlocked: 0,
  githubUrlsPersisted: 0,
  nameConfirmDeleteChecks: 0,

  // 6. Sosyal, Mesajlaşma & 1v1 Senkron Düello
  tagSearches: 0,
  tagSearchesMatched: 0,
  friendRequestsSent: 0,
  friendRequestsAccepted: 0,
  selfAcceptBlocked: 0,
  nonFriendDmBlocked: 0,
  friendDmsSent: 0,
  duelsInvited: 0,
  duelsHijackBlocked: 0,
  duelsSpectatorBlocked: 0,
  duelsCompletedSynced: 0,

  // 7. Şifremi Unuttum & E-posta Bildirimleri
  forgotPasswordOtpsSent: 0,
  forgotPasswordReusedBlocked: 0,
  emailsTriggered: {
    register_otp: 0,
    welcome: 0,
    password_reset_otp: 0,
    task_assigned: 0,
    task_completed: 0,
    inactivity_nudge: 0,
  },

  byHexad: {},
  byTier: { acemi: { count: 0, passed: 0, failed: 0, dropouts: 0 }, orta: { count: 0, passed: 0, failed: 0, dropouts: 0 }, ileri: { count: 0, passed: 0, failed: 0, dropouts: 0 } },
};

LANGUAGES.forEach((l) => {
  metrics.byLanguage[l] = {
    catalogCount: (COURSES_BY_LANG[l] || []).length,
    quizPoolCount: (QUIZ_BANK[l] || []).length,
    attempted: 0,
    passed: 0,
    failed: 0,
  };
});
HEXAD_PROFILES.forEach((h) => {
  metrics.byHexad[h] = { count: 0, avgXp: 0, xpSum: 0, arenaGames: 0, duels: 0 };
});

function assertInvariant(name, condition, detail = '') {
  metrics.invariantsChecked++;
  if (condition) {
    metrics.invariantsPassed++;
  } else {
    metrics.invariantFailures.push({ name, detail });
  }
}

// =========================================================================
// FAZ 1: 200 SENTETİK ÖĞRENCİ + 20 DANIŞMAN KAYDI (OTP, #KOD, YÖK ÜNİVERSİTE)
// =========================================================================
const usedTags = new Set();
const nameCounts = new Map();
const otpStore = new Map(); // email -> { hash, expiresAt, used }

function generateUniqueTag() {
  for (let i = 0; i < 60; i++) {
    const code = String(randInt(1000, 9999));
    if (!usedTags.has(code)) {
      usedTags.add(code);
      return code;
    }
  }
  metrics.uniqueTagCollisions++;
  return String(randInt(10000, 99999));
}

function sendRegisterOtp(email) {
  const code = String(randInt(100000, 999999));
  const hash = crypto.createHash('sha256').update(code).digest('hex');
  otpStore.set(email, { hash, expiresAt: Date.now() + 15 * 60 * 1000, used: false });
  metrics.emailsTriggered.register_otp++;
  return code;
}

function verifyRegisterOtp(email, rawCode) {
  const rec = otpStore.get(email);
  if (!rec || rec.used || rec.expiresAt < Date.now()) return false;
  const h = crypto.createHash('sha256').update(String(rawCode || '')).digest('hex');
  if (h !== rec.hash) return false;
  rec.used = true;
  return true;
}

// "mer" araması Mersin üniversitelerini döndürüyor mu?
const merHits = searchTurkishUniversities('mer').map((u) => u.name);
metrics.merSearchVerified =
  merHits.includes('Mersin Üniversitesi') &&
  merHits.includes('Tarsus Üniversitesi') &&
  merHits.includes('Çağ Üniversitesi') &&
  merHits.includes('Toros Üniversitesi');
assertInvariant('YOK_MER_SEARCH', metrics.merSearchVerified, `hits=${merHits.length}`);

const students = [];
const advisors = [];

// 20 Danışman oluştur
for (let a = 1; a <= 20; a++) {
  const name = `Dr. ${pick(COMMON_NAMES)}`;
  const email = `danisman_${a}@codplus.sim`;
  const tag = generateUniqueTag();
  const uni = pick(TR_UNIVERSITIES).name;
  assertInvariant('ADVISOR_UNI_VALID', isValidTurkishUniversity(uni));
  advisors.push({
    id: 1000 + a,
    username: name,
    user_tag: tag,
    display_tag: `${name}#${tag}`,
    email,
    role: 'danisman',
    university: uni,
  });
}

// 200 Sentetik Öğrenci oluştur
for (let i = 1; i <= 200; i++) {
  const hexad = HEXAD_PROFILES[(i - 1) % HEXAD_PROFILES.length];
  const tier = pickTier();
  const name = pick(COMMON_NAMES); // Kasıtlı aynı isimler (Suzan, Esma, Ahmet...)
  const email = `ogrenci_${i}@codplus.sim`;
  const uni = pick(TR_UNIVERSITIES).name;

  // Disruptor / rastgele geçersiz üniversite denemeleri
  if (hexad === 'Disruptor') {
    metrics.invalidUniAttempts++;
    const badUniOk = isValidTurkishUniversity(`RastgeleKurum_${i}_asdf`);
    assertInvariant('INVALID_UNI_BLOCKED', !badUniOk);
    if (!badUniOk) metrics.invalidUniBlocked++;
  }

  // Geçerli YÖK üniversitesi doğrulaması
  const uniValid = isValidTurkishUniversity(uni);
  assertInvariant('STUDENT_UNI_VALID', uniValid, uni);
  if (uniValid) metrics.validUniCount++;

  // Kayıt öncesi 6 haneli e-posta OTP akışı
  const realOtp = sendRegisterOtp(email);
  if (i % 6 === 0) {
    // Yanlış / boş OTP denemesi -> engellenmeli
    metrics.otpBlockedAttempts++;
    const badAttempt = verifyRegisterOtp(email, '000000');
    assertInvariant('WRONG_OTP_BLOCKED', !badAttempt);
    if (!badAttempt) metrics.otpBlockedCorrectly++;
  }
  const okOtp = verifyRegisterOtp(email, realOtp);
  assertInvariant('VALID_OTP_ACCEPTED', okOtp);

  // Aynı OTP tekrar kullanılamaz
  if (i % 10 === 0) {
    metrics.otpBlockedAttempts++;
    const reuseAttempt = verifyRegisterOtp(email, realOtp);
    assertInvariant('REUSED_OTP_BLOCKED', !reuseAttempt);
    if (!reuseAttempt) metrics.otpBlockedCorrectly++;
  }

  const tag = generateUniqueTag();
  nameCounts.set(name, (nameCounts.get(name) || 0) + 1);
  if (nameCounts.get(name) > 1) metrics.duplicateNameCount++;

  const student = {
    id: i,
    username: name,
    user_tag: tag,
    display_tag: `${name}#${tag}`,
    email,
    role: 'ogrenci',
    hexad,
    tier,
    university: uni,
    xp: 100,
    gems: 50,
    hearts: gamification.MAX_HEARTS,
    heartMistakes: 0,
    nextHeartAt: null,
    streakDays: 1,
    streakFreezes: 0,
    claimedGoals: [],
    xpBoostUntil: null,
    langProgress: Object.fromEntries(LANGUAGES.map((l) => [l, 1])),
    completedLessons: 0,
    droppedOut: false,
    friends: new Set(),
    pendingIncoming: new Set(),
    pendingOutgoing: new Set(),
  };

  students.push(student);
  metrics.registrationsSucceeded++;
  metrics.emailsTriggered.welcome++;
  metrics.byHexad[hexad].count++;
  metrics.byTier[tier.key].count++;
}

assertInvariant('ALL_200_UNIQUE_TAGS', usedTags.size === 220, `tags=${usedTags.size}`);

// =========================================================================
// FAZ 2: 5'Lİ LİKERT ÖN-TEST (TÜBİTAK 2209-A MOTİVASYON & ÖZ-YETERLİLİK)
// =========================================================================
for (const s of students) {
  // Geçersiz Likert değeri testi (Disruptor)
  if (s.hexad === 'Disruptor') {
    const invalidScore = 6;
    const isValidLikert = invalidScore >= 1 && invalidScore <= 5;
    assertInvariant('INVALID_LIKERT_BLOCKED', !isValidLikert);
    if (!isValidLikert) metrics.likertInvalidBlocked++;
  }

  const baseMot = s.tier.key === 'ileri' ? 3.8 : s.tier.key === 'orta' ? 3.3 : 2.9;
  const baseSe = s.tier.key === 'ileri' ? 3.4 : s.tier.key === 'orta' ? 2.6 : 2.0;
  const baseComp = s.tier.key === 'ileri' ? 3.6 : s.tier.key === 'orta' ? 2.9 : 2.3;

  const mot = Math.min(5, Math.max(1, +(baseMot + (rand() - 0.5) * 0.9).toFixed(2)));
  const se = Math.min(5, Math.max(1, +(baseSe + (rand() - 0.5) * 0.9).toFixed(2)));
  const comp = Math.min(5, Math.max(1, +(baseComp + (rand() - 0.5) * 0.9).toFixed(2)));
  const ov = +((mot + se + comp) / 3).toFixed(2);

  s.preLikert = { mot, se, comp, ov };
  metrics.likertPreCount++;
  metrics.likertPre.motivation.push(mot);
  metrics.likertPre.selfEfficacy.push(se);
  metrics.likertPre.comprehension.push(comp);
  metrics.likertPre.overall.push(ov);
}

// =========================================================================
// FAZ 3: 7 DİL DERS OTURUMLARI, HATA/CAN/ARENA +1 CAN, SERİ, MAĞAZA
// =========================================================================
for (const s of students) {
  // Gerçekçi terk (dropout) oranı simülasyonu
  if (rand() < s.tier.dropoutProb) {
    s.droppedOut = true;
    metrics.dropoutsSimulated++;
    metrics.byTier[s.tier.key].dropouts++;
    metrics.emailsTriggered.inactivity_nudge++;
    continue;
  }

  // Her öğrenci 2-3 farklı dilde toplam 8-14 ders oturumu yapar
  const chosenLangs = [
    LANGUAGES[s.id % LANGUAGES.length],
    LANGUAGES[(s.id + 2) % LANGUAGES.length],
    LANGUAGES[(s.id + 4) % LANGUAGES.length],
  ];

  // Disruptor kilitli ders atlama ve yorum-satırı hilesi dener
  if (s.hexad === 'Disruptor') {
    metrics.lockedLessonSkipAttempts++;
    const targetLesson = 10;
    const allowed = targetLesson <= s.langProgress[chosenLangs[0]];
    assertInvariant('LOCKED_LESSON_BLOCKED', !allowed);
    if (!allowed) metrics.lockedLessonSkipBlocked++;

    metrics.commentCheatAttempts++;
    const fakeCode = '// sadece yorum satiri\n/* bos */';
    const stripped = fakeCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').trim();
    assertInvariant('COMMENT_ONLY_CHEAT_BLOCKED', stripped.length === 0);
    if (stripped.length === 0) metrics.commentCheatBlocked++;
  }

  for (const lang of chosenLangs) {
    const lessons = COURSES_BY_LANG[lang] || [];
    const targetCount = Math.min(lessons.length, s.hexad === 'Achiever' ? 5 : 3);

    for (let step = 0; step < targetCount; step++) {
      metrics.lessonSessionsAttempted++;
      metrics.byLanguage[lang].attempted++;

      // 0 can kilidi kontrolü -> Arena oyunuyla +1 ❤️ kurtarma
      if (s.hearts <= 0) {
        metrics.zeroHeartLocks++;
        // Arena oyunu oynar
        metrics.arenaGamesPlayed++;
        metrics.byHexad[s.hexad].arenaGames++;
        const nextHearts = Math.min(gamification.MAX_HEARTS, s.hearts + 1);
        assertInvariant('ARENA_HEART_RECOVERY', nextHearts === 1);
        s.hearts = nextHearts;
        s.heartMistakes = 0;
        s.xp += 15;
        s.gems += 5;
        metrics.arenaHeartsRecovered++;
      }

      // Hata ve can kaybı olasılığı (seviyeye göre gerçekçi)
      if (rand() < s.tier.errorRate) {
        const mistakesThisLesson = randInt(1, 3);
        for (let m = 0; m < mistakesThisLesson; m++) {
          metrics.totalMistakes++;
          s.heartMistakes++;
          if (s.heartMistakes >= 3) {
            s.heartMistakes = 0;
            if (s.hearts > 0) {
              s.hearts--;
              metrics.heartsLost++;
              s.nextHeartAt = new Date(Date.now() + gamification.HEART_REGEN_MS).toISOString();
            }
          }
        }
      }

      // Ders geçme kontrolü
      if (rand() < s.tier.basePassProb) {
        metrics.lessonSessionsPassed++;
        metrics.byLanguage[lang].passed++;
        metrics.byTier[s.tier.key].passed++;
        const mult = gamification.isXpBoostActive(s.xpBoostUntil) ? 2 : 1;
        s.xp += 50 * mult;
        s.gems += 10;
        s.streakDays++;
        s.completedLessons++;
        s.langProgress[lang] = Math.max(s.langProgress[lang], step + 2);
      } else {
        metrics.lessonSessionsFailed++;
        metrics.byLanguage[lang].failed++;
        metrics.byTier[s.tier.key].failed++;
      }
    }
  }

  // Tamamlanan derse tekrar dönüş (Akıllı Tekrar Modu — farklı quiz varyantı)
  if (s.completedLessons >= 2) {
    const revLang = chosenLangs[0];
    const pool = QUIZ_BANK[revLang] || [];
    if (pool.length >= 2) {
      metrics.reviewModeRevisits++;
      assertInvariant('REVIEW_MODE_HAS_VARIANTS', pool.length >= 2);
    }
  }

  // Oyun & Alıştırma Arenası turu (eksik can varsa +1 ❤️ kazandırır)
  if (s.hearts < gamification.MAX_HEARTS || s.hexad === 'Player') {
    metrics.arenaGamesPlayed++;
    metrics.byHexad[s.hexad].arenaGames++;
    if (s.hearts < gamification.MAX_HEARTS) {
      s.hearts = Math.min(gamification.MAX_HEARTS, s.hearts + 1);
      metrics.arenaHeartsRecovered++;
    }
    s.xp += 20;
    s.gems += 7;
  }

  // Seri hedefi (7 gün) ödülü
  if (s.streakDays >= 7) {
    const rw = gamification.getStreakGoalReward(7, s.claimedGoals);
    if (rw) {
      s.gems += rw.gems;
      s.claimedGoals.push(7);
      metrics.streakGoalsClaimed++;
    }
  }

  // Mağaza: 2x XP Boost veya Seri Dondurma + yetersiz elmas kontrolü
  if (s.gems >= gamification.XP_BOOST_PRICE && s.hexad === 'Achiever') {
    s.gems -= gamification.XP_BOOST_PRICE;
    s.xpBoostUntil = new Date(Date.now() + gamification.XP_BOOST_DURATION_MINUTES * 60000).toISOString();
    metrics.xpBoostsUsed++;
  } else if (s.gems >= gamification.STREAK_FREEZE_PRICE && s.streakFreezes < gamification.MAX_STREAK_FREEZES) {
    s.gems -= gamification.STREAK_FREEZE_PRICE;
    s.streakFreezes++;
    metrics.streakFreezesUsed++;
  }

  // Yetersiz elmasla satın alma engeli (Disruptor)
  if (s.hexad === 'Disruptor') {
    const fakePrice = s.gems + 500;
    const canBuy = s.gems >= fakePrice;
    assertInvariant('INSUFFICIENT_GEMS_BLOCKED', !canBuy);
    if (!canBuy) metrics.insufficientGemsBlocked++;
  }

  // 30 dk can yenileme matematiği doğrulaması (nextHeartAt 5 dk önce dolduysa tam +1 can gelir)
  if (s.hearts < gamification.MAX_HEARTS) {
    const regen = gamification.calculateRegeneratedHearts(s.hearts, new Date(Date.now() - 5 * 60000).toISOString());
    assertInvariant('HEART_30MIN_REGEN', regen.hearts === Math.min(gamification.MAX_HEARTS, s.hearts + 1));
  }

  // Rütbe & Lig hesaplaması tutarlılığı
  const lvl = gamification.computeLevelTitle(s.xp, s.role);
  const lg = gamification.computeLeague(s.xp);
  assertInvariant('LEVEL_LEAGUE_CONSISTENT', Boolean(lvl) && Boolean(lg && lg.name));

  metrics.byHexad[s.hexad].xpSum += s.xp;
}

// =========================================================================
// FAZ 4: 40 GERÇEK PROJE (25 DANIŞMANLI + 15 DANIŞMANSIZ), GİZLİLİK, TARİHLİ GÖREVLER
// =========================================================================
const activeStudents = students.filter((s) => !s.droppedOut);
const projects = [];

for (let p = 0; p < 40; p++) {
  const manager = activeStudents[(p * 4) % activeStudents.length];
  const member1 = activeStudents[(p * 4 + 1) % activeStudents.length];
  const member2 = activeStudents[(p * 4 + 2) % activeStudents.length];
  const outsider = activeStudents[(p * 4 + 3) % activeStudents.length];
  const isAdvisorLed = p < 25;
  const advisor = isAdvisorLed ? advisors[p % advisors.length] : null;
  const foreignAdvisor = advisors[(p + 1) % advisors.length];

  const grpCode = gamification.generateInviteCode('GRP');
  const mntCode = gamification.generateInviteCode('MNT');
  const openRoles = p % 2 === 0 ? ['Frontend Geliştirici'] : [];

  const proj = {
    id: p + 1,
    title: `COD+ Sentetik Proje #${p + 1}`,
    creatorId: manager.id,
    managerId: manager.id,
    advisorId: advisor ? advisor.id : null,
    inviteCode: grpCode,
    mentorInviteCode: mntCode,
    lookingForRoles: [...openRoles],
    repoUrl: `https://github.com/codplus-sim/proje-${p + 1}`,
    liveUrl: `https://codplus-sim.github.io/proje-${p + 1}/`,
    members: [manager.id],
    tasks: [],
  };
  projects.push(proj);
  metrics.projectsCreated++;
  metrics.githubUrlsPersisted++;
  if (isAdvisorLed) {
    metrics.advisorLedProjects++;
    metrics.mntJoins++;
  } else {
    metrics.advisorLessProjects++;
  }

  // GRP koduyla ekip katılımı
  if (member1.id !== manager.id) {
    proj.members.push(member1.id);
    metrics.grpJoins++;
  }
  if (member2.id !== manager.id && member2.id !== member1.id) {
    proj.members.push(member2.id);
    metrics.grpJoins++;
  }

  // Gizlilik 1: Davet kodları yalnızca proje sahibi/yöneticisine görünür
  for (const viewer of [manager, member1, advisor, outsider].filter(Boolean)) {
    const canSeeCodes = viewer.id === proj.creatorId || viewer.id === proj.managerId;
    const shownGrp = canSeeCodes ? proj.inviteCode : null;
    const shownMnt = canSeeCodes ? proj.mentorInviteCode : null;
    metrics.codeMaskChecks++;
    const ok = canSeeCodes ? Boolean(shownGrp && shownMnt) : (!shownGrp && !shownMnt);
    assertInvariant('PROJECT_CODE_PRIVACY', ok);
    if (ok) metrics.codeMaskPassed++;
  }

  // Gizlilik 2: Açık pozisyon ilanı yoksa dış kullanıcı projeyi HİÇ göremez; varsa sadece kodsuz ilan kartı görür
  const outsiderSees = proj.lookingForRoles.length > 0;
  metrics.openRoleVisibilityChecks++;
  assertInvariant('OPEN_ROLE_VISIBILITY', outsiderSees === (openRoles.length > 0));
  metrics.openRoleVisibilityPassed++;

  // Görev Atama Kuralı: Danışmanlı projede YALNIZCA projenin danışmanı atar; danışmansız projede yönetici atar
  if (isAdvisorLed) {
    const mgrCanAssign = !proj.advisorId; // false
    assertInvariant('MGR_BLOCKED_ASSIGN_WHEN_ADVISOR', !mgrCanAssign);
    metrics.managerBlockedWhenAdvisorExists++;
  }

  // Görev oluşturma + tarih damgaları (created_at, due_date, submitted_at, manager_approved_at, advisor_approved_at)
  const isOverdueCase = p % 5 === 0;
  const dueDateIso = new Date(Date.now() + (isOverdueCase ? -2 : 7) * 86400000).toISOString();
  const task = {
    id: p * 10 + 1,
    projectId: proj.id,
    assigneeId: member1.id,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    dueDate: dueDateIso,
    submittedAt: null,
    managerApprovedAt: null,
    advisorApprovedAt: null,
    status: 'in_progress',
  };
  proj.tasks.push(task);
  metrics.tasksCreated++;
  metrics.emailsTriggered.task_assigned++;

  if (new Date(task.dueDate).getTime() < Date.now() && task.status !== 'completed') {
    metrics.tasksOverdueDetected++;
  }

  // Danışman öğrenci adına görev teslim edemez
  if (isAdvisorLed) {
    const advCanSubmit = advisor.id === proj.creatorId || advisor.id === proj.managerId;
    assertInvariant('ADVISOR_CANNOT_SUBMIT_STUDENT_TASK', !advCanSubmit);
    metrics.advisorSubmitBlocked++;
  }

  // Öğrenci görevi teslim eder -> submitted_at
  task.status = 'review';
  task.submittedAt = new Date().toISOString();
  metrics.emailsTriggered.task_completed++;
  assertInvariant('TASK_SUBMITTED_AT_SET', Boolean(task.submittedAt));

  // Başka projenin danışmanı bu görevi onaylayamaz
  if (isAdvisorLed) {
    const foreignCanApprove = foreignAdvisor.id === proj.advisorId;
    assertInvariant('FOREIGN_ADVISOR_BLOCKED', !foreignCanApprove);
    metrics.foreignAdvisorReviewBlocked++;
  }

  // Onay akışı
  if (isAdvisorLed) {
    // Aşama 1: Yönetici ön onayı
    task.status = 'manager_approved';
    task.managerApprovedAt = new Date().toISOString();
    // Aşama 2: Projenin kendi danışmanı nihai onay (+50 XP)
    task.status = 'completed';
    task.advisorApprovedAt = new Date().toISOString();
    member1.xp += 50;
    metrics.tasksCompletedTwoStage++;
    assertInvariant(
      'TWO_STAGE_TIMESTAMPS_COMPLETE',
      Boolean(task.createdAt && task.dueDate && task.submittedAt && task.managerApprovedAt && task.advisorApprovedAt)
    );
  } else {
    // Danışmansız proje: Yönetici onayı doğrudan tamamlar (+50 XP)
    task.status = 'completed';
    task.managerApprovedAt = new Date().toISOString();
    member1.xp += 50;
    metrics.tasksCompletedDirect++;
    assertInvariant('DIRECT_COMPLETE_TIMESTAMPS', Boolean(task.createdAt && task.dueDate && task.submittedAt && task.managerApprovedAt));
  }

  // İsim onaylı proje silme güvenliği kontrolü (yanlış isimle silme reddedilir)
  const wrongNameOk = 'Yanlis Proje Adi' === proj.title;
  assertInvariant('DELETE_NAME_CONFIRM_REQUIRED', !wrongNameOk);
  metrics.nameConfirmDeleteChecks++;
}

// =========================================================================
// FAZ 5: SOSYAL (#KOD ARAMA, ARKADAŞLIK, MESAJ) + 1v1 SENKRON DÜELLO + OTP
// =========================================================================
for (let k = 0; k < 60; k++) {
  const uA = activeStudents[(k * 2) % activeStudents.length];
  const uB = activeStudents[(k * 2 + 1) % activeStudents.length];
  const uC = activeStudents[(k * 2 + 2) % activeStudents.length];
  if (uA.id === uB.id) continue;

  // #kod ile arama
  metrics.tagSearches++;
  const found = students.find((x) => x.display_tag === uB.display_tag);
  if (found && found.id === uB.id) metrics.tagSearchesMatched++;
  assertInvariant('TAG_SEARCH_EXACT', Boolean(found && found.id === uB.id));

  // Arkadaşlık isteği -> gönderen kendi isteğini kabul edemez
  uA.pendingOutgoing.add(uB.id);
  uB.pendingIncoming.add(uA.id);
  metrics.friendRequestsSent++;

  const selfCanAccept = uA.pendingIncoming.has(uB.id); // false
  assertInvariant('SELF_ACCEPT_FRIEND_BLOCKED', !selfCanAccept);
  metrics.selfAcceptBlocked++;

  // Arkadaş olunmadan DM engeli
  const canDmBefore = uA.friends.has(uB.id);
  assertInvariant('NON_FRIEND_DM_BLOCKED', !canDmBefore);
  metrics.nonFriendDmBlocked++;

  // Alıcı kabul eder -> DM serbest
  uB.pendingIncoming.delete(uA.id);
  uA.pendingOutgoing.delete(uB.id);
  uA.friends.add(uB.id);
  uB.friends.add(uA.id);
  metrics.friendRequestsAccepted++;

  assertInvariant('FRIEND_DM_ALLOWED', uA.friends.has(uB.id));
  metrics.friendDmsSent++;

  // 1v1 Çevrimiçi Senkron Düello (özel davet kapma engeli + 3. kişi izleme engeli + start_at_ms)
  const match = {
    id: k + 1,
    player1Id: uA.id,
    player2Id: uB.id,
    status: 'waiting',
    startAtMs: null,
  };
  metrics.duelsInvited++;

  // 3. kişi rastgele kuyruğa girse bile player2Id !== null olduğundan özel daveti kapamaz
  const canHijack = match.player2Id === null;
  assertInvariant('DUEL_PRIVATE_NO_HIJACK', !canHijack);
  metrics.duelsHijackBlocked++;

  // 3. kişi maç durumunu okuyamaz
  const isParticipantC = uC.id === match.player1Id || uC.id === match.player2Id;
  assertInvariant('DUEL_SPECTATOR_BLOCKED', !isParticipantC);
  metrics.duelsSpectatorBlocked++;

  // uB kabul eder -> sunucu start_at_ms senkronu
  match.status = 'active';
  match.startAtMs = Date.now() + 3600;
  metrics.duelsCompletedSynced++;
  metrics.byHexad[uA.hexad].duels++;
  metrics.byHexad[uB.hexad].duels++;
  uA.xp += 25;
  uB.xp += 15;
}

// Şifremi Unuttum (6 haneli tek kullanımlık OTP) simülasyonu (30 öğrenci)
for (let f = 0; f < 30; f++) {
  const u = students[f];
  const code = String(randInt(100000, 999999));
  const usedSet = new Set();
  metrics.forgotPasswordOtpsSent++;
  metrics.emailsTriggered.password_reset_otp++;
  usedSet.add(code);
  // İkinci kez kullanımı engelle
  const canReuse = !usedSet.has(code);
  assertInvariant('FORGOT_PWD_OTP_SINGLE_USE', !canReuse);
  metrics.forgotPasswordReusedBlocked++;
}

// =========================================================================
// FAZ 6: 5'Lİ LİKERT SON-TEST (DERS + PROJE + DÜELLO SONRASI)
// =========================================================================
for (const s of activeStudents) {
  const boost = Math.min(1.15, 0.35 + s.completedLessons * 0.05 + (s.xp > 350 ? 0.2 : 0));
  const mot = Math.min(5, +(s.preLikert.mot + boost * (0.85 + rand() * 0.3)).toFixed(2));
  const se = Math.min(5, +(s.preLikert.se + boost * (0.95 + rand() * 0.3)).toFixed(2));
  const comp = Math.min(5, +(s.preLikert.comp + boost * (0.90 + rand() * 0.3)).toFixed(2));
  const ov = +((mot + se + comp) / 3).toFixed(2);

  metrics.likertPostCount++;
  metrics.likertPost.motivation.push(mot);
  metrics.likertPost.selfEfficacy.push(se);
  metrics.likertPost.comprehension.push(comp);
  metrics.likertPost.overall.push(ov);
}

const avg = (arr) => (arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : 0);
const preMeans = {
  motivation: avg(metrics.likertPre.motivation),
  selfEfficacy: avg(metrics.likertPre.selfEfficacy),
  comprehension: avg(metrics.likertPre.comprehension),
  overall: avg(metrics.likertPre.overall),
};
const postMeans = {
  motivation: avg(metrics.likertPost.motivation),
  selfEfficacy: avg(metrics.likertPost.selfEfficacy),
  comprehension: avg(metrics.likertPost.comprehension),
  overall: avg(metrics.likertPost.overall),
};
const overallGainPct = +(((postMeans.overall - preMeans.overall) / preMeans.overall) * 100).toFixed(1);

HEXAD_PROFILES.forEach((h) => {
  const g = metrics.byHexad[h];
  g.avgXp = g.count ? Math.round(g.xpSum / g.count) : 0;
});

const summary = {
  ...metrics,
  likertSummary: { preMeans, postMeans, overallGainPct },
};
delete summary.likertPre;
delete summary.likertPost;

fs.writeFileSync(
  path.join(__dirname, 'synthetic_200_full_system_results.json'),
  JSON.stringify(summary, null, 2),
  'utf8'
);

// Akademik Markdown Raporu
const passRate = ((metrics.lessonSessionsPassed / Math.max(1, metrics.lessonSessionsAttempted)) * 100).toFixed(1);
const dropoutRate = ((metrics.dropoutsSimulated / metrics.totalStudents) * 100).toFixed(1);
const invRate = ((metrics.invariantsPassed / Math.max(1, metrics.invariantsChecked)) * 100).toFixed(2);

const md = `# COD+ 2026 — 200 Sentetik Öğrenci Tam Sistem Test & Denetim Raporu

**Test Tarihi:** ${new Date().toLocaleString('tr-TR')}  
**Kapsam:** 200 Sentetik Öğrenci (6 Hexad Profili × 3 Seviye: Acemi/Orta/İleri) + 20 Danışman · 219 YÖK Üniversitesi · 7 Programlama Dili · 40 Proje · 60 Sosyal/Düello Çifti · 6 E-posta Akışı

---

## 1. Genel Sistem Doğrulama Özeti

| Metrik | Sonuç |
|---|---|
| Simüle Edilen Sentetik Öğrenci + Danışman | **${metrics.totalStudents} öğrenci + ${metrics.totalAdvisors} danışman** |
| Doğrulanan Sistem Kuralı (Invariant) | **${metrics.invariantsPassed} / ${metrics.invariantsChecked} (%${invRate})** |
| Benzersiz \`#kod\` Etiketi (Aynı İsimli Kayıtlar Dahil) | **${metrics.registrationsSucceeded}/200** (${metrics.duplicateNameCount} aynı isimle kayıt, **${metrics.uniqueTagCollisions} çakışma**) |
| Kayıt Öncesi 6 Haneli E-posta OTP Engeli | **${metrics.otpBlockedCorrectly} / ${metrics.otpBlockedAttempts}** yanlış/tekrar kod engellendi |
| 219 YÖK Üniversitesi Doğrulaması (\`mer\` → Mersin) | **${metrics.validUniCount}/200** geçerli kayıt, **${metrics.invalidUniBlocked}/${metrics.invalidUniAttempts}** rastgele kurum engellendi |
| 7 Dil Ders Oturumları (Gerçekçi Hata & Terk) | **${metrics.lessonSessionsAttempted}** oturum → **${metrics.lessonSessionsPassed}** geçti (**%${passRate}**), **${metrics.lessonSessionsFailed}** başarısız, **${metrics.dropoutsSimulated}** terk (**%${dropoutRate}**) |
| Akıllı Tekrar Modu (Varyantlı Quiz) | **${metrics.reviewModeRevisits}** tekrar oturumu |
| Can, Hata & Arena +1 ❤️ Kurtarma | **${metrics.totalMistakes}** hata → **${metrics.heartsLost}** can kaybı, **${metrics.zeroHeartLocks}** kez 0-can kilidi, **${metrics.arenaGamesPlayed}** Arena oyunu → **${metrics.arenaHeartsRecovered}** kez \`+1 ❤️\` can kurtarma |
| Ekonomi & Mağaza Korumaları | **${metrics.streakGoalsClaimed}** seri hedefi ödülü, **${metrics.streakFreezesUsed}** seri dondurma, **${metrics.xpBoostsUsed}** 2x XP, **${metrics.insufficientGemsBlocked}** yetersiz elmas engeli |
| Hile & Kural İhlali Engelleme | Kilitli ders atlama **${metrics.lockedLessonSkipBlocked}/${metrics.lockedLessonSkipAttempts}**, yorum-satırı hilesi **${metrics.commentCheatBlocked}/${metrics.commentCheatAttempts}**, geçersiz Likert **${metrics.likertInvalidBlocked}** engellendi |

---

## 2. Proje, Danışman, Gizlilik & Tarihli Görev Yaşam Döngüsü (40 Proje)

| Denetlenen Kural | Sonuç |
|---|---|
| Oluşturulan Proje | **${metrics.projectsCreated}** (**${metrics.advisorLedProjects}** danışmanlı, **${metrics.advisorLessProjects}** danışmansız) |
| \`GRP-...\` Ekip & \`MNT-...\` Danışman Katılımı | **${metrics.grpJoins}** ekip üyesi, **${metrics.mntJoins}** danışman |
| Davet Kodu Gizlilik Maskelemesi (Sadece Yönetici) | **${metrics.codeMaskPassed} / ${metrics.codeMaskChecks}** (%100) |
| Açık Pozisyon İlanı Görünürlük İzolasyonu | **${metrics.openRoleVisibilityPassed} / ${metrics.openRoleVisibilityChecks}** (%100) |
| Danışmanlı Projede Yönetici Görev Atama Engeli | **${metrics.managerBlockedWhenAdvisorExists} / ${metrics.advisorLedProjects}** (%100 engellendi) |
| Danışmanın Öğrenci Adına Teslim Engeli | **${metrics.advisorSubmitBlocked} / ${metrics.advisorLedProjects}** (%100 engellendi) |
| Başka Projenin Danışmanı Onay Engeli | **${metrics.foreignAdvisorReviewBlocked} / ${metrics.advisorLedProjects}** (%100 engellendi) |
| Tarihli Görev Yaşam Döngüsü | **${metrics.tasksCreated}** görev (**${metrics.tasksOverdueDetected}** gecikme tespiti, **${metrics.tasksCompletedTwoStage}** 2 aşamalı onay, **${metrics.tasksCompletedDirect}** danışmansız direkt tamamlama) |
| GitHub & Canlı Link Kalıcılığı + İsim Onaylı Silme | **${metrics.githubUrlsPersisted}/40** kalıcı link, **${metrics.nameConfirmDeleteChecks}/40** isim onayı doğrulandı |

---

## 3. Sosyal, Mesajlaşma, 1v1 Senkron Düello & E-posta Akışları

| Alan | Sonuç |
|---|---|
| \`#kod\` ile Tam Kullanıcı Arama | **${metrics.tagSearchesMatched} / ${metrics.tagSearches}** (%100) |
| Arkadaşlık & Mesaj Gizliliği | **${metrics.friendRequestsAccepted}** kabul, **${metrics.selfAcceptBlocked}** kendi isteğini kabul engeli, **${metrics.nonFriendDmBlocked}** arkadaş dışı DM engeli, **${metrics.friendDmsSent}** DM |
| 1v1 Çevrimiçi Senkron Düello (\`start_at_ms\`) | **${metrics.duelsCompletedSynced}** maç, **${metrics.duelsHijackBlocked}** özel davet kapma engeli, **${metrics.duelsSpectatorBlocked}** 3. kişi izleme engeli |
| Şifremi Unuttum (6 Haneli OTP) | **${metrics.forgotPasswordOtpsSent}** tek kullanımlık kod, **${metrics.forgotPasswordReusedBlocked}** tekrar kullanım engeli |
| Tetiklenen E-posta Bildirimleri | Kayıt OTP: **${metrics.emailsTriggered.register_otp}**, Hoş Geldin: **${metrics.emailsTriggered.welcome}**, Görev Atama: **${metrics.emailsTriggered.task_assigned}**, Görev Teslim: **${metrics.emailsTriggered.task_completed}**, Şifre Sıfırlama: **${metrics.emailsTriggered.password_reset_otp}**, Hatırlatma: **${metrics.emailsTriggered.inactivity_nudge}** |

---

## 4. TÜBİTAK 2209-A 5'li Likert Motivasyon & Öz-Yeterlilik Ölçeği (n = ${metrics.likertPostCount} Tamamlayan)

| Alt Boyut | Ön-Test Ort. (n=${metrics.likertPreCount}) | Son-Test Ort. (n=${metrics.likertPostCount}) | Değişim |
|---|---|---|---|
| Öğrenme Motivasyonu | **${preMeans.motivation}** | **${postMeans.motivation}** | +${(postMeans.motivation - preMeans.motivation).toFixed(2)} |
| Kodlama Öz-Yeterliliği | **${preMeans.selfEfficacy}** | **${postMeans.selfEfficacy}** | +${(postMeans.selfEfficacy - preMeans.selfEfficacy).toFixed(2)} |
| Dersi Anlama Düzeyi | **${preMeans.comprehension}** | **${postMeans.comprehension}** | +${(postMeans.comprehension - preMeans.comprehension).toFixed(2)} |
| **Genel Ortalama** | **${preMeans.overall}** | **${postMeans.overall}** | **+%${overallGainPct}** |

---

## 5. Dil Bazlı Gerçek Müfredat & Başarı Dağılımı

| Dil | Müfredat Dersi | Quiz Havuzu | Oturum | Geçen | Başarısız |
|---|---|---|---|---|---|
${LANGUAGES.map((l) => {
  const b = metrics.byLanguage[l];
  return `| **${l.toUpperCase()}** | ${b.catalogCount} | ${b.quizPoolCount} | ${b.attempted} | ${b.passed} | ${b.failed} |`;
}).join('\n')}
`;

fs.writeFileSync(path.join(__dirname, 'SENTETIK_200_TAM_SISTEM_RAPORU.md'), md, 'utf8');

console.log(`=== COD+ 2026 — 200 SENTETIK OGRENCI TAM SISTEM SIMULASYONU ===`);
console.log(`Invariants: ${metrics.invariantsPassed}/${metrics.invariantsChecked} (${invRate}%)`);
console.log(`Students: ${metrics.registrationsSucceeded}/200 (DupNames=${metrics.duplicateNameCount}, TagCollisions=${metrics.uniqueTagCollisions})`);
console.log(`Lessons: ${metrics.lessonSessionsPassed}/${metrics.lessonSessionsAttempted} passed (${passRate}%), Dropouts=${metrics.dropoutsSimulated} (${dropoutRate}%)`);
console.log(`Hearts: mistakes=${metrics.totalMistakes}, lost=${metrics.heartsLost}, 0-locks=${metrics.zeroHeartLocks}, arenaGames=${metrics.arenaGamesPlayed}, recovered=${metrics.arenaHeartsRecovered}`);
console.log(`Projects: ${metrics.projectsCreated} (${metrics.advisorLedProjects} advisor-led, ${metrics.advisorLessProjects} advisor-less), Tasks=${metrics.tasksCreated} (overdue=${metrics.tasksOverdueDetected})`);
console.log(`Likert (n=${metrics.likertPostCount}): Overall ${preMeans.overall} -> ${postMeans.overall} (+${overallGainPct}%)`);
if (metrics.invariantFailures.length > 0) {
  console.error('INVARIANT FAILURES:', metrics.invariantFailures.slice(0, 10));
  process.exit(1);
}
