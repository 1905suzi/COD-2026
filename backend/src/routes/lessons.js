const express = require('express');
const {
  query,
  withTransaction,
  getSchemaMeta,
  hasTable,
  hasColumn,
} = require('../config/db');
const {
  authenticateToken,
  authenticateUserOrAiService,
} = require('../middleware/auth');
const { practiceLimiter } = require('../middleware/rateLimit');
const {
  SUPPORTED_LANGUAGES,
  LANGUAGE_TOTAL_LEVELS,
  MAX_HEARTS,
  HEART_REGEN_MS,
  MISTAKES_PER_HEART,
  PROJECT_BASE_LEVEL,
  normalizeLanguageKey,
  isXpBoostActive,
  sanitizeUserRow,
} = require('../utils/gamification');
const {
  getUserById,
  updateUserFields,
  syncUserEconomyState,
  awardUserProgressAndStreak,
} = require('../utils/userQueries');

const router = express.Router();
const PRACTICE_LESSON_IDS = new Set([101, 102, 201, 202, 301, 302]);
const VALID_PRACTICE_MODES = new Set(['quiz', 'match', 'tools']);

/**
 * Computes per-language unlocked levels and completed lesson lists from DB tables.
 */
async function buildUserProgressSnapshot(executor, schemaMeta, userId, userRole) {
  const reqMap = {};
  if (hasTable(schemaMeta, 'language_project_requirements')) {
    const reqRes = await executor.query(
      'SELECT language, total_levels, required_level FROM language_project_requirements'
    );
    for (const r of reqRes.rows) {
      reqMap[r.language] = {
        totalLevels: Number(r.total_levels || 30),
        requiredLevel: Number(r.required_level || PROJECT_BASE_LEVEL),
      };
    }
  }

  const unlockedMap = {};
  const completedMap = {};
  for (const lang of SUPPORTED_LANGUAGES) {
    unlockedMap[lang] = 1;
    completedMap[lang] = new Set();
  }

  if (hasTable(schemaMeta, 'user_language_progress')) {
    const lpRes = await executor.query(
      'SELECT language, current_level FROM user_language_progress WHERE user_id = $1',
      [userId]
    );
    for (const r of lpRes.rows) {
      const k = normalizeLanguageKey(r.language);
      unlockedMap[k] = Math.max(unlockedMap[k] || 1, Number(r.current_level || 1));
    }
  }

  if (hasTable(schemaMeta, 'user_progress')) {
    const upRes = await executor.query(
      `SELECT subcategory, quiz_score, passed
       FROM user_progress
       WHERE user_id = $1 AND category = 'lesson_complete' AND passed = TRUE`,
      [userId]
    );
    for (const r of upRes.rows) {
      const k = normalizeLanguageKey(r.subcategory);
      const lessonId = Number(r.quiz_score || 0);
      if (lessonId > 0) {
        completedMap[k].add(lessonId);
        if (!PRACTICE_LESSON_IDS.has(lessonId)) {
          unlockedMap[k] = Math.max(unlockedMap[k] || 1, lessonId + 1);
        }
      }
    }
  }

  const languages = {};
  let projectEligible = userRole === 'danisman' || userRole === 'admin';

  for (const lang of SUPPORTED_LANGUAGES) {
    const defaultTotal = LANGUAGE_TOTAL_LEVELS[lang] || 30;
    const reqInfo = reqMap[lang]
      ? {
          totalLevels: Math.max(defaultTotal, reqMap[lang].totalLevels || defaultTotal),
          requiredLevel: reqMap[lang].requiredLevel || PROJECT_BASE_LEVEL,
        }
      : {
          totalLevels: defaultTotal,
          requiredLevel: PROJECT_BASE_LEVEL,
        };
    const unlockedLevel = unlockedMap[lang] || 1;
    const langUnlocked = unlockedLevel >= reqInfo.requiredLevel;
    if (langUnlocked) projectEligible = true;

    languages[lang] = {
      unlockedLevel,
      completedLessons: Array.from(completedMap[lang]).sort((a, b) => a - b),
      totalLevels: reqInfo.totalLevels,
      requiredLevel: reqInfo.requiredLevel,
      projectUnlocked: langUnlocked,
    };
  }

  return { languages, projectEligible };
}

