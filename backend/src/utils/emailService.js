const { query, isConfigured } = require('../config/db');

let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (_) {
  nodemailer = null;
}

const APP_URL = process.env.APP_URL || 'https://1905suzi.github.io/COD-2026/';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getEmailTransportInfo() {
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  const gasUrl = (process.env.GMAIL_SCRIPT_URL || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const gmailUser = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  const smtpHost = (process.env.SMTP_HOST || '').trim();

  if (brevoKey) {
    const senderEmail = (process.env.GMAIL_USER || process.env.BREVO_SENDER_EMAIL || 'szn.ozer1905@gmail.com').trim();
    return { mode: 'brevo', from: process.env.EMAIL_FROM || `COD+ 2026 <${senderEmail}>`, senderEmail };
  }
  if (gasUrl) {
    return { mode: 'apps_script', from: process.env.EMAIL_FROM || `COD+ 2026 <${gmailUser || 'szn.ozer1905@gmail.com'}>` };
  }
  if (resendKey) {
    return { mode: 'resend', from: process.env.EMAIL_FROM || 'COD+ 2026 <onboarding@resend.dev>' };
  }
  if (nodemailer && gmailUser && gmailPass) {
    return { mode: smtpHost ? 'smtp' : 'gmail', from: process.env.EMAIL_FROM || `COD+ 2026 <${gmailUser}>` };
  }
  return { mode: 'none', from: '' };
}

let _cachedTransporter = null;
function getSmtpTransporter() {
  if (_cachedTransporter) return _cachedTransporter;
  if (!nodemailer) return null;

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const user = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  if (!user || !pass) return null;

  if (smtpHost) {
    _cachedTransporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user, pass },
    });
  } else {
    _cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }
  return _cachedTransporter;
}

function wrapEmailLayout(title, bodyHtml) {
  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:580px;margin:0 auto;padding:26px;background:#0f172a;color:#f8fafc;border-radius:18px;border:1px solid #1e293b;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;">
        <span style="display:inline-block;background:linear-gradient(135deg,#0284c7,#6366f1);color:#fff;font-weight:800;font-size:13px;padding:4px 11px;border-radius:999px;">COD+ 2026</span>
      </div>
      <h2 style="color:#38bdf8;margin:0 0 12px;font-size:21px;line-height:1.3;">${title}</h2>
      <div style="font-size:14.5px;line-height:1.65;color:#cbd5e1;">
        ${bodyHtml}
      </div>
      <hr style="border:none;border-top:1px solid #1e293b;margin:22px 0 14px;" />
      <p style="font-size:12px;color:#64748b;margin:0;">
        COD+ Oyunlaştırılmış Sokratik Yazılım Eğitim Platformu ·
        <a href="${APP_URL}" style="color:#38bdf8;text-decoration:none;">Platforma Git</a>
      </p>
    </div>
  `;
}

async function logEmailEvent({ userId = null, email, emailType, subject, status, errorDetail = null }) {
  if (!isConfigured()) return;
  try {
    await query(
      `INSERT INTO public.email_notifications_log (user_id, email, email_type, subject, status, error_detail)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, String(email || '').toLowerCase(), emailType, subject, status, errorDetail]
    );
  } catch (_) {}
}

/**
 * Core email dispatcher: prefers Gmail/SMTP (sends to ANY student email for free),
 * falls back to Resend API if configured.
 */
