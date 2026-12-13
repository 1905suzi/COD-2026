const express = require('express');
const jwt = require('jsonwebtoken');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { query, getSchemaMeta, hasTable, hasColumn } = require('../config/db');
const {
  authenticateToken,
  optionalAuth,
  authenticateUserOrAiService,
} = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimit');
const {
  RENDER_AI_URL,
  recordMentorBehaviorEvent,
} = require('../utils/mentorEvents');
const { getUserById, getUserByEmail, getXpColumn } = require('../utils/userQueries');
const { computeLevelTitle } = require('../utils/gamification');

const router = express.Router();

const apiKey = (process.env.GEMINI_API_KEY || '').trim();
const genAI =
  apiKey && apiKey !== 'AIzaSy_BURAYA_GEMINI_API_KEY_GELECEK'
    ? new GoogleGenerativeAI(apiKey)
    : null;

const CODPLUS_SYSTEM_PROMPT = `
Sen "COD+ Asistan" / "COD+ AI Mentor", COD+ 2026 Yeni Nesil Egitim ve Proje Yonetim Platformunun akilli, teknik mentorusun.
Temel Kurallar:
1. HTML, CSS, JavaScript, SQL, Python, C# ve C++ konularinda rehberlik et.
2. lesson_socratic (COD+ Koc) modunda cevabi veya tam cozum kodunu dogrudan verme; Sokratik ipuclariyla yonlendir.
3. mentor_clone (COD+ Mentor) modunda ders adi anma; yalnizca proje, ekip ve danisman davranis verileriyle konus.
4. Sadece Turkce yanit ver; kapsam disi (fal, burc, astroloji, magazin) sorulari nazikce yazilima yonlendir.
`;

function resolvePersonaByMode(mode, requestedPersona) {
  if (mode === 'lesson_socratic') return 'COD+ Koç';
  if (mode === 'mentor_clone') return 'COD+ Mentör';
  if (mode === 'project_copilot' || mode === 'general_assistant') {
    return 'COD+ Asistan';
  }
  return requestedPersona || 'COD+ Asistan';
}

function generateFallbackAiReply(prompt, mode, user, language) {
  const q = String(prompt || '').toLowerCase();
  if (
    q.includes('fal') ||
    q.includes('burc') ||
    q.includes('burç') ||
    q.includes('ask') ||
    q.includes('aşk')
  ) {
    return '⛔ <strong>Kapsam Dışı:</strong> Ben COD+ Teknik Mentörüyüm. Yalnızca yazılım dilleri, projeler ve mimari konularda yardımcı olabilirim.';
  }
  if (mode === 'mentor_clone' || q.includes('danisman') || q.includes('danışman')) {
    return '🧠 <strong>COD+ Mentör:</strong> Proje ve görev akışında atomik fonksiyonlar, parametreli SQL sorguları ve 2 aşamalı yönetici + danışman onay standartlarına sadık kalmalısınız.';
  }
  if (mode === 'lesson_socratic') {
    return `💡 <strong>COD+ Koç (${(language || 'HTML').toUpperCase()}):</strong> Kodu doğrudan vermek yerine ipucu vereyim: Hata mesajındaki sözdizimi veya eksik etikete odaklanıp çıktıyı tekrar kontrol et.`;
  }
  return `🤖 <strong>COD+ Asistan:</strong> Merhaba ${user || 'Geliştirici'}! Sorun alındı; Render AI servisi yanıt verdiğinde gerçek bağlamsal analiz iletilecektir.`;
}

