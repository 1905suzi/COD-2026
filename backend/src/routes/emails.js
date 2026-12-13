const express = require('express');
const { query, isConfigured } = require('../config/db');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const {
  getEmailTransportInfo,
  sendInactivityNudgeEmail,
  sendEmail,
} = require('../utils/emailService');

const router = express.Router();

/**
 * Core inactivity sweep: finds users inactive >= minDays who haven't received
 * an inactivity_nudge in the last 48 hours and sends playful Turkish nudge emails.
 */
async function runInactivityNudgeSweep(minDays = 2, limit = 50) {
  if (!isConfigured()) return { sent: 0, checked: 0, reason: 'db_not_configured' };
  const transport = getEmailTransportInfo();
  if (transport.mode === 'none') {
    return { sent: 0, checked: 0, reason: 'email_not_configured' };
  }

  const res = await query(
    `SELECT u.id, u.username, u.email,
            GREATEST(
              EXTRACT(DAY FROM (NOW() - COALESCE(u.last_active::timestamptz, u.streak_last_date::timestamptz, u.created_at::timestamptz))),
              2
            )::int AS days_inactive
     FROM public.users u
     WHERE u.email IS NOT NULL
       AND u.email LIKE '%@%'
       AND COALESCE(u.role, 'ogrenci') <> 'danisman'
       AND COALESCE(u.last_active::timestamptz, u.streak_last_date::timestamptz, u.created_at::timestamptz) <= NOW() - ($1::int || ' days')::interval
       AND NOT EXISTS (
         SELECT 1 FROM public.email_notifications_log l
         WHERE l.user_id = u.id
           AND l.email_type = 'inactivity_nudge'
           AND l.status = 'sent'
           AND l.created_at >= NOW() - INTERVAL '48 hours'
       )
     ORDER BY u.id DESC
     LIMIT $2`,
    [minDays, limit]
  );

  let sent = 0;
  for (const u of res.rows || []) {
    const out = await sendInactivityNudgeEmail({
      to: u.email,
      username: u.username,
      daysInactive: u.days_inactive,
      userId: u.id,
    });
    if (out.sent) sent++;
  }
  return { checked: (res.rows || []).length, sent, provider: transport.mode };
}

/**
 * GET /api/emails/status — E-posta servisi yapılandırma durumu
 */
router.get('/emails/status', (_req, res) => {
  const info = getEmailTransportInfo();
  res.json({
    ok: info.mode !== 'none',
    provider: info.mode,
    from: info.from || null,
  });
});

/**
 * POST /api/emails/send-inactivity-nudges — Birkaç gün girmeyen kullanıcılara eğlenceli hatırlatma mailleri
 * Cron (x-cron-secret) veya Danışman/Admin/Owner JWT ile tetiklenebilir.
 */
router.post('/emails/send-inactivity-nudges', optionalAuth, async (req, res, next) => {
  try {
    const cronSecret = (process.env.CRON_SECRET || process.env.CODPLUS_N8N_SECRET || '').trim();
    const sentSecret = String(req.headers['x-cron-secret'] || '').trim();
    const role = String(req.user?.role || '').toLowerCase();
    const email = String(req.user?.email || '').toLowerCase();

    const authorized =
      (cronSecret && sentSecret && sentSecret === cronSecret) ||
      role === 'danisman' ||
      role === 'admin' ||
      email === 'szn.ozer1905@gmail.com';

    if (!authorized) {
      return res.status(403).json({ error: 'Bu işlem için yetkiniz yok.' });
    }

    const minDays = Math.max(1, Math.min(30, Number(req.body?.minDays || 2)));
    const result = await runInactivityNudgeSweep(minDays, 50);
    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/emails/test — Giriş yapmış kullanıcıya anında test maili gönderir
 */
router.post('/emails/test', authenticateToken, async (req, res, next) => {
  try {
    const role = String(req.user?.role || '').toLowerCase();
    const myEmail = String(req.user?.email || '').trim().toLowerCase();
    const isPrivileged = role === 'danisman' || role === 'admin' || myEmail === 'szn.ozer1905@gmail.com';
    const requestedTo = String(req.body?.to || '').trim().toLowerCase();
    if (requestedTo && requestedTo !== myEmail && !isPrivileged) {
      return res.status(403).json({
        error: 'Guvenlik politikasi geregi yalnizca kendi kayitli e-posta adresinize test maili gonderebilirsiniz.',
      });
    }
    const to = requestedTo || myEmail;
    const type = String(req.body?.type || 'nudge').toLowerCase();
    if (!to) return res.status(400).json({ error: 'Hedef e-posta gerekli.' });

    const out =
      type === 'nudge'
        ? await sendInactivityNudgeEmail({
            to,
            username: req.user.username || 'Geliştirici',
            daysInactive: 3,
            userId: req.user.id,
          })
        : await sendEmail({
            to,
            subject: 'COD+ Test Bildirimi ✅',
            html: '<p>COD+ e-posta servisi başarıyla çalışıyor! 🚀</p>',
            emailType: 'test',
            userId: req.user.id,
          });

    return res.json({ success: out.sent, ...out });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.runInactivityNudgeSweep = runInactivityNudgeSweep;