async function sendEmail({ to, subject, html, emailType = 'general', userId = null }) {
  const recipient = String(to || '').trim();
  if (!recipient || !recipient.includes('@')) {
    return { sent: false, reason: 'invalid_recipient' };
  }

  const transportInfo = getEmailTransportInfo();
  if (transportInfo.mode === 'none') {
    await logEmailEvent({
      userId,
      email: recipient,
      emailType,
      subject,
      status: 'skipped',
      errorDetail: 'Neither GMAIL_USER/GMAIL_APP_PASSWORD nor RESEND_API_KEY configured',
    });
    return { sent: false, reason: 'not_configured' };
  }

  try {
    // 1. Brevo HTTP API (HTTPS 443 — works on Render Free Tier, 300 free emails/day to ANY student email!)
    if (transportInfo.mode === 'brevo') {
      const brevoKey = (process.env.BREVO_API_KEY || '').trim();
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'COD+ 2026', email: transportInfo.senderEmail },
          to: [{ email: recipient }],
          subject,
          htmlContent: html,
        }),
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`Brevo HTTP ${resp.status}: ${errText.slice(0, 240)}`);
      }
      await logEmailEvent({ userId, email: recipient, emailType, subject, status: 'sent' });
      return { sent: true, provider: 'brevo' };
    }

    // 2. Google Apps Script HTTPS Bridge (HTTPS 443 — sends directly from Gmail via MailApp, free, no domain!)
    if (transportInfo.mode === 'apps_script') {
      const gasUrl = (process.env.GMAIL_SCRIPT_URL || '').trim();
      const secret = (process.env.GMAIL_SCRIPT_SECRET || 'codplus2026').trim();
      const resp = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret, to: recipient, subject, html }),
        redirect: 'follow',
      });
      const text = await resp.text().catch(() => '');
      if (!resp.ok || text.includes('"ok":false')) {
        throw new Error(`AppsScript HTTP ${resp.status}: ${text.slice(0, 200)}`);
      }
      await logEmailEvent({ userId, email: recipient, emailType, subject, status: 'sent' });
      return { sent: true, provider: 'apps_script' };
    }

    // 3. Resend HTTP API
    if (transportInfo.mode === 'resend') {
      const apiKey = (process.env.RESEND_API_KEY || '').trim();
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: transportInfo.from,
          to: [recipient],
          subject,
          html,
        }),
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`Resend HTTP ${resp.status}: ${errText.slice(0, 240)}`);
      }
      await logEmailEvent({ userId, email: recipient, emailType, subject, status: 'sent' });
      return { sent: true, provider: 'resend' };
    }

    // 4. Direct SMTP / Gmail (works on non-SMTP-blocked hosts)
    const transporter = getSmtpTransporter();
    await transporter.sendMail({
      from: transportInfo.from,
      to: recipient,
      subject,
      html,
    });
    await logEmailEvent({ userId, email: recipient, emailType, subject, status: 'sent' });
    return { sent: true, provider: transportInfo.mode };
  } catch (err) {
    console.warn(`⚠️ Email send failed (${emailType} -> ${recipient}):`, err.message);
    await logEmailEvent({
      userId,
      email: recipient,
      emailType,
      subject,
      status: 'failed',
      errorDetail: String(err.message || '').slice(0, 500),
    });
    return { sent: false, reason: err.message };
  }
}