async function fetchJsonWithTimeout(url, body, timeoutMs = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Render AI HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Resolves the authenticated or email-matched user row + real Supabase context for AI.
 */
async function buildRealDbAiEnrichment(schemaMeta, req, incomingContext = {}) {
  let userRow = null;
  // Gizlilik Kilidi: Yalnızca JWT ile doğrulanmış oturum sahibinin DB verileri zenginleştirilir.
  // Oturumsuz isteklerde body/context içindeki keyfi user_id veya e-posta ASLA sorgulanmaz.
  if (req.user?.id) {
    userRow = await getUserById({ query }, req.user.id);
  }

  if (!userRow) {
    return { userRow: null, weakTopics: [], activeProjects: [], activeTasks: [], mentorEvents: [] };
  }

  const uid = userRow.id;
  let weakTopics = [];
  if (hasTable(schemaMeta, 'student_weaknesses')) {
    const wRes = await query(
      `SELECT lang_key AS lang, lesson_id, lesson_title AS title, attempts, last_error, updated_at
       FROM student_weaknesses
       WHERE user_id = $1
       ORDER BY attempts DESC, updated_at DESC
       LIMIT 10`,
      [uid]
    );
    weakTopics = wRes.rows;
  }

  let activeProjects = [];
  if (hasTable(schemaMeta, 'projects')) {
    const hasAdvisorId = hasColumn(schemaMeta, 'projects', 'advisor_id');
    const hasManagerId = hasColumn(schemaMeta, 'projects', 'manager_id');
    const pSql = `
      SELECT DISTINCT p.id, p.title, p.category, p.technologies, p.creator_id,
             ${hasManagerId ? 'p.manager_id,' : 'p.creator_id AS manager_id,'}
             ${hasAdvisorId ? 'p.advisor_id,' : 'NULL AS advisor_id,'}
             cu.username AS creator_name
      FROM projects p
      LEFT JOIN users cu ON cu.id = p.creator_id
      LEFT JOIN project_members pm ON pm.project_id = p.id
      WHERE p.creator_id = $1
         ${hasManagerId ? 'OR p.manager_id = $1' : ''}
         ${hasAdvisorId ? 'OR p.advisor_id = $1' : ''}
         OR pm.user_id = $1
      ORDER BY p.id DESC
      LIMIT 8
    `;
    const pRes = await query(pSql, [uid]);
    activeProjects = pRes.rows.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category || 'Proje',
      tech: p.technologies || [],
      creator_name: p.creator_name,
    }));
  }

  const projectIds = activeProjects.map((p) => p.id);
  let activeTasks = [];
  if (projectIds.length > 0 && hasTable(schemaMeta, 'tasks')) {
    const tRes = await query(
      `SELECT t.id, t.title, t.assignee_name, t.tech, t.status, t.mentor_feedback, p.title AS project_title
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       WHERE t.project_id = ANY($1)
       ORDER BY t.updated_at DESC, t.id DESC
       LIMIT 12`,
      [projectIds]
    );
    activeTasks = tRes.rows;
  }

  let mentorEvents = [];
  if (hasTable(schemaMeta, 'mentor_events')) {
    const evRes =
      projectIds.length > 0
        ? await query(
            `SELECT id, event_type AS type, mentor_name, mentor_role, project_id, task_id,
                    assignee, tech, feedback, metadata, created_at AS timestamp
             FROM mentor_events
             WHERE project_id = ANY($1) OR mentor_id = $2
             ORDER BY created_at DESC
             LIMIT 20`,
            [projectIds, uid]
          )
        : await query(
            `SELECT id, event_type AS type, mentor_name, mentor_role, project_id, task_id,
                    assignee, tech, feedback, metadata, created_at AS timestamp
             FROM mentor_events
             WHERE mentor_id = $1
             ORDER BY created_at DESC
             LIMIT 20`,
            [uid]
          );
    mentorEvents = evRes.rows;
  }

  return { userRow, weakTopics, activeProjects, activeTasks, mentorEvents };
}

/**
 * GET /api/mentors/:mentorId/events — Render AI servisinin (COD+ Mentör) okuyacağı danışman davranış kayıtları
 */
