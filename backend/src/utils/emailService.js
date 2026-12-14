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

const EMAIL_THEMES = {
  welcome: {
    accent: '#38bdf8',
    accent2: '#6366f1',
    badgeBg: 'rgba(56,189,248,0.16)',
    badgeBorder: 'rgba(56,189,248,0.45)',
    badgeText: '#7dd3fc',
    badgeLabel: '🚀 HOŞ GELDİN',
    cardBg: '#0b1120',
    border: '#1e293b',
  },
  otp: {
    accent: '#f59e0b',
    accent2: '#fbbf24',
    badgeBg: 'rgba(245,158,11,0.16)',
    badgeBorder: 'rgba(251,191,36,0.45)',
    badgeText: '#fde68a',
    badgeLabel: '🔐 GÜVENLİK DOĞRULAMA',
    cardBg: '#12101a',
    border: '#33291a',
  },
  nudge_violet: {
    accent: '#a855f7',
    accent2: '#ec4899',
    badgeBg: 'rgba(168,85,247,0.18)',
    badgeBorder: 'rgba(192,132,252,0.45)',
    badgeText: '#e9d5ff',
    badgeLabel: '🔥 SERİ HATIRLATMA',
    cardBg: '#110d1f',
    border: '#2e1f47',
  },
  nudge_coral: {
    accent: '#f43f5e',
    accent2: '#fb923c',
    badgeBg: 'rgba(244,63,94,0.16)',
    badgeBorder: 'rgba(251,113,133,0.45)',
    badgeText: '#fecdd3',
    badgeLabel: '⚡ ACİL KOD ÇAĞRISI',
    cardBg: '#180d14',
    border: '#3f1d2b',
  },
  nudge_teal: {
    accent: '#14b8a6',
    accent2: '#38bdf8',
    badgeBg: 'rgba(20,184,166,0.16)',
    badgeBorder: 'rgba(45,212,191,0.45)',
    badgeText: '#99f6e4',
    badgeLabel: '🤖 COD+ AI MENTÖR',
    cardBg: '#09171a',
    border: '#163a40',
  },
  task_assigned: {
    accent: '#0ea5e9',
    accent2: '#3b82f6',
    badgeBg: 'rgba(14,165,233,0.16)',
    badgeBorder: 'rgba(56,189,248,0.45)',
    badgeText: '#bae6fd',
    badgeLabel: '📌 YENİ GÖREV ATANDI',
    cardBg: '#0a1426',
    border: '#1d3557',
  },
  task_completed: {
    accent: '#10b981',
    accent2: '#34d399',
    badgeBg: 'rgba(16,185,129,0.16)',
    badgeBorder: 'rgba(52,211,153,0.45)',
    badgeText: '#a7f3d0',
    badgeLabel: '✅ GÖREV TAMAMLANDI',
    cardBg: '#081a15',
    border: '#164236',
  },
};