// 1. Hoş Geldin Maili
async function sendWelcomeEmail({ to, username, role = 'ogrenci', userId = null }) {
  const safeName = escapeHtml(username || 'Geliştirici');
  const isMentor = String(role).toLowerCase() === 'danisman';
  const subject = "COD+'a Hoş Geldin! Kodlama Yolculuğun Başladı 🚀";
  const body = `
    <p>Merhaba <strong>${safeName}</strong>,</p>
    <p><strong>COD+ 2026</strong> hesabın başarıyla oluşturuldu! ${
      isMentor
        ? 'Danışman & Mentör panelinden öğrenci ekiplerini, görevlerini ve gelişim istatistiklerini anlık takip edebilirsin.'
        : 'Seni bekleyen 310 etkileşimli ders, 7 programlama dili, Sokratik AI Mentör ve gerçek ekip projeleriyle kodlamayı eğlenerek öğreneceksin.'
    }</p>
    <p style="margin-top:20px;">
      <a href="${APP_URL}" style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#0284c7,#6366f1);color:#ffffff;text-decoration:none;border-radius:11px;font-weight:700;">
        Hemen COD+'a Gir →
      </a>
    </p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout("COD+'a Hoş Geldin! 🚀", body),
    emailType: 'welcome',
    userId,
  });
}

// 2. Şifremi Unuttum — Tek Kullanımlık 6 Haneli Kod
async function sendPasswordResetCodeEmail({ to, username, code, userId = null }) {
  const safeName = escapeHtml(username || 'Kullanıcı');
  const safeCode = escapeHtml(code);
  const subject = `🔐 COD+ Tek Kullanımlık Şifre Yenileme Kodun: ${safeCode}`;
  const body = `
    <p>Merhaba <strong>${safeName}</strong>,</p>
    <p>COD+ hesabın için şifre yenileme talebi aldık. Aşağıdaki <strong>tek kullanımlık kodu</strong> ekrana girerek hemen yeni şifreni belirleyebilir ve sisteme devam edebilirsin:</p>
    <div style="text-align:center;margin:22px 0;">
      <span style="display:inline-block;font-size:32px;letter-spacing:8px;font-weight:800;color:#38bdf8;background:#090d16;border:2px dashed #38bdf8;padding:14px 26px;border-radius:14px;">
        ${safeCode}
      </span>
    </div>
    <p style="font-size:13px;color:#94a3b8;">⏱️ Bu kod <strong>15 dakika</strong> boyunca geçerlidir ve yalnızca 1 kez kullanılabilir. Bu talebi sen yapmadıysan bu e-postayı görmezden gelebilirsin.</p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout('Tek Kullanımlık Şifre Yenileme Kodu 🔐', body),
    emailType: 'password_reset_otp',
    userId,
  });
}

// 3. Birkaç Gün Girmeyen Kullanıcıya Eğlenceli / Samimi / Hafif Zorba Motivasyon Mailleri
const PLAYFUL_NUDGE_TEMPLATES = [
  {
    subject: '👀 Kodların seni soruyor... Neredesin?',
    title: 'İki satır kod yazmaya üşendin mi yoksa? 😏',
    body: (name, days) =>
      `<p>Selam <strong>${name}</strong>,</p><p>Tam <strong>${days} gündür</strong> ortalarda yoksun! HTML etiketlerin kendi kendine kapanmaya çalışıyor, CSS'in ortalanamıyor diye ağlıyor. Gel de şu 5 dakikalık dersi bitir, arkadaşların seni XP sıralamasında geçti bile! 🔥</p>`,
    cta: 'Hemen Dön ve Seriyi Kurtar 🚀',
  },
  {
    subject: '💀 Serin eriyor, elmasların bavulunu topladı!',
    title: 'Böyle mi anlaşmıştık şampiyon? 🤨',
    body: (name, days) =>
      `<p>Hey <strong>${name}</strong>,</p><p><strong>${days} gündür</strong> COD+'a uğramadın. Bu gidişle "Kod Yazacağım" sözün pazartesi başlanan diyetlere dönecek! 😅 Hadi bahane yok, sadece 1 ders çözüp elmaslarını topla.</p>`,
    cta: '1 Dersle Sahalara Dön 💎',
  },
  {
    subject: '🤖 COD+ AI Mentör kapıda bekliyor (biraz trip atıyor)',
    title: 'Bizi unuttun mu yoksa? 🥺',
    body: (name, days) =>
      `<p>Merhaba <strong>${name}</strong>,</p><p><strong>${days} gündür</strong> bana hiç hata sormadın, kendimi işsiz hissediyorum! Gel de birlikte bir ders çözelim, söz cevabı hemen söylemeyeceğim ama çok güzel ipuçları vereceğim 😉</p>`,
    cta: 'AI Mentörü Sevindir 🤖',
  },
  {
    subject: '🚨 Acil Durum: Bugün de kod yazmazsan klavyen küsecek!',
    title: 'Kısa bir mola dedik, tatile çıktın! 🏖️',
    body: (name, days) =>
      `<p>Selam <strong>${name}</strong>,</p><p>Tam <strong>${days} gündür</strong> tek satır kod yazmadın. Her gün sadece 5 dakika ayırmak bile seni rakiplerinin önüne geçirir. Kahveni al, tek tıkla kaldığın yerden devam et!</p>`,
    cta: 'Kaldığım Yerden Devam Et ⚡',
  },
  {
    subject: '🏆 Rakiplerin lig atlıyor, sen hâlâ izliyor musun?',
    title: 'Liderlik tablosu seni özledi! 🔥',
    body: (name, days) =>
      `<p>Hey <strong>${name}</strong>,</p><p><strong>${days} günlük</strong> sessizliği bozma vakti geldi. Küçük bir ders + 1 mini test ile hem +50 XP hem +10 Elmas cebinde. Haydi göster kendini!</p>`,
    cta: 'XP Avına Başla ⭐',
  },
];