router.get(
  '/mentors/:mentorId/events',
  authenticateUserOrAiService,
  async (req, res, next) => {
    try {
      const mentorId = Number(req.params.mentorId);
      if (!Number.isInteger(mentorId) || mentorId <= 0) {
        return res.status(400).json({ error: 'Gecersiz mentorId.' });
      }

      // Gizlilik Kilidi: Yalnızca AI servisi, danışmanın kendisi veya admin bu davranış kayıtlarını okuyabilir
      if (
        !req.isAiService &&
        Number(req.user?.id) !== mentorId &&
        String(req.user?.role || '').toLowerCase() !== 'admin'
      ) {
        return res.status(403).json({
          error: 'Baska bir danismanin ozel etkinlik kayitlarini goruntuleme yetkiniz yok.',
        });
      }

      const limit = Math.min(200, Math.max(1, Number(req.query.limit || 50)));
      const schemaMeta = await getSchemaMeta();

      const userRes = await query(
        'SELECT id, username, email, role, education_level, department, bio FROM users WHERE id = $1',
        [mentorId]
      );
      if (userRes.rows.length === 0) {
        return res.status(404).json({ error: 'Danisman kullanici bulunamadi.' });
      }

      let mentorMeta = null;
      if (hasTable(schemaMeta, 'mentors')) {
        const mRes = await query(
          'SELECT id, field, experience_level, company_or_school, bio FROM mentors WHERE user_id = $1 ORDER BY id DESC LIMIT 1',
          [mentorId]
        );
        mentorMeta = mRes.rows[0] || null;
      }

      let events = [];
      if (hasTable(schemaMeta, 'mentor_events')) {
        const hasTasks = hasTable(schemaMeta, 'tasks');
        const evSql = hasTasks
          ? `SELECT me.*, p.title AS project_title, t.title AS task_title
             FROM mentor_events me
             LEFT JOIN projects p ON p.id = me.project_id
             LEFT JOIN tasks t ON t.id = me.task_id
             WHERE me.mentor_id = $1
             ORDER BY me.created_at DESC
             LIMIT $2`
          : `SELECT me.*, p.title AS project_title, NULL AS task_title
             FROM mentor_events me
             LEFT JOIN projects p ON p.id = me.project_id
             WHERE me.mentor_id = $1
             ORDER BY me.created_at DESC
             LIMIT $2`;
        const evRes = await query(evSql, [mentorId, limit]);
        events = evRes.rows.map((r) => ({
          id: r.id,
          type: r.event_type,
          mentor_id: r.mentor_id,
          mentor_name: r.mentor_name,
          mentor_role: r.mentor_role,
          project_id: r.project_id,
          project_title: r.project_title || r.metadata?.project_title || null,
          task_id: r.task_id,
          task_title: r.task_title || r.metadata?.task_title || null,
          assignee: r.assignee,
          tech: r.tech,
          feedback: r.feedback,
          metadata: r.metadata || {},
          timestamp: r.created_at,
        }));
      }

      let feedbacks = [];
      if (hasTable(schemaMeta, 'mentor_feedback')) {
        const fbRes = await query(
          `SELECT mf.id, mf.mentor_id, mf.student_id, u.username AS student_name,
                  mf.activity_id, mf.feedback_text, mf.code_snippet, mf.rating, mf.created_at
           FROM mentor_feedback mf
           LEFT JOIN users u ON u.id = mf.student_id
           WHERE mf.mentor_id = $1
           ORDER BY mf.created_at DESC
           LIMIT $2`,
          [mentorId, limit]
        );
        feedbacks = fbRes.rows;
      }

      const aiReadableEvents =
        events.length > 0
          ? events
          : feedbacks.map((fb) => ({
              id: `fb_${fb.id}`,
              type: 'advisor_supervision_note',
              mentor_id: fb.mentor_id,
              mentor_name: userRes.rows[0].username,
              mentor_role: userRes.rows[0].role,
              assignee: fb.student_name,
              feedback: fb.feedback_text,
              metadata: { rating: fb.rating, code_snippet: fb.code_snippet },
              timestamp: fb.created_at,
            }));

      return res.json({
        mentor: {
          ...userRes.rows[0],
          mentor_profile: mentorMeta,
        },
        count: aiReadableEvents.length,
        events: aiReadableEvents,
        feedback_history: feedbacks,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * POST /api/ai/mentor-learn — Frontend/Backend danışman olayını DB'ye kaydedip Render AI servisine iletir
 */
router.post('/ai/mentor-learn', aiLimiter, authenticateToken, async (req, res, next) => {
  try {
    const callerRole = String(req.user?.role || '').toLowerCase();
    if (callerRole !== 'danisman' && callerRole !== 'admin') {
      return res.status(403).json({ error: 'Bu ucu yalnizca Danisman veya Admin kullanabilir.' });
    }
    const schemaMeta = await getSchemaMeta();
    const evt = req.body.event || req.body;
    const eventType = String(evt.type || evt.event_type || 'advisor_supervision_note');
    const allowedTypes = new Set([
      'task_assigned',
      'advisor_supervision_note',
      'manager_task_approved',
      'advisor_task_approved',
      'task_revision_requested',
      'member_authorized',
    ]);
    const normalizedType = allowedTypes.has(eventType)
      ? eventType
      : 'advisor_supervision_note';

    const mentorId =
      req.user?.id ||
      (Number.isInteger(Number(req.body.mentor_id)) ? Number(req.body.mentor_id) : null);

    const saved = await recordMentorBehaviorEvent({ query }, schemaMeta, {
      mentorId,
      mentorName: evt.mentor_name || req.user?.username || 'Danışman',
      mentorRole: evt.mentor_role || req.user?.role || 'danisman',
      eventType: normalizedType,
      projectId: Number.isInteger(Number(evt.project_id)) ? Number(evt.project_id) : null,
      taskId: Number.isInteger(Number(evt.task_id)) ? Number(evt.task_id) : null,
      assignee: evt.assignee || null,
      tech: evt.tech || null,
      feedback: evt.feedback || '',
      metadata: evt.metadata || {},
      forwardToAi: true,
    });

    return res.status(201).json({ success: true, ...saved });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/ai/chat — 4 Modlu AI Köprüsü (Frontend -> Backend -> Render AI -> Supabase ai_chats)
 */
router.post('/ai/chat', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const {
      prompt,
      mode = 'general_assistant',
      persona_name,
      language,
      lesson_id,
      lesson_title,
      code,
      hint_tier = null,
      can_provide_code,
      conversation_history = [],
      lesson_catalog = [],
      mentor_advices = [],
      mentor_events = [],
      context = {},
      role,
      user,
    } = req.body;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: "Lutfen gecerli bir 'prompt' gonderin." });
    }

    const validModes = ['lesson_socratic', 'project_copilot', 'mentor_clone', 'general_assistant'];
    const effectiveMode = validModes.includes(mode) ? mode : 'general_assistant';
    const effectivePersona = resolvePersonaByMode(effectiveMode, persona_name);

    const schemaMeta = await getSchemaMeta();
    const dbData = await buildRealDbAiEnrichment(schemaMeta, req, context);
    const dbUser = dbData.userRow;
    const xpCol = getXpColumn(schemaMeta);
    const dbXp = dbUser ? Number(dbUser[xpCol] ?? 0) : Number(context?.xp ?? 0);
    const dbRank = dbUser
      ? dbUser.level || computeLevelTitle(dbXp, dbUser.role)
      : context?.user_rank || 'Çırak';

    // Persona kuralları:
    // - COD+ Koç (lesson_socratic): kesinlikle kod vermez (can_provide_code = false)
    // - COD+ Asistan (general_assistant / project_copilot): rütbe/moda göre kod verebilir
    // - COD+ Mentör (mentor_clone): ders adı anmaz, proje/ekip/danışman verisiyle konuşur
    const effectiveCanProvideCode =
      effectiveMode === 'lesson_socratic'
        ? false
        : can_provide_code !== undefined
          ? Boolean(can_provide_code)
          : effectiveMode === 'project_copilot' ||
            effectiveMode === 'mentor_clone' ||
            ['Kalfa', 'Usta', 'Uzman'].includes(dbRank);

    const mergedWeakTopics =
      dbData.weakTopics.length > 0
        ? dbData.weakTopics
        : Array.isArray(context?.weak_topics)
          ? context.weak_topics
          : [];
    const mergedProjects =
      dbData.activeProjects.length > 0
        ? dbData.activeProjects
        : Array.isArray(context?.active_projects)
          ? context.active_projects
          : [];
    const mergedTasks =
      dbData.activeTasks.length > 0
        ? dbData.activeTasks
        : Array.isArray(context?.active_tasks)
          ? context.active_tasks
          : [];
    const mergedMentorEvents =
      dbData.mentorEvents.length > 0
        ? dbData.mentorEvents
        : Array.isArray(mentor_events)
          ? mentor_events
          : [];

    const effectiveLessonId =
      effectiveMode === 'mentor_clone' ? null : (lesson_id ?? context?.lesson_id ?? null);
    const effectiveLessonTitle =
      effectiveMode === 'mentor_clone' ? null : (lesson_title ?? context?.lesson_title ?? null);

    const enrichedContext = {
      ...(context || {}),
      user_id: dbUser ? dbUser.id : context?.user_id || 'guest',
      user_rank: dbRank,
      xp: dbXp,
      education_level: dbUser?.education_level || context?.education_level || null,
      can_provide_code: effectiveCanProvideCode,
      lang_key: language || context?.lang_key || 'html',
      lesson_id: effectiveLessonId,
      lesson_title: effectiveLessonTitle,
      student_code: code ?? context?.student_code ?? '',
      weak_topics: mergedWeakTopics,
      active_projects: mergedProjects,
      active_tasks: mergedTasks,
      lesson_catalog:
        effectiveMode === 'mentor_clone'
          ? []
          : Array.isArray(lesson_catalog) && lesson_catalog.length > 0
            ? lesson_catalog
            : context?.lesson_catalog || [],
    };

    const renderPayload = {
      mode: effectiveMode,
      persona_name: effectivePersona,
      user_id: dbUser ? dbUser.id : req.body.user_id || context?.user_id || 'guest',
      user_rank: dbRank,
      can_provide_code: effectiveCanProvideCode,
      prompt,
      role: dbUser?.role || role || 'ogrenci',
      user: dbUser?.username || user || 'Geliştirici',
      language: language || context?.lang_key || 'html',
      lesson_id: effectiveLessonId,
      lesson_title: effectiveLessonTitle,
      code: enrichedContext.student_code,
      hint_tier,
      conversation_history,
      lesson_catalog: enrichedContext.lesson_catalog,
      mentor_advices,
      mentor_events: mergedMentorEvents,
      context: enrichedContext,
    };

    let replyText = '';
    let detectedWeakness = null;
    let recommendedLessons = [];
    let effectiveHintTier = hint_tier;
    let engine = 'render-ai';

    // 1. Birincil Motor: Canlı Render AI servisi
    try {
      const aiData = await fetchJsonWithTimeout(
        `${RENDER_AI_URL}/api/ai/chat`,
        renderPayload,
        25000
      );
      replyText = aiData.reply || aiData.answer || aiData.response || aiData.message || '';
      detectedWeakness = aiData.detected_weakness || null;
      recommendedLessons = Array.isArray(aiData.recommended_lessons)
        ? aiData.recommended_lessons
        : [];
      effectiveHintTier = aiData.hint_tier_used ?? hint_tier;
    } catch (renderErr) {
      console.warn('⚠️ Render AI /api/ai/chat ulasilamadi, yedek motora geciliyor:', renderErr.message);
      engine = genAI ? 'gemini-fallback' : 'simulation-fallback';
    }

    // 2. Yedek Motor: Gemini veya yerel akıllı simülasyon
    if (!replyText) {
      if (genAI) {
        try {
          const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            systemInstruction: CODPLUS_SYSTEM_PROMPT,
          });
          const fullPrompt = `[MOD: ${effectiveMode} | PERSONA: ${effectivePersona} | RUTBE: ${dbRank} | KOD_IZNI: ${effectiveCanProvideCode}]
[ZAYIF KONULAR]: ${JSON.stringify(mergedWeakTopics.slice(0, 5))}
[PROJELER]: ${JSON.stringify(mergedProjects.slice(0, 4))}
[GOREVLER]: ${JSON.stringify(mergedTasks.slice(0, 6))}
[DANISMAN OLAYLARI]: ${JSON.stringify(mergedMentorEvents.slice(0, 8))}
[KOD]: ${enrichedContext.student_code}
[SORU]: ${prompt}`;
          const result = await model.generateContent(fullPrompt);
          replyText = result.response.text();
          engine = 'gemini-fallback';
        } catch (gemErr) {
          console.warn('⚠️ Gemini fallback hatasi:', gemErr.message);
          replyText = generateFallbackAiReply(
            prompt,
            effectiveMode,
            renderPayload.user,
            renderPayload.language
          );
          engine = 'simulation-fallback';
        }
      } else {
        replyText = generateFallbackAiReply(
          prompt,
          effectiveMode,
          renderPayload.user,
          renderPayload.language
        );
        engine = 'simulation-fallback';
      }
    }

    // 3. public.ai_chats tablosuna telemetri kaydı
    if (dbUser && hasTable(schemaMeta, 'ai_chats')) {
      const cols = ['user_id', 'ai_answer'];
      const vals = [dbUser.id, replyText];
      const optionalCols = {
        user_prompt: prompt,
        mode: effectiveMode,
        persona_name: effectivePersona,
        language: renderPayload.language ? String(renderPayload.language).slice(0, 20) : null,
        lesson_id: Number.isInteger(Number(effectiveLessonId)) ? Number(effectiveLessonId) : null,
        hint_tier: Number.isInteger(Number(effectiveHintTier)) ? Number(effectiveHintTier) : null,
        can_provide_code: effectiveCanProvideCode,
        detected_weakness: detectedWeakness ? String(detectedWeakness).slice(0, 150) : null,
        recommended_lessons: JSON.stringify(recommendedLessons || []),
      };
      for (const [col, val] of Object.entries(optionalCols)) {
        if (hasColumn(schemaMeta, 'ai_chats', col)) {
          cols.push(col);
          vals.push(val);
        }
      }
      const ph = vals.map((_, i) => `$${i + 1}`).join(', ');
      await query(`INSERT INTO ai_chats (${cols.join(', ')}) VALUES (${ph})`, vals);
    }

    return res.json({
      reply: replyText,
      answer: replyText,
      mode: effectiveMode,
      persona_name: effectivePersona,
      hint_tier_used: effectiveHintTier,
      detected_weakness: detectedWeakness,
      recommended_lessons: recommendedLessons,
      engine,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/ai/explain-code — Rate-limit korumalı satır satır kod analizi (Render AI köprüsü + yedek)
 */
router.post('/ai/explain-code', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const { code, language } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Aciklanacak kod bulunamadi.' });
    }

    try {
      const aiResult = await fetchJsonWithTimeout(
        `${RENDER_AI_URL}/api/ai/explain-code`,
        { code, language },
        20000
      );
      if (aiResult && (aiResult.lines || aiResult.verdict)) {
        return res.json(aiResult);
      }
    } catch (renderErr) {
      console.warn('⚠️ Render AI /api/ai/explain-code ulasilamadi, yedek kullaniliyor:', renderErr.message);
    }

    if (!genAI) {
      const lines = String(code)
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .slice(0, 12);
      return res.json({
        lines: lines.map((l, idx) => ({
          line: idx + 1,
          code: l.trim(),
          explanation: `${language || 'Web'} dilinde temel calisma blogu.`,
        })),
        verdict:
          'Render AI veya GEMINI_API_KEY aktif oldugunda her satir derinlemesine analiz edilecektir.',
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Asagidaki ${language || 'Web'} kodunu satir satir incele. Sadece JSON dondur:
{"lines":[{"line":1,"code":"...","explanation":"..."}],"verdict":"..."}

Kod:
${code}`;
    const result = await model.generateContent(prompt);
    let rawText = result.response.text().trim();
    rawText = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/g, '').trim();
    return res.json(JSON.parse(rawText));
  } catch (err) {
    return next(err);
  }
});

// ============================================================
// n8n ÇOK ADIMLI COD+ AI MENTÖR KÖPRÜSÜ (Workflow / Study Plan / Code Review)
// ============================================================
const N8N_TIMEOUT_MS = Math.max(3000, parseInt(process.env.N8N_TIMEOUT_MS || '18000', 10));
const MENTOR_RATE_LIMIT_MAX = Math.max(1, parseInt(process.env.N8N_MENTOR_RATE_LIMIT_MAX || '5', 10));
const MENTOR_RATE_LIMIT_WINDOW_MS = Math.max(
  10000,
  parseInt(process.env.N8N_MENTOR_RATE_LIMIT_WINDOW_MS || '60000', 10)
);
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
      signal: ctrl.signal,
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

async function requireMentorWorkflowAuth(req, res, next) {
  try {
    const authHeader = String(req.headers.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (bearer) {
      try {
        const secret =
          process.env.JWT_SECRET || 'codplus_2026_dev_fallback_secret_change_in_env';
        const decoded = jwt.verify(bearer, secret);
        if (decoded && decoded.email) {
          req.authUser = {
            id: decoded.id,
            email: String(decoded.email).toLowerCase(),
            source: 'backend_jwt',
          };
          return next();
        }
      } catch (_) {
        // Fallback to Supabase Auth verification if token is a Supabase JWT
      }

      if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
        const supaUser = await verifySupabaseBearerToken(bearer);
        if (supaUser) {
          req.authUser = supaUser;
          return next();
        }
      }
      return res.status(401).json({ ok: false, error: 'Oturum doğrulanamadı (Geçersiz Bearer token).' });
    }

    const rawEmail = String(
      req.headers['x-codplus-user-email'] || (req.body && req.body.email) || ''
    )
      .toLowerCase()
      .trim();
    if (!rawEmail || !rawEmail.includes('@')) {
      return res
        .status(401)
        .json({ ok: false, error: 'COD+ AI Mentör için geçerli kullanıcı oturumu gereklidir.' });
    }

    req.authUser = {
      id: (req.body && req.body.user_id) || rawEmail,
      email: rawEmail,
      source: 'session_email',
    };
    return next();
  } catch {
    return res.status(401).json({ ok: false, error: 'Kimlik doğrulama sırasında hata oluştu.' });
  }
}

function mentorWorkflowRateLimiter(req, res, next) {
  const key = (req.authUser && req.authUser.email) || req.ip || 'anonymous';
  const now = Date.now();
  const windowStart = now - MENTOR_RATE_LIMIT_WINDOW_MS;
  const timestamps = (mentorRateBuckets.get(key) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= MENTOR_RATE_LIMIT_MAX) {
    const retrySec = Math.max(
      1,
      Math.ceil((timestamps[0] + MENTOR_RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    res.setHeader('Retry-After', String(retrySec));
    return res.status(429).json({
      ok: false,
      error: `Çok fazla COD+ AI Mentör isteği gönderildi. Lütfen ${retrySec} saniye sonra tekrar deneyin.`,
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
    if (!code) {
      issues.push('Editörde incelenecek kod bulunamadı; önce kodunuzu yazıp tekrar deneyin.');
    }
    if (/eval\s*\(|innerHTML\s*=/.test(code)) {
      issues.push(
        'Dinamik çalıştırma veya ham HTML enjeksiyonu riskine karşı güvenli alternatifler kullanın.'
      );
    }
    if (issues.length === 0) {
      issues.push(`${lang} kodunuz temel sözdizimi açısından düzenli görünüyor (${lineCount} satır).`);
    }

    return {
      title: `COD+ AI Mentör · Detaylı Kod İncelemesi (${lang})`,
      summary: `${name}, kodun hızlı yerel inceleme modunda değerlendirildi.`,
      issues,
      performance_tips: [
        'Tekrarlanan hesaplamaları küçük ve tek sorumluluklu fonksiyonlara ayırın.',
        'Değişken ve fonksiyon isimlerinin niyetini açıkça ifade ettiğinden emin olun.',
      ],
      security_tips: [
        'Kullanıcı girdilerini doğrulamadan işlemeyin ve sınır (null/boş) durumlarını koruyun.',
      ],
      socratic_hints: [
        'Bu koda boş veya beklenmedik bir girdi geldiğinde hangi satırın ilk etkileneceğini takip edebilir misin?',
        'En uzun bloğu iki küçük yardımcı adıma bölsen okunabilirlik nasıl değişir?',
      ],
    };
  }

  const focusAreas =
    weaknesses.length > 0
      ? weaknesses.map((w) =>
          typeof w === 'string' ? w : w.lesson_title || w.topic || `${lang} Tekrarı`
        )
      : [`${lang} Ders ${level} Temel Kavramları`, `${lang} Hata Ayıklama Pratiği`];

  return {
    title: `COD+ AI Mentör · Kişiselleştirilmiş ${lang} Çalışma Planı`,
    summary: `${name}, şu an ${lang} dilinde Ders ${level} seviyesindesin. Aşağıdaki adım adım planla eksiklerini kapatıp bir sonraki mini projeye hazırlanabilirsin.`,
    focus_areas: focusAreas,
    steps: [
      {
        day: '1-2. Gün',
        topic: focusAreas[0],
        action: `Ders ${Math.max(1, level - 1)} ve Ders ${level} örneklerini kopyalamadan baştan yazıp çalıştır.`,
      },
      {
        day: '3-4. Gün',
        topic: `${lang} Akran Düellosu`,
        action: `Kendi seviyende en az 2 kez 5 soruluk ${lang} düellosuna katıl.`,
      },
      {
        day: '5-7. Gün',
        topic: 'Mini Proje Hazırlığı',
        action: `Sıradaki ünite mini projesini ipucu almadan çözmeye çalış ve COD+ Asistan ile kontrol et.`,
      },
    ],
    weekly_goal: `Bu hafta ${lang} ders haritasında en az 3 yeni dersi hatasız tamamla.`,
  };
}

async function runDirectGeminiMentorFallback(mode, payload) {
  if (!genAI) {
    return { source: 'local-fallback', data: buildLocalMentorFallback(mode, payload) };
  }
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: `${CODPLUS_SYSTEM_PROMPT}\nYalnızca geçerli JSON üret, markdown kod bloğu ekleme.`,
    });
    const lang = String(payload.language || 'JavaScript').toUpperCase();
    const level = Number(payload.level || 1);
    const prompt =
      mode === 'code_review'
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
    return res
      .status(400)
      .json({ ok: false, error: "Geçersiz mod. 'study_plan' veya 'code_review' gönderin." });
  }

  const payload = {
    mode,
    user_id: req.authUser.id,
    email: req.authUser.email,
    name: String((req.body && req.body.name) || req.authUser.email.split('@')[0]),
    role: String((req.body && req.body.role) || 'ogrenci'),
    language: String((req.body && req.body.language) || 'javascript'),
    level: Number((req.body && req.body.level) || 1),
    weaknesses: Array.isArray(req.body && req.body.weaknesses)
      ? req.body.weaknesses.slice(0, 10)
      : [],
    code: String((req.body && req.body.code) || '').slice(0, 6000),
    lesson_title: String((req.body && req.body.lesson_title) || ''),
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
          'x-codplus-secret': n8nSecret,
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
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
            data: json.data,
          });
        }
      }
      console.warn(`⚠️ n8n AI Mentör HTTP ${resp.status} döndü; fallback devreye alınıyor.`);
    } catch (err) {
      clearTimeout(timer);
      console.warn(
        `⚠️ n8n AI Mentör erişilemedi (${err.name === 'AbortError' ? 'timeout' : err.message}); fallback devreye alınıyor.`
      );
    }
  }

  const fb = await runDirectGeminiMentorFallback(mode, payload);
  return res.json({
    ok: true,
    mode,
    source: fb.source,
    fallback: true,
    data: fb.data,
  });
}

router.post('/ai/mentor', requireMentorWorkflowAuth, mentorWorkflowRateLimiter, (req, res) =>
  handleCodPlusMentorWorkflow(req, res)
);
router.post('/ai/mentor/workflow', requireMentorWorkflowAuth, mentorWorkflowRateLimiter, (req, res) =>
  handleCodPlusMentorWorkflow(req, res)
);
router.post('/ai/study-plan', requireMentorWorkflowAuth, mentorWorkflowRateLimiter, (req, res) =>
  handleCodPlusMentorWorkflow(req, res, 'study_plan')
);
router.post('/ai/code-review', requireMentorWorkflowAuth, mentorWorkflowRateLimiter, (req, res) =>
  handleCodPlusMentorWorkflow(req, res, 'code_review')
);

/**
 * POST /api/ai/student-analysis — Danışman ön izleme & öğrenci öz-analiz raporu
 * Yalnızca akademik/proje verisiyle çalışır; özel mesajlar ve AI sohbetleri kesinlikle kullanılmaz.
 */
router.post(
  '/ai/student-analysis',
  requireMentorWorkflowAuth,
  mentorWorkflowRateLimiter,
  async (req, res, next) => {
    try {
      const {
        scope = 'student_self_analysis',
        student_name = 'Öğrenci',
        languages = [],
        focus_topics = [],
        streak_days = 1,
        xp = 0,
        tasks = [],
      } = req.body || {};

      const payload = {
        scope,
        student_name: String(student_name || 'Öğrenci'),
        languages: Array.isArray(languages) ? languages : [],
        focus_topics: Array.isArray(focus_topics) ? focus_topics.slice(0, 10) : [],
        streak_days: Number(streak_days || 0),
        xp: Number(xp || 0),
        tasks: Array.isArray(tasks) ? tasks.slice(0, 20) : [],
      };

      // 1. Render AI servisini dene
      try {
        const aiData = await fetchJsonWithTimeout(
          `${RENDER_AI_URL}/api/ai/student-analysis`,
          payload,
          16000
        );
        if (aiData && (aiData.data || aiData.error_breakdown)) {
          return res.json({
            ok: true,
            source: 'render-ai',
            fallback: false,
            data: aiData.data || aiData,
          });
        }
      } catch (renderErr) {
        console.warn('⚠️ Render AI /api/ai/student-analysis ulasilamadi, yedek motora geciliyor:', renderErr.message);
      }

      // 2. Gemini yedek analiz motoru
      if (genAI) {
        try {
          const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            systemInstruction: `${CODPLUS_SYSTEM_PROMPT}\nYalnızca geçerli JSON üret, markdown kod bloğu ekleme.`,
          });
          const prompt = `Kapsam: ${payload.scope} | Öğrenci: ${payload.student_name} | XP: ${payload.xp} | Seri: ${payload.streak_days} gün
Diller: ${JSON.stringify(payload.languages)}
Odak Konular: ${JSON.stringify(payload.focus_topics)}
Görevler: ${JSON.stringify(payload.tasks)}

JSON şeması (yüzdeler toplamı 100 olsun):
{"student_name":"","summary":"","error_breakdown":[{"topic":"","percentage":0,"error_count":0}],"recommended_reviews":[{"language":"","lesson_id":1,"title":"","reason":""}],"strengths":[""],"next_action":""}`;
          const result = await model.generateContent(prompt);
          let txt = result.response.text().trim();
          txt = txt.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
          return res.json({
            ok: true,
            source: 'gemini-fallback',
            fallback: true,
            data: JSON.parse(txt),
          });
        } catch (_) {
          // Fall through to structured local analysis
        }
      }

      // 3. Yapısal yerel fallback
      const topics =
        payload.focus_topics.length > 0
          ? payload.focus_topics
          : ['Temel Sözdizimi & Mantık', 'Koşul/Döngü Akışı', 'Veri Yapıları'];
      const weights =
        topics.length === 1 ? [65, 35] : topics.length === 2 ? [52, 33, 15] : [45, 35, 20];
      const labels =
        topics.length === 1
          ? [topics[0], 'Sözdizimi & Kenar Durumları']
          : topics.length === 2
            ? [topics[0], topics[1], 'Genel Sözdizimi & Test']
            : topics.slice(0, 3);

      const errorBreakdown = labels.map((t, idx) => ({
        topic: t,
        percentage: weights[idx] || 15,
        error_count: Math.max(1, Math.round((weights[idx] || 15) / 8)),
      }));
      const primaryLang = payload.languages[0] || {
        key: 'javascript',
        name: 'JavaScript',
        completed: 1,
        total: 50,
      };
      const curComp = Math.max(1, Number(primaryLang.completed || 1));

      return res.json({
        ok: true,
        source: 'local-fallback',
        fallback: true,
        data: {
          student_name: payload.student_name,
          summary: `${payload.student_name} için akademik hata ve görev metrikleri incelendi. En yüksek yoğunluk (%${errorBreakdown[0].percentage}) "${errorBreakdown[0].topic}" alanında.`,
          error_breakdown: errorBreakdown,
          recommended_reviews: [
            {
              language: primaryLang.name || 'JavaScript',
              lesson_id: Math.max(1, curComp - 1),
              title: `${primaryLang.name || 'JavaScript'} Ders ${Math.max(1, curComp - 1)} — Temel Tekrar`,
              reason: `${errorBreakdown[0].topic} konusunda hata payı %${errorBreakdown[0].percentage}`,
            },
          ],
          strengths: [
            `${payload.streak_days} günlük seri ve ${payload.xp} XP ile düzenli ilerleme`,
          ],
          next_action: `Öncelikle "${errorBreakdown[0].topic}" tekrarını tamamlayıp seviye uyumlu 1v1 düello çözün.`,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
