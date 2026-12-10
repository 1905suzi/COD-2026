const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const {
  isConfigured,
  query,
  getSchemaMeta,
  hasTable,
  hasColumn,
} = require('./src/config/db');
const { apiGeneralLimiter } = require('./src/middleware/rateLimit');
const { RENDER_AI_URL } = require('./src/utils/mentorEvents');
const authRoutes = require('./src/routes/auth');
const lessonRoutes = require('./src/routes/lessons');
const economyRoutes = require('./src/routes/economy');
const projectRoutes = require('./src/routes/projects');
const mentorAiRoutes = require('./src/routes/mentorsAi');
const socialRoutes = require('./src/routes/social');
const githubRoutes = require('./src/routes/github');
const advisorRoutes = require('./src/routes/advisor');
const surveyRoutes = require('./src/routes/surveys');
const emailRoutes = require('./src/routes/emails');
const duelRoutes = require('./src/routes/duels');

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Required behind Render / Railway reverse proxies for accurate rate-limiting IP
app.set('trust proxy', 1);

const configuredOrigins = String(
  process.env.CORS_ORIGIN ||
    'https://1905suzi.github.io,http://localhost:5500,http://127.0.0.1:5500,http://localhost:3000,http://127.0.0.1:3000'
)
  .split(',')
  .map((o) => o.trim())
  .filter((o) => o && o !== '*' && o !== 'null');

function isAllowedOrigin(origin) {
  if (!origin) return true; // Same-origin or non-browser CLI/healthcheck requests without Origin
  if (configuredOrigins.includes(origin)) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  if (/^https:\/\/1905suzi\.github\.io$/i.test(origin)) return true;
  return false;
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS engellendi: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-ai-service-key',
      'x-codplus-user-email',
    ],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiGeneralLimiter);

/**
 * GET /api/health — Supabase PostgreSQL bağlantısı ve servis sağlık kontrolü
 */
app.get('/api/health', async (_req, res) => {
  const aiFallbackActive = Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !== 'AIzaSy_BURAYA_GEMINI_API_KEY_GELECEK'
  );
  const supabaseKeyConfigured = Boolean(
    (process.env.SUPABASE_SECRET_KEY &&
      !process.env.SUPABASE_SECRET_KEY.includes('<GIZLI_ANAHTARI')) ||
      (process.env.SUPABASE_SERVICE_ROLE_KEY &&
        !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('<GIZLI_ANAHTARI'))
  );

  if (!isConfigured()) {
    return res.status(503).json({
      ok: false,
      status: 'degraded',
      platform: 'COD+ 2026 Backend API',
      database: 'Not Configured (DATABASE_URL missing or placeholder)',
      supabaseUrl: process.env.SUPABASE_URL || null,
      supabaseSecretConfigured: supabaseKeyConfigured,
      renderAiUrl: RENDER_AI_URL,
      n8nMentorBridge: Boolean(
        process.env.N8N_AI_MENTOR_WEBHOOK_URL && process.env.CODPLUS_N8N_SECRET
      ),
      aiEngine: aiFallbackActive
        ? 'Render AI + Gemini Fallback'
        : 'Render AI + Simulation Fallback',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const ping = await query('SELECT NOW() AS db_time, current_database() AS db_name');
    const schemaMeta = await getSchemaMeta();

    const missingItems = [];
    if (!hasTable(schemaMeta, 'tasks')) missingItems.push('table:public.tasks');
    if (!hasTable(schemaMeta, 'student_weaknesses'))
      missingItems.push('table:public.student_weaknesses');
    if (!hasTable(schemaMeta, 'mentor_events'))
      missingItems.push('table:public.mentor_events');
    if (!hasTable(schemaMeta, 'shop_transactions'))
      missingItems.push('table:public.shop_transactions');
    if (!hasColumn(schemaMeta, 'users', 'claimed_streak_goals'))
      missingItems.push('column:public.users.claimed_streak_goals');
    if (!hasColumn(schemaMeta, 'projects', 'invite_code'))
      missingItems.push('column:public.projects.invite_code');
    if (!hasColumn(schemaMeta, 'projects', 'mentor_invite_code'))
      missingItems.push('column:public.projects.mentor_invite_code');
    if (!hasColumn(schemaMeta, 'projects', 'repo_url'))
      missingItems.push('column:public.projects.repo_url');
    if (!hasColumn(schemaMeta, 'projects', 'live_url'))
      missingItems.push('column:public.projects.live_url');
    if (hasTable(schemaMeta, 'tasks') && !hasColumn(schemaMeta, 'tasks', 'commit_url'))
      missingItems.push('column:public.tasks.commit_url');
    if (hasTable(schemaMeta, 'tasks') && !hasColumn(schemaMeta, 'tasks', 'preview_url'))
      missingItems.push('column:public.tasks.preview_url');
    if (!hasTable(schemaMeta, 'motivation_surveys'))
      missingItems.push('table:public.motivation_surveys');

    return res.json({
      ok: true,
      status: 'online',
      platform: 'COD+ 2026 Backend API',
      database: 'Supabase PostgreSQL Connected',
      dbName: ping.rows[0]?.db_name,
      dbTime: ping.rows[0]?.db_time,
      tableCount: schemaMeta.size,
      supabaseUrl: process.env.SUPABASE_URL || null,
      supabaseSecretConfigured: supabaseKeyConfigured,
      renderAiUrl: RENDER_AI_URL,
      n8nMentorBridge: Boolean(
        process.env.N8N_AI_MENTOR_WEBHOOK_URL && process.env.CODPLUS_N8N_SECRET
      ),
      missingSchemaItems: missingItems,
      aiEngine: aiFallbackActive
        ? 'Render AI + Gemini Fallback'
        : 'Render AI + Simulation Fallback',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      status: 'error',
      platform: 'COD+ 2026 Backend API',
      database: 'Supabase PostgreSQL Connection Failed',
      error: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Mount API route modules
app.use('/api', authRoutes);
app.use('/api', lessonRoutes);
app.use('/api', economyRoutes);
app.use('/api', projectRoutes);
app.use('/api', mentorAiRoutes);
app.use('/api', socialRoutes);
app.use('/api', githubRoutes);
app.use('/api', advisorRoutes);
app.use('/api', surveyRoutes);
app.use('/api', emailRoutes);
app.use('/api', duelRoutes);

// 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({
    error: `Endpoint bulunamadi: ${req.method} ${req.originalUrl}`,
  });
});

// Central error handler
app.use((err, _req, res, _next) => {
  const status = err.statusCode || (err.code === '23505' ? 409 : 500);
  if (status >= 500) {
    console.error('❌ API Hatasi:', err);
  }
  res.status(status).json({
    error: err.message || 'Sunucu tarafinda beklenmeyen bir hata olustu.',
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🚀 COD+ 2026 Supabase API http://localhost:${PORT} adresinde aktif!`);
    console.log(`📡 Saglik Kontrolu: http://localhost:${PORT}/api/health`);
    console.log('====================================================');
    // Otomatik günlük pasif kullanıcı motivasyon mail kontrolü (6 saatte bir)
    setInterval(() => {
      if (typeof emailRoutes.runInactivityNudgeSweep === 'function') {
        emailRoutes.runInactivityNudgeSweep(2, 30).catch(() => {});
      }
    }, 6 * 60 * 60 * 1000);
  });
}

module.exports = app;