/**
 * GET /api/progress — Kullanıcının 7 dildeki açık seviye ve tamamlanan dersleri
 */
router.get('/progress', authenticateToken, async (req, res, next) => {
  try {
    const schemaMeta = await getSchemaMeta();
    const userRow = await getUserById({ query }, req.user.id);
    if (!userRow) {
      return res.status(404).json({ error: 'Kullanici bulunamadi.' });
    }

    const snapshot = await buildUserProgressSnapshot(
      { query },
      schemaMeta,
      req.user.id,
      userRow.role
    );

    return res.json({
      userId: req.user.id,
      selectedLanguage: userRow.selected_language || 'html',
      ...snapshot,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/lessons/complete — Kilit doğrulama, seviye açma, XP (2x destekli), Elmas ve günlük seri
 */
router.post('/lessons/complete', authenticateToken, async (req, res, next) => {
  try {
    const {
      language,
      lang,
      lesson_id,
      lessonId,
      is_mini_project,
      isMiniProject,
      is_practice,
      next_lesson_id,
      code,
      activity_id,
    } = req.body;

    const langKey = normalizeLanguageKey(language || lang || 'html');
    const numericLessonId = Number(lesson_id ?? lessonId);
    if (!Number.isInteger(numericLessonId) || numericLessonId < 1) {
      return res.status(400).json({ error: 'Gecerli bir lesson_id gonderin.' });
    }

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      let userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      userRow = await syncUserEconomyState(client, schemaMeta, userRow);

      if (
        hasColumn(schemaMeta, 'users', 'hearts') &&
        Number(userRow.hearts ?? MAX_HEARTS) <= 0 &&
        userRow.role !== 'danisman'
      ) {
        const err = new Error(
          'Canlarin tukendi! Dersi tamamlamadan once 3 soruluk pratikle +1 can kazanabilirsin.'
        );
        err.statusCode = 403;
        throw err;
      }

      const snapshot = await buildUserProgressSnapshot(
        client,
        schemaMeta,
        req.user.id,
        userRow.role
      );
      const currentUnlocked = snapshot.languages[langKey]?.unlockedLevel || 1;
      const isPractice = Boolean(is_practice) || PRACTICE_LESSON_IDS.has(numericLessonId);

      if (!isPractice && numericLessonId > currentUnlocked) {
        const err = new Error(
          `Bu ders henuz kilitli. Mevcut acik seviye (${langKey.toUpperCase()}): ${currentUnlocked}`
        );
        err.statusCode = 403;
        throw err;
      }

      const nextUnlocked = isPractice
        ? Math.max(currentUnlocked, Number(next_lesson_id || currentUnlocked))
        : Math.max(currentUnlocked, numericLessonId + 1);

      // Update user_language_progress only if language exists in FK table language_project_requirements
      if (hasTable(schemaMeta, 'user_language_progress')) {
        const langSupportedInFk = await client.query(
          'SELECT 1 FROM language_project_requirements WHERE language = $1 LIMIT 1',
          [langKey]
        );
        if (langSupportedInFk.rows.length > 0) {
          await client.query(
            `INSERT INTO user_language_progress (user_id, language, current_level, updated_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (user_id, language) DO UPDATE
               SET current_level = GREATEST(user_language_progress.current_level, EXCLUDED.current_level),
                   updated_at = NOW()`,
            [req.user.id, langKey, nextUnlocked]
          );
        }
      }

      // Record completion in user_progress (prevents duplicate rows for the same lesson)
      let alreadyCompleted = false;
      if (hasTable(schemaMeta, 'user_progress')) {
        const prev = await client.query(
          `SELECT id FROM user_progress
           WHERE user_id = $1 AND category = 'lesson_complete' AND subcategory = $2 AND quiz_score = $3
           LIMIT 1`,
          [req.user.id, langKey, numericLessonId]
        );
        alreadyCompleted = prev.rows.length > 0;
        if (!alreadyCompleted) {
          await client.query(
            `INSERT INTO user_progress (user_id, category, subcategory, quiz_score, total_questions, passed, completed_at)
             VALUES ($1, 'lesson_complete', $2, $3, 1, TRUE, NOW())`,
            [req.user.id, langKey, numericLessonId]
          );
        }
      }

      if (activity_id && hasTable(schemaMeta, 'user_activities')) {
        await client.query(
          `INSERT INTO user_activities (user_id, activity_id, earned_points, score, max_score, passed, attempt_count)
           VALUES ($1, $2, 50, 100, 100, TRUE, 1)
           ON CONFLICT (user_id, activity_id) DO UPDATE
             SET passed = TRUE, attempt_count = user_activities.attempt_count + 1, completed_at = NOW()`,
          [req.user.id, Number(activity_id)]
        );
      }

      if (code && String(code).trim() && hasTable(schemaMeta, 'code_logs')) {
        try {
          await client.query('SAVEPOINT sp_code_logs');
          const logCols = ['user_id', 'code'];
          const logVals = [req.user.id, String(code)];
          if (hasColumn(schemaMeta, 'code_logs', 'lesson_id')) {
            logCols.push('lesson_id');
            logVals.push(numericLessonId);
          } else if (activity_id && hasColumn(schemaMeta, 'code_logs', 'activity_id')) {
            logCols.push('activity_id');
            logVals.push(Number(activity_id));
          }
          if (hasColumn(schemaMeta, 'code_logs', 'lang_key')) {
            logCols.push('lang_key');
            logVals.push(langKey);
          }
          const ph = logVals.map((_, idx) => `$${idx + 1}`).join(', ');
          await client.query(
            `INSERT INTO code_logs (${logCols.join(', ')}) VALUES (${ph})`,
            logVals
          );
          await client.query('RELEASE SAVEPOINT sp_code_logs');
        } catch (logErr) {
          await client.query('ROLLBACK TO SAVEPOINT sp_code_logs').catch(() => {});
          console.warn('⚠️ code_logs insert skipped:', logErr.message);
        }
      }

      const miniProj =
        Boolean(is_mini_project || isMiniProject) ||
        [10, 20, 30].includes(numericLessonId);
      const boostActive = isXpBoostActive(userRow.xp_boost_until);
      const xpMultiplier = boostActive ? 2 : 1;
      const earnedXp = 50 * xpMultiplier;
      const earnedGems = miniProj ? 30 : 10;

      const updatedUser = await awardUserProgressAndStreak(client, schemaMeta, userRow, {
        xpDelta: earnedXp,
        gemsDelta: earnedGems,
        incrementStreak: true,
      });

      return {
        language: langKey,
        lessonId: numericLessonId,
        unlockedLevel: nextUnlocked,
        alreadyCompleted,
        xpAwarded: earnedXp,
        xpMultiplier,
        gemsAwarded: earnedGems,
        user: sanitizeUserRow(updatedUser),
      };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/lessons/mistake — Hata logu, zayıflık kaydı ve her 3 yanlışta -1 ❤️
 */
router.post('/lessons/mistake', authenticateToken, async (req, res, next) => {
  try {
    const {
      language,
      lang,
      lesson_id,
      lessonId,
      lesson_title,
      lessonTitle,
      topic,
      quiz_id,
      code,
      error_msg,
      errorMsg,
    } = req.body;

    const langKey = normalizeLanguageKey(language || lang || 'html');
    const numericLessonId = Number(lesson_id ?? lessonId ?? 1);
    const title = String(lesson_title || lessonTitle || `${langKey.toUpperCase()} Ders ${numericLessonId}`).slice(0, 200);
    const cleanErr = String(error_msg || errorMsg || 'Gorev veya mini test hatasi').slice(0, 500);

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      let userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      userRow = await syncUserEconomyState(client, schemaMeta, userRow);

      // 1. Log code error into code_logs
      if (hasTable(schemaMeta, 'code_logs')) {
        const cols = ['user_id', 'code', 'error_msg'];
        const vals = [req.user.id, String(code || '// mini test hatasi'), cleanErr];
        if (hasColumn(schemaMeta, 'code_logs', 'lesson_id')) {
          cols.push('lesson_id');
          vals.push(numericLessonId);
        }
        if (hasColumn(schemaMeta, 'code_logs', 'lang_key')) {
          cols.push('lang_key');
          vals.push(langKey);
        }
        const ph = vals.map((_, i) => `$${i + 1}`).join(', ');
        await client.query(`INSERT INTO code_logs (${cols.join(', ')}) VALUES (${ph})`, vals);
      }

      // 2. Update user_topic_mastery (either via quiz_id or explicit topic)
      if (hasTable(schemaMeta, 'user_topic_mastery')) {
        let resolvedTopic = topic ? String(topic).slice(0, 60) : null;
        if (!resolvedTopic && quiz_id && hasTable(schemaMeta, 'quizzes')) {
          const qRes = await client.query('SELECT topic FROM quizzes WHERE id = $1', [
            Number(quiz_id),
          ]);
          resolvedTopic = qRes.rows[0]?.topic || null;
        }
        if (!resolvedTopic) {
          resolvedTopic = `ders_${numericLessonId}`;
        }

        await client.query(
          `INSERT INTO user_topic_mastery
             (user_id, subcategory, topic, correct_count, wrong_count, mastery_percentage, needs_review, last_attempted_at)
           VALUES ($1, $2, $3, 0, 1, 0, TRUE, NOW())
           ON CONFLICT (user_id, subcategory, topic) DO UPDATE
             SET wrong_count = user_topic_mastery.wrong_count + 1,
                 mastery_percentage = ROUND(
                   (user_topic_mastery.correct_count::DECIMAL /
                    GREATEST(1, user_topic_mastery.correct_count + user_topic_mastery.wrong_count + 1)) * 100
                 ),
                 needs_review = TRUE,
                 last_attempted_at = NOW()`,
          [req.user.id, langKey, resolvedTopic]
        );
      }

      // 3. Upsert student_weaknesses if v2 table exists
      if (hasTable(schemaMeta, 'student_weaknesses')) {
        await client.query(
          `INSERT INTO student_weaknesses (user_id, lang_key, lesson_id, lesson_title, attempts, last_error, updated_at)
           VALUES ($1, $2, $3, $4, 1, $5, NOW())
           ON CONFLICT (user_id, lang_key, lesson_id) DO UPDATE
             SET lesson_title = EXCLUDED.lesson_title,
                 attempts = student_weaknesses.attempts + 1,
                 last_error = EXCLUDED.last_error,
                 updated_at = NOW()`,
          [req.user.id, langKey, numericLessonId, title, cleanErr]
        );
      }

      // 4. Heart mistake counter (-1 heart per 3 mistakes; danisman exempt)
      let currentHearts = Number(userRow.hearts ?? MAX_HEARTS);
      let mistakeCount = Number(userRow.heart_mistake_count ?? 0);
      let nextHeartAt = userRow.next_heart_at || null;
      let lostHeart = false;

      if (userRow.role !== 'danisman' && hasColumn(schemaMeta, 'users', 'hearts')) {
        mistakeCount += 1;
        if (mistakeCount >= MISTAKES_PER_HEART) {
          mistakeCount = 0;
          currentHearts = Math.max(0, currentHearts - 1);
          lostHeart = true;
          if (currentHearts < MAX_HEARTS && !nextHeartAt) {
            nextHeartAt = new Date(Date.now() + HEART_REGEN_MS).toISOString();
          }
        }
        userRow = await updateUserFields(client, schemaMeta, req.user.id, {
          hearts: currentHearts,
          heart_mistake_count: mistakeCount,
          next_heart_at: nextHeartAt,
        });
      }

      return {
        lostHeart,
        mistakesUsed: mistakeCount,
        remainingBeforeLoss: MISTAKES_PER_HEART - mistakeCount,
        heartsLeft: currentHearts,
        maxHearts: MAX_HEARTS,
        nextHeartAt,
      };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

/**
 * Computes topic-level error counts, % distribution, weak lessons, and recent code errors.
 */
async function getStudentWeaknessSummary(executor, schemaMeta, targetUserId, langFilter = null) {
  let weaknesses = [];
  if (hasTable(schemaMeta, 'student_weaknesses')) {
    const wSql = langFilter
      ? `SELECT lang_key AS lang, lesson_id, lesson_title AS title, attempts, last_error, updated_at
         FROM student_weaknesses
         WHERE user_id = $1 AND lang_key = $2
         ORDER BY attempts DESC, updated_at DESC
         LIMIT 15`
      : `SELECT lang_key AS lang, lesson_id, lesson_title AS title, attempts, last_error, updated_at
         FROM student_weaknesses
         WHERE user_id = $1
         ORDER BY attempts DESC, updated_at DESC
         LIMIT 15`;
    const wRes = await executor.query(wSql, langFilter ? [targetUserId, langFilter] : [targetUserId]);
    weaknesses = wRes.rows;
  }

  let topicMastery = [];
  if (hasTable(schemaMeta, 'user_topic_mastery')) {
    const tmSql = langFilter
      ? `SELECT subcategory AS lang, topic, correct_count, wrong_count, mastery_percentage, needs_review, last_attempted_at
         FROM user_topic_mastery
         WHERE user_id = $1 AND subcategory = $2 AND (needs_review = TRUE OR wrong_count > 0)
         ORDER BY wrong_count DESC, mastery_percentage ASC
         LIMIT 15`
      : `SELECT subcategory AS lang, topic, correct_count, wrong_count, mastery_percentage, needs_review, last_attempted_at
         FROM user_topic_mastery
         WHERE user_id = $1 AND (needs_review = TRUE OR wrong_count > 0)
         ORDER BY wrong_count DESC, mastery_percentage ASC
         LIMIT 15`;
    const tmRes = await executor.query(
      tmSql,
      langFilter ? [targetUserId, langFilter] : [targetUserId]
    );
    topicMastery = tmRes.rows;
  }

  let recentErrors = [];
  if (hasTable(schemaMeta, 'code_logs')) {
    const clRes = await executor.query(
      `SELECT id, error_msg, exec_time
       FROM code_logs
       WHERE user_id = $1 AND error_msg IS NOT NULL AND error_msg <> ''
       ORDER BY exec_time DESC
       LIMIT 10`,
      [targetUserId]
    );
    recentErrors = clRes.rows;
  }

  const totalTopicWrong = topicMastery.reduce((sum, tm) => sum + Number(tm.wrong_count || 0), 0);
  const totalWeakAttempts = weaknesses.reduce((sum, w) => sum + Number(w.attempts || 0), 0);

  const topicBreakdown = topicMastery.map((tm) => {
    const wrongCount = Number(tm.wrong_count || 0);
    return {
      lang: tm.lang,
      topic: tm.topic,
      wrong_count: wrongCount,
      correct_count: Number(tm.correct_count || 0),
      mastery_percentage: Number(tm.mastery_percentage || 0),
      error_share_pct:
        totalTopicWrong > 0 ? Math.round((wrongCount / totalTopicWrong) * 100) : 0,
      needs_review: Boolean(tm.needs_review),
      last_attempted_at: tm.last_attempted_at,
    };
  });

  const enrichedWeaknesses = weaknesses.map((w) => {
    const attempts = Number(w.attempts || 0);
    return {
      ...w,
      attempts,
      error_share_pct:
        totalWeakAttempts > 0 ? Math.round((attempts / totalWeakAttempts) * 100) : 0,
    };
  });

  const unifiedWeakTopics =
    enrichedWeaknesses.length > 0
      ? enrichedWeaknesses
      : topicBreakdown.map((tm) => ({
          lang: tm.lang,
          lesson_id: null,
          title: tm.topic,
          attempts: tm.wrong_count,
          error_share_pct: tm.error_share_pct,
          last_error: `Konu hakimiyeti %${tm.mastery_percentage}`,
          updated_at: tm.last_attempted_at,
        }));

  return {
    userId: targetUserId,
    total_mistakes: totalTopicWrong || totalWeakAttempts,
    weak_topics: unifiedWeakTopics,
    weaknesses: enrichedWeaknesses,
    topic_mastery: topicBreakdown,
    recent_errors: recentErrors,
  };
}

/**
 * GET /api/users/me/weaknesses & GET /api/students/:userId/weaknesses
 * Render AI ve Danışman için öğrenci zayıflık özeti
 */
async function handleGetWeaknesses(req, res, next) {
  try {
    const targetUserId = req.params.userId ? Number(req.params.userId) : Number(req.user.id);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({ error: 'Gecersiz userId.' });
    }

    if (
      !req.isAiService &&
      req.user.id !== targetUserId &&
      !['danisman', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({
        error: 'Baska bir ogrencinin zayiflik verilerine erisim yetkiniz yok.',
      });
    }

    const langFilter = req.query.lang
      ? normalizeLanguageKey(req.query.lang)
      : null;
    const schemaMeta = await getSchemaMeta();

    const summary = await getStudentWeaknessSummary(
      { query },
      schemaMeta,
      targetUserId,
      langFilter
    );
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
}

router.get('/users/me/weaknesses', authenticateToken, handleGetWeaknesses);
router.get('/students/:userId/weaknesses', authenticateUserOrAiService, handleGetWeaknesses);

/**
 * POST /api/practice/complete — Oyun & Alıştırma Arenası ödül kaydı (sunucu tarafı hesaplama + rate-limit)
 */
router.post('/practice/complete', authenticateToken, practiceLimiter, async (req, res, next) => {
  try {
    const rawMode = String(req.body?.mode || '').trim().toLowerCase();
    if (!VALID_PRACTICE_MODES.has(rawMode)) {
      return res.status(400).json({
        error: "Gecersiz alistirma modu. Yalnizca 'quiz', 'match' veya 'tools' kabul edilir.",
      });
    }

    const rawLang = req.body?.language || req.body?.lang || 'html';
    const langKey = normalizeLanguageKey(rawLang);

    let numericStage = 1;
    if (req.body?.stage !== undefined && req.body?.stage !== null) {
      numericStage = Number(req.body.stage);
      if (!Number.isInteger(numericStage) || ![1, 2, 3].includes(numericStage)) {
        return res.status(400).json({
          error: 'Gecersiz stage degeri. Yalnizca 1, 2 veya 3 olabilir.',
        });
      }
    }

    const timed = req.body?.isTimed !== undefined ? Boolean(req.body.isTimed) : false;

    if (req.body?.score !== undefined && req.body?.target !== undefined) {
      const numericScore = Number(req.body.score);
      const numericTarget = Number(req.body.target);
      if (
        !Number.isFinite(numericScore) ||
        !Number.isFinite(numericTarget) ||
        numericScore < 0 ||
        numericTarget < 1
      ) {
        return res.status(400).json({ error: 'Gecersiz score veya target degeri.' });
      }
      if (numericScore < numericTarget) {
        return res.status(400).json({
          error: 'Alistirma turu hedef skora ulasmadan odul verilemez.',
        });
      }
    }

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      let userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      userRow = await syncUserEconomyState(client, schemaMeta, userRow);

      let baseXp = 15;
      let earnedGems = 5;
      if (timed && numericStage === 3) {
        baseXp = 25;
        earnedGems = 10;
      } else if (timed && numericStage === 2) {
        baseXp = 20;
        earnedGems = 7;
      }

      const boostActive = isXpBoostActive(userRow.xp_boost_until);
      const xpMultiplier = boostActive ? 2 : 1;
      const earnedXp = baseXp * xpMultiplier;

      let updatedUser = await awardUserProgressAndStreak(client, schemaMeta, userRow, {
        xpDelta: earnedXp,
        gemsDelta: earnedGems,
        incrementStreak: false,
      });

      // Oyun / Alıştırma tamamlandığında eksik can varsa +1 ❤️ kazandır (max 5)
      let heartsAdded = 0;
      const curHearts = Number(updatedUser.hearts ?? MAX_HEARTS);
      if (curHearts < MAX_HEARTS && hasColumn(schemaMeta, 'users', 'hearts')) {
        const nextHearts = Math.min(MAX_HEARTS, curHearts + 1);
        heartsAdded = nextHearts - curHearts;
        updatedUser = await updateUserFields(client, schemaMeta, req.user.id, {
          hearts: nextHearts,
          heart_mistake_count: 0,
          next_heart_at: nextHearts >= MAX_HEARTS ? null : updatedUser.next_heart_at,
        });
      }

      return {
        success: true,
        mode: rawMode,
        language: langKey,
        stage: numericStage,
        isTimed: timed,
        earnedXp,
        earnedGems,
        heartsAdded,
        xpMultiplier,
        user: sanitizeUserRow(updatedUser),
      };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.buildUserProgressSnapshot = buildUserProgressSnapshot;
router.getStudentWeaknessSummary = getStudentWeaknessSummary;

module.exports = router;