async function sendInactivityNudgeEmail({ to, username, daysInactive = 3, userId = null }) {
  const tpl = PLAYFUL_NUDGE_TEMPLATES[Math.floor(Math.random() * PLAYFUL_NUDGE_TEMPLATES.length)];
  const safeName = escapeHtml(username || 'Geliştirici');
  const htmlBody = `
    ${tpl.body(safeName, Math.max(2, Number(daysInactive) || 2))}
    <p style="margin-top:20px;">
      <a href="${APP_URL}" style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#0284c7,#6366f1);color:#ffffff;text-decoration:none;border-radius:11px;font-weight:700;">
        ${tpl.cta}
      </a>
    </p>
  `;
  return sendEmail({
    to,
    subject: tpl.subject,
    html: wrapEmailLayout(tpl.title, htmlBody),
    emailType: 'inactivity_nudge',
    userId,
  });
}

// 4. Yeni Görev Atandığında Bildirim Maili
async function sendTaskAssignedEmail({
  to,
  assigneeName,
  assignerName,
  projectTitle,
  taskTitle,
  dueDate = null,
  userId = null,
}) {
  const safeAssignee = escapeHtml(assigneeName || 'Ekip Üyesi');
  const safeAssigner = escapeHtml(assignerName || 'Proje Yöneticisi / Danışman');
  const safeProject = escapeHtml(projectTitle || 'COD+ Projesi');
  const safeTask = escapeHtml(taskTitle || 'Yeni Görev');
  const dueLine = dueDate
    ? `<p>📅 <strong>Teslim Tarihi:</strong> ${escapeHtml(String(dueDate).slice(0, 10))}</p>`
    : '';
  const subject = `📌 Yeni Görev Atandı: ${taskTitle} (${projectTitle})`;
  const body = `
    <p>Merhaba <strong>${safeAssignee}</strong>,</p>
    <p><strong>${safeAssigner}</strong> tarafından <strong>"${safeProject}"</strong> projesinde sana yeni bir görev atandı:</p>
    <div style="background:#090d16;border-left:4px solid #38bdf8;padding:12px 16px;border-radius:10px;margin:14px 0;">
      <div style="font-size:16px;font-weight:700;color:#f8fafc;">🎯 ${safeTask}</div>
    </div>
    ${dueLine}
    <p>Hemen görevini inceleyip kodlamaya başlayalım! 💪🚀</p>
    <p style="margin-top:18px;">
      <a href="${APP_URL}" style="display:inline-block;padding:11px 22px;background:linear-gradient(135deg,#0284c7,#6366f1);color:#ffffff;text-decoration:none;border-radius:11px;font-weight:700;">
        Görev Panosuna Git →
      </a>
    </p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout('Sana Yeni Bir Görev Atandı! 📌', body),
    emailType: 'task_assigned',
    userId,
  });
}

// 5. Görev Tamamlandığında Danışmana, Proje Yöneticisine ve Diğer Ekip Üyelerine Mail
async function sendTaskCompletedEmails({
  projectId,
  projectTitle,
  taskTitle,
  completedByUserId,
  completedByName,
  commitUrl = null,
  previewUrl = null,
  statusLabel = 'tamamlandı',
}) {
  if (!isConfigured() || !projectId) return { notified: 0 };

  try {
    const projRes = await query(
      `SELECT p.title, p.creator_id, p.manager_id, p.advisor_id
       FROM public.projects p WHERE p.id = $1 LIMIT 1`,
      [projectId]
    );
    const proj = projRes.rows[0];
    if (!proj) return { notified: 0 };

    const memberRes = await query(
      `SELECT DISTINCT u.id, u.username, u.email, u.role
       FROM public.users u
       WHERE u.id IN (
         SELECT pm.user_id FROM public.project_members pm WHERE pm.project_id = $1
         UNION
         SELECT unnest(ARRAY[$2::int, $3::int, $4::int])
       )
       AND u.email IS NOT NULL`,
      [projectId, proj.creator_id || null, proj.manager_id || null, proj.advisor_id || null]
    );

    const recipients = (memberRes.rows || []).filter(
      (u) => Number(u.id) !== Number(completedByUserId) && u.email && u.email.includes('@')
    );

    const safeActor = escapeHtml(completedByName || 'Bir ekip üyesi');
    const safeProject = escapeHtml(projectTitle || proj.title || 'COD+ Projesi');
    const safeTask = escapeHtml(taskTitle || 'Görev');
    const safeStatus = escapeHtml(statusLabel);

    let linksHtml = '';
    if (commitUrl) {
      linksHtml += `<p>🔗 <strong>GitHub Commit / Kod:</strong> <a href="${escapeHtml(commitUrl)}" style="color:#38bdf8;">${escapeHtml(commitUrl)}</a></p>`;
    }
    if (previewUrl) {
      linksHtml += `<p>🌐 <strong>Canlı Önizleme:</strong> <a href="${escapeHtml(previewUrl)}" style="color:#34d399;">${escapeHtml(previewUrl)}</a></p>`;
    }

    let sentCount = 0;
    for (const r of recipients) {
      const roleNote =
        Number(r.id) === Number(proj.advisor_id)
          ? 'Danışman olarak inceleyip onaylayabilirsin.'
          : Number(r.id) === Number(proj.manager_id) || Number(r.id) === Number(proj.creator_id)
            ? 'Proje Yöneticisi olarak görevi kontrol edebilirsin.'
            : 'Ekip arkadaşının ilerlemesini proje panosundan görebilirsin.';

      const body = `
        <p>Merhaba <strong>${escapeHtml(r.username || 'Ekip Üyesi')}</strong>,</p>
        <p><strong>${safeActor}</strong>, <strong>"${safeProject}"</strong> projesindeki şu görevi <strong>${safeStatus}</strong>:</p>
        <div style="background:#090d16;border-left:4px solid #10b981;padding:12px 16px;border-radius:10px;margin:14px 0;">
          <div style="font-size:16px;font-weight:700;color:#f8fafc;">✅ ${safeTask}</div>
        </div>
        ${linksHtml}
        <p>${roleNote}</p>
        <p style="margin-top:18px;">
          <a href="${APP_URL}" style="display:inline-block;padding:11px 22px;background:linear-gradient(135deg,#10b981,#0284c7);color:#ffffff;text-decoration:none;border-radius:11px;font-weight:700;">
            Projeyi Görüntüle →
          </a>
        </p>
      `;

      const res = await sendEmail({
        to: r.email,
        subject: `✅ Görev Güncellemesi: ${taskTitle} (${proj.title})`,
        html: wrapEmailLayout('Ekip Görevi Tamamlandı! 🎉', body),
        emailType: 'task_completed',
        userId: r.id,
      });
      if (res.sent) sentCount++;
    }
    return { notified: sentCount, totalRecipients: recipients.length };
  } catch (err) {
    console.warn('⚠️ sendTaskCompletedEmails error:', err.message);
    return { notified: 0, error: err.message };
  }
}

module.exports = {
  getEmailTransportInfo,
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetCodeEmail,
  sendInactivityNudgeEmail,
  sendTaskAssignedEmail,
  sendTaskCompletedEmails,
};