function wrapEmailLayout(title, bodyHtml, themeKey = 'welcome') {
  const t = EMAIL_THEMES[themeKey] || EMAIL_THEMES.welcome;
  return `
    <div style="background:#050814;padding:24px 12px;font-family:'Segoe UI',Inter,Arial,sans-serif;">
      <div style="max-width:580px;margin:0 auto;background:${t.cardBg};color:#f8fafc;border-radius:20px;border:1px solid ${t.border};overflow:hidden;box-shadow:0 18px 44px rgba(0,0,0,0.45);">
        <div style="height:5px;background:linear-gradient(90deg,${t.accent},${t.accent2});"></div>
        <div style="padding:26px 26px 22px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
            <tr>
              <td style="vertical-align:middle;">
                <span style="display:inline-block;background:linear-gradient(135deg,${t.accent},${t.accent2});color:#ffffff;font-weight:800;font-size:12.5px;padding:5px 12px;border-radius:999px;letter-spacing:0.4px;">&lt;/&gt; COD+ 2026</span>
              </td>
              <td align="right" style="vertical-align:middle;">
                <span style="display:inline-block;background:${t.badgeBg};border:1px solid ${t.badgeBorder};color:${t.badgeText};font-weight:700;font-size:11px;padding:4px 10px;border-radius:999px;">${t.badgeLabel}</span>
              </td>
            </tr>
          </table>
          <h2 style="color:#f8fafc;margin:0 0 14px;font-size:21px;line-height:1.35;font-weight:800;">${title}</h2>
          <div style="font-size:14.5px;line-height:1.7;color:#cbd5e1;">
            ${bodyHtml}
          </div>
          <div style="margin-top:24px;padding-top:16px;border-top:1px solid ${t.border};font-size:12px;color:#64748b;">
            <strong style="color:#94a3b8;">COD+ 2026</strong> · Oyunlaştırılmış Sokratik Yazılım Eğitim Platformu ·
            <a href="${APP_URL}" style="color:${t.accent};text-decoration:none;font-weight:600;">Platformu Aç →</a>
          </div>
        </div>
      </div>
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

function stripHtmlToPlainText(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h2|h3|li|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Core email dispatcher: prefers Brevo/Apps Script HTTPS (Render-safe),
 * falls back to Resend / SMTP. Sends multipart HTML + plain text for better inbox delivery.
 */
async function sendEmail({ to, subject, html, emailType = 'general', userId = null }) {
  const recipient = String(to || '').trim();
  if (!recipient || !recipient.includes('@')) {
    return { sent: false, reason: 'invalid_recipient' };
  }

  const plainText = stripHtmlToPlainText(html);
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
          textContent: plainText,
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
        body: JSON.stringify({ secret, to: recipient, subject, html, text: plainText }),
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
          text: plainText,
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
      text: plainText,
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

// 1. Hoş Geldin Maili (Kozmik Mavi / İndigo Tema)
async function sendWelcomeEmail({ to, username, role = 'ogrenci', userId = null }) {
  const safeName = escapeHtml(username || 'Geliştirici');
  const isMentor = String(role).toLowerCase() === 'danisman';
  const subject = 'COD+ 2026 - Hesabın Oluşturuldu, Hoş Geldin';
  const body = `
    <p style="margin:0 0 12px;">Merhaba <strong style="color:#f8fafc;">${safeName}</strong>,</p>
    <p style="margin:0 0 16px;"><strong style="color:#7dd3fc;">COD+ 2026</strong> hesabın başarıyla oluşturuldu! ${
      isMentor
        ? 'Danışman & Mentör panelinden öğrenci ekiplerini, görevlerini ve gelişim istatistiklerini anlık takip edebilirsin.'
        : 'Seni bekleyen 310 etkileşimli ders, 7 programlama dili, Sokratik AI Mentör ve gerçek ekip projeleriyle kodlamayı eğlenerek öğreneceksin.'
    }</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0 20px;">
      <tr>
        <td style="padding:10px 12px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.25);border-radius:12px;font-size:13px;color:#e0f2fe;">
          ✨ <strong>310 Ders &amp; 7 Dil</strong> · 🤖 <strong>Sokratik AI Mentör</strong> · 🚀 <strong>Canlı Ekip Projeleri</strong>
        </td>
      </tr>
    </table>
    <p style="margin:0;">
      <a href="${APP_URL}" style="display:inline-block;padding:12px 26px;background:linear-gradient(135deg,#0284c7,#6366f1);color:#ffffff;text-decoration:none;border-radius:12px;font-weight:700;font-size:14px;">
        Hemen COD+'a Gir →
      </a>
    </p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout("COD+'a Hoş Geldin! 🚀", body, 'welcome'),
    emailType: 'welcome',
    userId,
  });
}

