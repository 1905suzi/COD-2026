const express = require('express');
const { query, isConfigured } = require('../config/db');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

const MOTIVATION_KEYS = ['m1', 'm2', 'm3'];
const SELF_EFFICACY_KEYS = ['se1', 'se2', 'se3'];
const COMPREHENSION_KEYS = ['c1', 'c2', 'c3'];
const ALL_KEYS = [...MOTIVATION_KEYS, ...SELF_EFFICACY_KEYS, ...COMPREHENSION_KEYS];

function avgKeys(answers, keys) {
  const vals = keys.map((k) => Number(answers[k])).filter((v) => Number.isFinite(v) && v >= 1 && v <= 5);
  if (!vals.length) return 0;
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
}

function computeSurveyScores(rawAnswers) {
  const answers = {};
  for (const key of ALL_KEYS) {
    const num = Math.round(Number(rawAnswers?.[key]));
    if (!Number.isFinite(num) || num < 1 || num > 5) {
      return { error: `Gecersiz anket cevabi (${key}): 1 ile 5 arasinda tam sayi olmalidir.` };
    }
    answers[key] = num;
  }
  const motivationScore = avgKeys(answers, MOTIVATION_KEYS);
  const selfEfficacyScore = avgKeys(answers, SELF_EFFICACY_KEYS);
  const comprehensionScore = avgKeys(answers, COMPREHENSION_KEYS);
  const overallScore = Number(((motivationScore + selfEfficacyScore + comprehensionScore) / 3).toFixed(2));
  return {
    answers,
    motivationScore,
    selfEfficacyScore,
    comprehensionScore,
    overallScore,
  };
}

function buildDelta(preRow, postRow) {
  if (!preRow || !postRow) return null;
  const pct = (pre, post) => {
    const p = Number(pre || 0);
    const q = Number(post || 0);
    if (!p) return 0;
    return Number((((q - p) / p) * 100).toFixed(1));
  };
  return {
    motivationDiff: Number((Number(postRow.motivation_score) - Number(preRow.motivation_score)).toFixed(2)),
    motivationPct: pct(preRow.motivation_score, postRow.motivation_score),
    selfEfficacyDiff: Number((Number(postRow.self_efficacy_score) - Number(preRow.self_efficacy_score)).toFixed(2)),
    selfEfficacyPct: pct(preRow.self_efficacy_score, postRow.self_efficacy_score),
    comprehensionDiff: Number((Number(postRow.comprehension_score) - Number(preRow.comprehension_score)).toFixed(2)),
    comprehensionPct: pct(preRow.comprehension_score, postRow.comprehension_score),
    overallDiff: Number((Number(postRow.overall_score) - Number(preRow.overall_score)).toFixed(2)),
    overallPct: pct(preRow.overall_score, postRow.overall_score),
  };
}

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * POST /api/surveys/motivation
 * Saves a pre_test or post_test 5-point Likert Motivation & Self-Efficacy survey.
 */
router.post('/surveys/motivation', optionalAuth, async (req, res) => {
  try {
    const phase = String(req.body?.phase || 'pre_test').trim().toLowerCase();
    if (phase !== 'pre_test' && phase !== 'post_test') {
      return res.status(400).json({ error: 'phase alani pre_test veya post_test olmalidir.' });
    }

    const language = String(req.body?.language || 'html').trim().toLowerCase().slice(0, 32) || 'html';
    const scored = computeSurveyScores(req.body?.answers);
    if (scored.error) {
      return res.status(400).json({ error: scored.error });
    }

    let userId = req.user?.id || null;
    let email = (req.user?.email || req.body?.email || '').trim().toLowerCase() || null;
    let username = (req.user?.username || req.body?.username || '').trim().slice(0, 120) || null;

    if (!isConfigured()) {
      return res.status(201).json({
        ok: true,
        persisted: false,
        survey: {
          phase,
          language,
          answers: scored.answers,
          motivation_score: scored.motivationScore,
          self_efficacy_score: scored.selfEfficacyScore,
          comprehension_score: scored.comprehensionScore,
          overall_score: scored.overallScore,
          created_at: new Date().toISOString(),
        },
        delta: null,
      });
    }

    if (!userId && email) {
      const userRes = await query(
        'SELECT id, username FROM public.users WHERE LOWER(email) = LOWER($1) LIMIT 1',
        [email]
      );
      if (userRes.rows[0]) {
        userId = userRes.rows[0].id;
        if (!username) username = userRes.rows[0].username;
      }
    }

    const insertRes = await query(
      `INSERT INTO public.motivation_surveys
         (user_id, email, username, language, phase, answers,
          motivation_score, self_efficacy_score, comprehension_score, overall_score)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10)
       RETURNING id, user_id, email, username, language, phase, answers,
                 motivation_score, self_efficacy_score, comprehension_score, overall_score, created_at`,
      [
        userId,
        email,
        username,
        language,
        phase,
        JSON.stringify(scored.answers),
        scored.motivationScore,
        scored.selfEfficacyScore,
        scored.comprehensionScore,
        scored.overallScore,
      ]
    );

    const saved = insertRes.rows[0];
    let delta = null;

    if (phase === 'post_test' && (userId || email)) {
      const preRes = userId
        ? await query(
            `SELECT motivation_score, self_efficacy_score, comprehension_score, overall_score
             FROM public.motivation_surveys
             WHERE user_id = $1 AND phase = 'pre_test'
             ORDER BY created_at DESC LIMIT 1`,
            [userId]
          )
        : await query(
            `SELECT motivation_score, self_efficacy_score, comprehension_score, overall_score
             FROM public.motivation_surveys
             WHERE LOWER(email) = LOWER($1) AND phase = 'pre_test'
             ORDER BY created_at DESC LIMIT 1`,
            [email]
          );
      if (preRes.rows[0]) {
        delta = buildDelta(preRes.rows[0], saved);
      }
    }

    return res.status(201).json({
      ok: true,
      persisted: true,
      survey: saved,
      delta,
    });
  } catch (err) {
    console.error('❌ POST /api/surveys/motivation error:', err);
    return res.status(500).json({ error: 'Anket kaydedilirken sunucu hatasi olustu.' });
  }
});