// 2. Şifremi Unuttum — Tek Kullanımlık 6 Haneli Kod (Güvenlik Altın / Kehribar Tema)
async function sendPasswordResetCodeEmail({ to, username, code, userId = null }) {
  const safeName = escapeHtml(username || 'Kullanıcı');
  const safeCode = escapeHtml(code);
  const subject = `COD+ 2026 - Tek Kullanımlık Şifre Yenileme Kodun: ${safeCode}`;
  const body = `
    <p style="margin:0 0 12px;">Merhaba <strong style="color:#f8fafc;">${safeName}</strong>,</p>
    <p style="margin:0 0 18px;">COD+ hesabın için şifre yenileme talebi aldık. Aşağıdaki <strong style="color:#fde68a;">tek kullanımlık 6 haneli kodu</strong> ekrana girerek hemen yeni şifreni belirleyebilirsin:</p>
    <div style="text-align:center;margin:20px 0;padding:18px;background:rgba(245,158,11,0.09);border:1px solid rgba(251,191,36,0.45);border-radius:16px;">
      <div style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#fcd34d;margin-bottom:6px;font-weight:700;">Tek Kullanımlık Doğrulama Kodu</div>
      <div style="font-family:'Courier New',monospace;font-size:34px;letter-spacing:10px;font-weight:900;color:#ffffff;">${safeCode}</div>
    </div>
    <p style="font-size:12.5px;color:#94a3b8;margin:0;">⏱️ Bu kod <strong style="color:#fde68a;">15 dakika</strong> geçerlidir ve yalnızca 1 kez kullanılabilir. Bu talebi sen yapmadıysan güvenle görmezden gelebilirsin.</p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout('Şifre Yenileme Kodun Hazır 🔐', body, 'otp'),
    emailType: 'password_reset_otp',
    userId,
  });
}

// 3. Birkaç Gün Girmeyen Kullanıcıya Eğlenceli / Samimi / Hafif Zorba Motivasyon Mailleri (Her Mailde Farklı Neon Tema!)
const PLAYFUL_NUDGE_TEMPLATES = [
  {
    theme: 'nudge_violet',
    btnBg: 'linear-gradient(135deg,#9333ea,#ec4899)',
    subject: 'COD+ 2026 - Kodların seni özledi, neredesin?',
    title: 'İki satır kod yazmaya üşendin mi yoksa? 😏',
    body: (name, days) =>
      `<p style="margin:0 0 12px;">Selam <strong style="color:#f8fafc;">${name}</strong>,</p><p style="margin:0 0 16px;">Tam <strong style="color:#e9d5ff;">${days} gündür</strong> ortalarda yoksun! HTML etiketlerin kendi kendine kapanmaya çalışıyor, CSS'in ortalanamıyor diye ağlıyor. Gel de şu 5 dakikalık dersi bitir, arkadaşların seni XP sıralamasında geçti bile! 🔥</p>`,
    cta: 'Hemen Dön ve Seriyi Kurtar 🚀',
  },
  {
    theme: 'nudge_coral',
    btnBg: 'linear-gradient(135deg,#e11d48,#f97316)',
    subject: 'COD+ 2026 - Serin eriyor, 1 dersle sahalara dön',
    title: 'Böyle mi anlaşmıştık şampiyon? 🤨',
    body: (name, days) =>
      `<p style="margin:0 0 12px;">Hey <strong style="color:#f8fafc;">${name}</strong>,</p><p style="margin:0 0 16px;"><strong style="color:#fecdd3;">${days} gündür</strong> COD+'a uğramadın. Bu gidişle "Kod Yazacağım" sözün pazartesi başlanan diyetlere dönecek! 😅 Hadi bahane yok, sadece 1 ders çözüp elmaslarını topla.</p>`,
    cta: '1 Dersle Sahalara Dön 💎',
  },
  {
    theme: 'nudge_teal',
    btnBg: 'linear-gradient(135deg,#0d9488,#0284c7)',
    subject: 'COD+ 2026 - AI Mentör ders için seni bekliyor',
    title: 'Bizi unuttun mu yoksa? 🥺',
    body: (name, days) =>
      `<p style="margin:0 0 12px;">Merhaba <strong style="color:#f8fafc;">${name}</strong>,</p><p style="margin:0 0 16px;"><strong style="color:#99f6e4;">${days} gündür</strong> bana hiç hata sormadın, kendimi işsiz hissediyorum! Gel de birlikte bir ders çözelim, söz cevabı hemen söylemeyeceğim ama çok güzel ipuçları vereceğim 😉</p>`,
    cta: 'AI Mentörü Sevindir 🤖',
  },
  {
    theme: 'nudge_coral',
    btnBg: 'linear-gradient(135deg,#f43f5e,#fb923c)',
    subject: 'COD+ 2026 - Kısa bir mola dedik, kaldığın yerden devam et',
    title: 'Kısa bir mola dedik, tatile çıktın! 🏖️',
    body: (name, days) =>
      `<p style="margin:0 0 12px;">Selam <strong style="color:#f8fafc;">${name}</strong>,</p><p style="margin:0 0 16px;">Tam <strong style="color:#fecdd3;">${days} gündür</strong> tek satır kod yazmadın. Her gün sadece 5 dakika ayırmak bile seni rakiplerinin önüne geçirir. Kahveni al, tek tıkla kaldığın yerden devam et!</p>`,
    cta: 'Kaldığım Yerden Devam Et ⚡',
  },
  {
    theme: 'nudge_violet',
    btnBg: 'linear-gradient(135deg,#7c3aed,#ec4899)',
    subject: 'COD+ 2026 - Liderlik tablosunda yerini koru',
    title: 'Liderlik tablosu seni özledi! 🔥',
    body: (name, days) =>
      `<p style="margin:0 0 12px;">Hey <strong style="color:#f8fafc;">${name}</strong>,</p><p style="margin:0 0 16px;"><strong style="color:#e9d5ff;">${days} günlük</strong> sessizliği bozma vakti geldi. Küçük bir ders + 1 mini test ile hem +50 XP hem +10 Elmas cebinde. Haydi göster kendini!</p>`,
    cta: 'XP Avına Başla ⭐',
  },
];

async function sendInactivityNudgeEmail({ to, username, daysInactive = 3, userId = null }) {
  const tpl = PLAYFUL_NUDGE_TEMPLATES[Math.floor(Math.random() * PLAYFUL_NUDGE_TEMPLATES.length)];
  const safeName = escapeHtml(username || 'Geliştirici');
  const htmlBody = `
    ${tpl.body(safeName, Math.max(2, Number(daysInactive) || 2))}
    <p style="margin:18px 0 0;">
      <a href="${APP_URL}" style="display:inline-block;padding:12px 26px;background:${tpl.btnBg};color:#ffffff;text-decoration:none;border-radius:12px;font-weight:700;font-size:14px;">
        ${tpl.cta}
      </a>
    </p>
  `;
  return sendEmail({
    to,
    subject: tpl.subject,
    html: wrapEmailLayout(tpl.title, htmlBody, tpl.theme),
    emailType: 'inactivity_nudge',
    userId,
  });
}

// 4. Yeni Görev Atandığında Bildirim Maili (Elektrik Mavi Kanban Tema)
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
    ? `<div style="margin-top:8px;font-size:12.5px;color:#93c5fd;">📅 Teslim Tarihi: <strong>${escapeHtml(String(dueDate).slice(0, 10))}</strong></div>`
    : '';
  const subject = `COD+ 2026 - Yeni Görev Atandı: ${taskTitle} (${projectTitle})`;
  const body = `
    <p style="margin:0 0 12px;">Merhaba <strong style="color:#f8fafc;">${safeAssignee}</strong>,</p>
    <p style="margin:0 0 14px;"><strong style="color:#bae6fd;">${safeAssigner}</strong> tarafından <strong style="color:#f8fafc;">"${safeProject}"</strong> projesinde sana yeni bir görev atandı:</p>
    <div style="background:rgba(14,165,233,0.1);border:1px solid rgba(56,189,248,0.35);border-radius:14px;padding:14px 16px;margin:14px 0 18px;">
      <div style="font-size:11px;font-weight:700;color:#7dd3fc;letter-spacing:0.6px;margin-bottom:5px;">PROJE GÖREVİ</div>
      <div style="font-size:16px;font-weight:800;color:#ffffff;">🎯 ${safeTask}</div>
      ${dueLine}
    </div>
    <p style="margin:0 0 18px;">Hemen görevini inceleyip kodlamaya başlayalım! 💪🚀</p>
    <p style="margin:0;">
      <a href="${APP_URL}" style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#ffffff;text-decoration:none;border-radius:12px;font-weight:700;font-size:14px;">
        Görev Panosuna Git →
      </a>
    </p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout('Sana Yeni Bir Görev Atandı! 📌', body, 'task_assigned'),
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
        <p style="margin:0 0 12px;">Merhaba <strong style="color:#f8fafc;">${escapeHtml(r.username || 'Ekip Üyesi')}</strong>,</p>
        <p style="margin:0 0 14px;"><strong style="color:#6ee7b7;">${safeActor}</strong>, <strong style="color:#f8fafc;">"${safeProject}"</strong> projesindeki şu görevi <strong>${safeStatus}</strong>:</p>
        <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(52,211,153,0.38);border-radius:14px;padding:14px 16px;margin:14px 0 16px;">
          <div style="font-size:11px;font-weight:700;color:#6ee7b7;letter-spacing:0.6px;margin-bottom:5px;">TAMAMLANAN GÖREV</div>
          <div style="font-size:16px;font-weight:800;color:#ffffff;">✅ ${safeTask}</div>
        </div>
        ${linksHtml}
        <p style="margin:0 0 18px;">${roleNote}</p>
        <p style="margin:0;">
          <a href="${APP_URL}" style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#10b981,#059669);color:#ffffff;text-decoration:none;border-radius:12px;font-weight:700;font-size:14px;">
            Projeyi Görüntüle →
          </a>
        </p>
      `;

      const res = await sendEmail({
        to: r.email,
        subject: `COD+ 2026 - Görev Güncellemesi: ${taskTitle} (${proj.title})`,
        html: wrapEmailLayout('Ekip Görevi Tamamlandı! 🎉', body, 'task_completed'),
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

// 2b. Kayıt E-posta Doğrulama — 6 Haneli Tek Kullanımlık Kod
async function sendEmailVerificationCodeEmail({ to, username, code }) {
  const safeName = escapeHtml(username || 'Geliştirici');
  const safeCode = escapeHtml(code);
  const subject = `COD+ 2026 - E-posta Doğrulama Kodun: ${safeCode}`;
  const body = `
    <p style="margin:0 0 12px;">Merhaba <strong style="color:#f8fafc;">${safeName}</strong>,</p>
    <p style="margin:0 0 18px;">COD+ hesabını oluşturmadan önce e-posta adresini doğrulaman gerekiyor. Aşağıdaki <strong style="color:#7dd3fc;">6 haneli doğrulama kodunu</strong> kayıt ekranına girerek hesabını anında aktif edebilirsin:</p>
    <div style="text-align:center;margin:20px 0;padding:18px;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.45);border-radius:16px;">
      <div style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#7dd3fc;margin-bottom:6px;font-weight:700;">E-posta Doğrulama Kodu</div>
      <div style="font-family:'Courier New',monospace;font-size:34px;letter-spacing:10px;font-weight:900;color:#ffffff;">${safeCode}</div>
    </div>
    <p style="font-size:12.5px;color:#94a3b8;margin:0;">⏱️ Bu kod <strong style="color:#7dd3fc;">15 dakika</strong> geçerlidir ve yalnızca 1 kez kullanılabilir. Kayıt talebini sen yapmadıysan bu e-postayı yok sayabilirsin.</p>
  `;
  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout('E-posta Adresini Doğrula ✅', body, 'welcome'),
    emailType: 'register_email_verification',
    userId: null,
  });
}

module.exports = {
  getEmailTransportInfo,
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetCodeEmail,
  sendEmailVerificationCodeEmail,
  sendInactivityNudgeEmail,
  sendTaskAssignedEmail,
  sendTaskCompletedEmails,
};