/**
 * GET /api/surveys/motivation/me
 * Returns the authenticated user's latest pre_test and post_test records + delta.
 */
router.get('/surveys/motivation/me', authenticateToken, async (req, res) => {
  try {
    if (!isConfigured()) {
      return res.json({ ok: true, preTest: null, postTest: null, delta: null });
    }
    const result = await query(
      `SELECT id, language, phase, answers,
              motivation_score, self_efficacy_score, comprehension_score, overall_score, created_at
       FROM public.motivation_surveys
       WHERE user_id = $1 OR LOWER(email) = LOWER($2)
       ORDER BY created_at DESC`,
      [req.user.id, req.user.email || '']
    );

    const preTest = result.rows.find((r) => r.phase === 'pre_test') || null;
    const postTest = result.rows.find((r) => r.phase === 'post_test') || null;
    return res.json({
      ok: true,
      preTest,
      postTest,
      delta: buildDelta(preTest, postTest),
    });
  } catch (err) {
    console.error('❌ GET /api/surveys/motivation/me error:', err);
    return res.status(500).json({ error: 'Anket sonuclari alinamadi.' });
  }
});

/**
 * GET /api/surveys/motivation/export
 * Advisor / Admin (or project owner) export for SPSS / Excel statistical analysis.
 * Supports ?format=csv or default JSON.
 */
router.get('/surveys/motivation/export', authenticateToken, async (req, res) => {
  try {
    const role = String(req.user?.role || '').toLowerCase();
    const email = String(req.user?.email || '').toLowerCase();
    const isAllowed = role === 'danisman' || role === 'admin' || email === 'szn.ozer1905@gmail.com';
    if (!isAllowed) {
      return res.status(403).json({
        error: 'Bu rapora yalnizca Danisman veya Yonetici hesaplari erisebilir.',
      });
    }

    if (!isConfigured()) {
      return res.status(503).json({ error: 'Veritabani yapilandirilmamis.' });
    }

    const result = await query(
      `SELECT id, user_id, email, username, language, phase, answers,
              motivation_score, self_efficacy_score, comprehension_score, overall_score, created_at
       FROM public.motivation_surveys
       ORDER BY created_at DESC
       LIMIT 5000`
    );

    const rows = result.rows || [];
    const format = String(req.query?.format || 'json').toLowerCase();

    if (format === 'csv') {
      const headers = [
        'id',
        'user_id',
        'username',
        'email',
        'language',
        'phase',
        'm1',
        'm2',
        'm3',
        'se1',
        'se2',
        'se3',
        'c1',
        'c2',
        'c3',
        'motivation_score',
        'self_efficacy_score',
        'comprehension_score',
        'overall_score',
        'created_at',
      ];
      const lines = [headers.join(',')];
      for (const r of rows) {
        const a = r.answers || {};
        lines.push(
          [
            r.id,
            r.user_id ?? '',
            r.username ?? '',
            r.email ?? '',
            r.language ?? '',
            r.phase ?? '',
            a.m1 ?? '',
            a.m2 ?? '',
            a.m3 ?? '',
            a.se1 ?? '',
            a.se2 ?? '',
            a.se3 ?? '',
            a.c1 ?? '',
            a.c2 ?? '',
            a.c3 ?? '',
            r.motivation_score,
            r.self_efficacy_score,
            r.comprehension_score,
            r.overall_score,
            r.created_at ? new Date(r.created_at).toISOString() : '',
          ]
            .map(csvEscape)
            .join(',')
        );
      }
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="codplus_motivasyon_ozyeterlilik.csv"');
      return res.send('\uFEFF' + lines.join('\r\n'));
    }

    const summarize = (list) => {
      if (!list.length) return { count: 0, motivation: 0, selfEfficacy: 0, comprehension: 0, overall: 0 };
      const mean = (field) =>
        Number((list.reduce((acc, r) => acc + Number(r[field] || 0), 0) / list.length).toFixed(2));
      return {
        count: list.length,
        motivation: mean('motivation_score'),
        selfEfficacy: mean('self_efficacy_score'),
        comprehension: mean('comprehension_score'),
        overall: mean('overall_score'),
      };
    };

    const preRows = rows.filter((r) => r.phase === 'pre_test');
    const postRows = rows.filter((r) => r.phase === 'post_test');

    return res.json({
      ok: true,
      totalResponses: rows.length,
      summary: {
        preTest: summarize(preRows),
        postTest: summarize(postRows),
      },
      rows,
    });
  } catch (err) {
    console.error('❌ GET /api/surveys/motivation/export error:', err);
    return res.status(500).json({ error: 'Anket verileri disa aktarilamadi.' });
  }
});

module.exports = router;
module.exports.computeSurveyScores = computeSurveyScores;
module.exports.buildDelta = buildDelta;
