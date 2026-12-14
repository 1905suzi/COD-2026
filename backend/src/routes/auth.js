const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const {
  query,
  withTransaction,
  getSchemaMeta,
  hasTable,
  hasColumn,
} = require('../config/db');
const { signToken, authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const {
  generateInviteCode,
  sanitizeUserRow,
  SUPPORTED_LANGUAGES,
} = require('../utils/gamification');
const {
  getUserById,
  getUserByEmail,
  insertUser,
  updateUserFields,
  syncUserEconomyState,
} = require('../utils/userQueries');
const lessonRoutes = require('./lessons');
const {
  sendWelcomeEmail,
  sendPasswordResetCodeEmail,
  sendEmailVerificationCodeEmail,
} = require('../utils/emailService');

const router = express.Router();
const BCRYPT_ROUNDS = 10;

/**
 * Asenkron, çökmez COD+ Hoş Geldin Maili (Gmail SMTP veya Resend)
 */
function sendWelcomeEmailAsync(user) {
  if (!user || !user.email) return;
  sendWelcomeEmail({
    to: user.email,
    username: user.username || user.name || 'Geliştirici',
    role: user.role || 'ogrenci',
    userId: user.id || null,
  }).catch((err) => {
    console.warn('[COD+ Welcome Email] Gonderilemedi (kayit etkilenmedi):', err && err.message);
  });
}

async function ensureUniqueUsername(_executor, baseName) {
  // Aynı isimle birden fazla kullanıcı kaydolabilir; benzersizlik user_tag (#6606) ile sağlanır.
  return String(baseName || 'Geliştirici')
    .trim()
    .replace(/#\d+$/, '')
    .trim()
    .slice(0, 42) || 'Geliştirici';
}

async function generateUniqueProjectCodes(executor, schemaMeta) {
  let groupCode = generateInviteCode('GRP');
  let mentorCode = generateInviteCode('MNT');
  const hasInviteCode = hasColumn(schemaMeta, 'projects', 'invite_code');
  const hasMentorCode = hasColumn(schemaMeta, 'projects', 'mentor_invite_code');

  for (let i = 0; i < 6; i += 1) {
    if (!hasInviteCode && !hasMentorCode) break;
    const checks = [];
    const params = [];
    if (hasInviteCode) {
      params.push(groupCode);
      checks.push(`UPPER(invite_code) = $${params.length}`);
    }
    if (hasMentorCode) {
      params.push(mentorCode);
      checks.push(`UPPER(mentor_invite_code) = $${params.length}`);
    }
    const { rows } = await executor.query(
      `SELECT id FROM projects WHERE ${checks.join(' OR ')} LIMIT 1`,
      params
    );
    if (rows.length === 0 && groupCode !== mentorCode) break;
    groupCode = generateInviteCode('GRP');
    mentorCode = generateInviteCode('MNT');
  }
  return { groupCode, mentorCode };
}

async function verifyPassword(plainPassword, storedHash) {
  if (!storedHash) return false;
  if (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$') || storedHash.startsWith('$2y$')) {
    return bcrypt.compare(plainPassword, storedHash);
  }
  // Support temporary MD5 reset hashes produced by schema.sql request_password_reset
  if (/^[a-f0-9]{32}$/i.test(storedHash)) {
    const md5 = crypto.createHash('md5').update(plainPassword).digest('hex');
    return md5.toLowerCase() === storedHash.toLowerCase();
  }
  return plainPassword === storedHash;
}

/**
 * Verifies & consumes a 6-digit pre-registration email verification OTP.
 */
async function verifyAndConsumeEmailCode(executor, schemaMeta, cleanEmail, rawCode) {
  if (!hasTable(schemaMeta, 'email_verification_codes')) return;
  const code = String(rawCode || '').trim();
  if (!/^\d{6}$/.test(code)) {
    const err = new Error('Lütfen e-posta adresinize gönderilen 6 haneli doğrulama kodunu girin.');
    err.statusCode = 400;
    throw err;
  }
  const codeHash = crypto.createHash('sha256').update(code).digest('hex');
  const recRes = await executor.query(
    `SELECT id, expires_at, verified_at
     FROM public.email_verification_codes
     WHERE LOWER(email) = LOWER($1)
       AND code_hash = $2
     ORDER BY created_at DESC
     LIMIT 1`,
    [cleanEmail, codeHash]
  );
  const record = recRes.rows[0];
  if (!record) {
    const err = new Error('Girilen 6 haneli e-posta doğrulama kodu hatalı.');
    err.statusCode = 400;
    throw err;
  }
  if (record.verified_at) {
    const err = new Error('Bu doğrulama kodu daha önce kullanılmış. Yeni kod isteyin.');
    err.statusCode = 400;
    throw err;
  }
  if (new Date(record.expires_at).getTime() < Date.now()) {
    const err = new Error('Doğrulama kodunun süresi dolmuş (15 dk). Yeni kod isteyin.');
    err.statusCode = 400;
    throw err;
  }
  await executor.query(
    'UPDATE public.email_verification_codes SET verified_at = NOW() WHERE id = $1',
    [record.id]
  );
}

/**
 * POST /api/auth/send-verification-code — Kayıt öncesi e-posta doğrulama kodu (6 haneli OTP) gönderir
 */
router.post('/auth/send-verification-code', authLimiter, async (req, res, next) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const rawName = String(req.body?.username || req.body?.name || 'Geliştirici').trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi girin.' });
    }

    const existing = await getUserByEmail({ query }, cleanEmail);
    if (existing) {
      return res.status(409).json({
        error: 'Bu e-posta adresi ile zaten kayıtlı bir hesap bulunuyor.',
      });
    }

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await query(
      `INSERT INTO public.email_verification_codes (email, code_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [cleanEmail, codeHash, expiresAt.toISOString()]
    );

    const mailRes = await sendEmailVerificationCodeEmail({
      to: cleanEmail,
      username: rawName,
      code,
    });

    if (!mailRes.sent) {
      return res.status(503).json({
        error: 'Doğrulama e-postası şu an gönderilemedi. Lütfen birkaç saniye sonra tekrar deneyin.',
        detail: mailRes.reason || 'email_not_sent',
      });
    }

    return res.json({
      success: true,
      message: '6 haneli e-posta doğrulama kodu adresinize gönderildi (15 dakika geçerli).',
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/register — Bireysel öğrenci kaydı (e-posta doğrulama kodu zorunlu)
 */
router.post('/auth/register', authLimiter, async (req, res, next) => {
  try {
    const {
      name,
      username,
      email,
      password,
      education_level,
      educationLevel,
      department,
      domain,
      domain_area,
      selected_language,
      verification_code,
      verificationCode,
    } = req.body;

    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawName = String(username || name || '').trim();
    if (!cleanEmail || !rawName || !password) {
      return res.status(400).json({
        error: 'Ad soyad/kullanici adi, e-posta ve sifre zorunludur.',
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        error: 'Sifre en az 6 karakter olmalidir.',
      });
    }

    const schemaMeta = await getSchemaMeta();
    const existing = await getUserByEmail({ query }, cleanEmail);
    if (existing) {
      return res.status(409).json({
        error: 'Bu e-posta adresi ile zaten kayitli bir hesap bulunuyor.',
      });
    }

    await verifyAndConsumeEmailCode({ query }, schemaMeta, cleanEmail, verification_code || verificationCode);

    const pwdHash = await bcrypt.hash(String(password), BCRYPT_ROUNDS);
    const uniqueUsername = await ensureUniqueUsername({ query }, rawName);
    const edu = String(education_level || educationLevel || 'Üniversite').trim();

    const created = await insertUser({ query }, schemaMeta, {
      username: uniqueUsername,
      email: cleanEmail,
      pwd_hash: pwdHash,
      role: 'ogrenci',
      level: 'Çırak',
      xp: 100,
      gems: 50,
      streak_days: 1,
      education_level: edu,
      department: department || '',
      domain_area: domain_area || domain || 'frontend',
      selected_language: selected_language || 'html',
      registered_with_project: false,
      auth_provider: 'local',
    });

    const user = sanitizeUserRow(created);
    const token = signToken(user);
    sendWelcomeEmailAsync(user);

    return res.status(201).json({
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/register-project — 3 alt modlu "Proje ile Kayıt"
 *   1. mode: "create"     -> Kullanıcı + proje (0 XP engeli olmadan, GRP-... + MNT-... kodları)
 *   2. mode: "join-team"  -> GRP-... doğrular (MNT-... girilirse 400), ogrenci + project_members
 *   3. mode: "join-mentor"-> MNT-... doğrular (GRP-... girilirse 400), danisman + advisor_id (project_members'a EKLEMEZ)
 */
async function handleRegisterWithProject(req, res, next) {
  try {
    const {
      mode = 'create',
      name,
      username,
      email,
      password,
      education_level,
      educationLevel,
      institution,
      department,
      // mode: create fields
      projectTitle,
      projectDesc,
      technologies,
      category,
      referenceCode,
      advisorId,
      advisorName,
      advisorEmail,
      // mode: join-team / join-mentor fields
      code,
      groupCode,
      mentorCode,
      memberRole,
      verification_code,
      verificationCode,
    } = req.body;

    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawName = String(username || name || '').trim();
    const inst = String(institution || department || '').trim();
    const edu = String(education_level || educationLevel || 'Lisans').trim();

    if (!cleanEmail || !rawName || !password || !inst) {
      return res.status(400).json({
        error: 'Ad soyad, e-posta, sifre ve kurum/universite alanlari zorunludur.',
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Sifre en az 6 karakter olmalidir.' });
    }
    if (!['create', 'join-team', 'join-mentor'].includes(mode)) {
      return res.status(400).json({
        error: "Gecersiz kayit modu. 'create', 'join-team' veya 'join-mentor' kullanin.",
      });
    }

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      const existing = await getUserByEmail(client, cleanEmail);
      if (existing) {
        const err = new Error('Bu e-posta adresi ile zaten kayitli bir hesap bulunuyor.');
        err.statusCode = 409;
        throw err;
      }

      await verifyAndConsumeEmailCode(client, schemaMeta, cleanEmail, verification_code || verificationCode);

      const pwdHash = await bcrypt.hash(String(password), BCRYPT_ROUNDS);
      const uniqueUsername = await ensureUniqueUsername(client, rawName);

      if (mode === 'join-team') {
        const rawCode = String(groupCode || code || '').trim().toUpperCase();
        if (!rawCode) {
          const err = new Error('Lutfen Grup Kodunu (GRP-...) girin.');
          err.statusCode = 400;
          throw err;
        }
        if (rawCode.startsWith('MNT-')) {
          const err = new Error(
            "Bu bir Danisman Takip Kodudur (MNT-). Danisman kaydi icin 'join-mentor' modunu kullanin."
          );
          err.statusCode = 400;
          throw err;
        }
        if (!hasColumn(schemaMeta, 'projects', 'invite_code')) {
          const err = new Error('Veritabaninda projects.invite_code kolonu tanimli degil.');
          err.statusCode = 500;
          throw err;
        }

        const projRes = await client.query(
          'SELECT * FROM projects WHERE UPPER(invite_code) = $1 LIMIT 1',
          [rawCode]
        );
        const targetProj = projRes.rows[0];
        if (!targetProj) {
          const err = new Error('Girilen Grup Koduna (GRP-...) ait proje bulunamadi.');
          err.statusCode = 404;
          throw err;
        }

        const roleInProject = String(memberRole || 'Geliştirici').trim();
        const createdUser = await insertUser(client, schemaMeta, {
          username: uniqueUsername,
          email: cleanEmail,
          pwd_hash: pwdHash,
          role: 'ogrenci',
          level: 'Çırak',
          xp: 100,
          gems: 50,
          streak_days: 1,
          education_level: edu,
          department: inst,
          domain_area: 'frontend',
          projects: targetProj.title,
          bio: `${inst} · ${roleInProject}`,
          registered_with_project: true,
          auth_provider: 'project',
        });

        const hasJoinedVia = hasColumn(schemaMeta, 'project_members', 'joined_via');
        if (hasJoinedVia) {
          await client.query(
            `INSERT INTO project_members (project_id, user_id, role_in_project, joined_via)
             VALUES ($1, $2, $3, 'group_code')
             ON CONFLICT (project_id, user_id) DO NOTHING`,
            [targetProj.id, createdUser.id, roleInProject]
          );
        } else {
          await client.query(
            `INSERT INTO project_members (project_id, user_id, role_in_project)
             VALUES ($1, $2, $3)
             ON CONFLICT (project_id, user_id) DO NOTHING`,
            [targetProj.id, createdUser.id, roleInProject]
          );
        }

        const safeTeamProj = {
          ...targetProj,
          invite_code: null,
          mentor_invite_code: null,
          is_member: true,
          can_view_codes: false,
        };
        return { user: createdUser, project: safeTeamProj };
      }

      if (mode === 'join-mentor') {
        const rawCode = String(mentorCode || code || '').trim().toUpperCase();
        if (!rawCode) {
          const err = new Error('Lutfen Danisman Takip Kodunu (MNT-...) girin.');
          err.statusCode = 400;
          throw err;
        }
        if (rawCode.startsWith('GRP-') || rawCode.startsWith('TF-') || rawCode.startsWith('PRJ-')) {
          const err = new Error(
            "Grup kodunu burada kullanamazsiniz. Ekibe katilmak icin 'join-team' modunu secin."
          );
          err.statusCode = 400;
          throw err;
        }
        if (!hasColumn(schemaMeta, 'projects', 'mentor_invite_code')) {
          const err = new Error('Veritabaninda projects.mentor_invite_code kolonu tanimli degil.');
          err.statusCode = 500;
          throw err;
        }

        const projRes = await client.query(
          'SELECT * FROM projects WHERE UPPER(mentor_invite_code) = $1 LIMIT 1',
          [rawCode]
        );
        const targetProj = projRes.rows[0];
        if (!targetProj) {
          const err = new Error('Girilen Danisman Takip Koduna (MNT-...) ait proje bulunamadi.');
          err.statusCode = 404;
          throw err;
        }

        const createdAdvisor = await insertUser(client, schemaMeta, {
          username: uniqueUsername,
          email: cleanEmail,
          pwd_hash: pwdHash,
          role: 'danisman',
          level: 'Uzman',
          xp: 100,
          gems: 50,
          streak_days: 1,
          education_level: edu,
          mentor_level: edu,
          department: inst,
          domain_area: 'fullstack',
          projects: targetProj.title,
          bio: `${inst} · Proje Danışmanı`,
          registered_with_project: true,
          auth_provider: 'project',
        });

        if (hasTable(schemaMeta, 'mentors')) {
          await client.query(
            `INSERT INTO mentors (user_id, field, experience_level, company_or_school, bio)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              createdAdvisor.id,
              targetProj.category || 'Proje Danışmanlığı',
              edu,
              inst,
              `${inst} · ${edu}`,
            ]
          );
        }

        // Danisman project_members tablosuna EKLENMEZ; sadece projects.advisor_id uzerinden baglanir
        const projUpdates = [];
        const projParams = [];
        if (hasColumn(schemaMeta, 'projects', 'advisor_id')) {
          projParams.push(createdAdvisor.id);
          projUpdates.push(`advisor_id = $${projParams.length}`);
        }
        if (hasColumn(schemaMeta, 'projects', 'advisor_status')) {
          projParams.push('active');
          projUpdates.push(`advisor_status = $${projParams.length}`);
        }
        if (hasColumn(schemaMeta, 'projects', 'is_corporate')) {
          projParams.push(true);
          projUpdates.push(`is_corporate = $${projParams.length}`);
        }

        let updatedProject = targetProj;
        if (projUpdates.length > 0) {
          projParams.push(targetProj.id);
          const upRes = await client.query(
            `UPDATE projects SET ${projUpdates.join(', ')} WHERE id = $${projParams.length} RETURNING *`,
            projParams
          );
          updatedProject = upRes.rows[0] || targetProj;
        }

        const safeMentorProj = {
          ...updatedProject,
          invite_code: null,
          mentor_invite_code: null,
          is_member: true,
          can_view_codes: false,
        };
        return { user: createdAdvisor, project: safeMentorProj };
      }

      // mode === 'create'
      const cleanTitle = String(projectTitle || '').trim();
      const cleanDesc = String(projectDesc || '').trim();
      if (cleanTitle.length < 3) {
        const err = new Error('Proje adi en az 3 karakter olmalidir.');
        err.statusCode = 400;
        throw err;
      }
      if (cleanDesc.length < 15) {
        const err = new Error('Proje ozeti en az 15 karakter olmalidir.');
        err.statusCode = 400;
        throw err;
      }

      const techArray = Array.isArray(technologies)
        ? technologies.map((t) => String(t).trim()).filter(Boolean)
        : String(technologies || 'HTML5, JavaScript, Python')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);

      const createdUser = await insertUser(client, schemaMeta, {
        username: uniqueUsername,
        email: cleanEmail,
        pwd_hash: pwdHash,
        role: 'ogrenci',
        level: 'Çırak',
        xp: 100,
        gems: 50,
        streak_days: 1,
        education_level: edu,
        department: inst,
        domain_area: 'fullstack',
        known_languages: techArray.join(', '),
        projects: cleanTitle,
        bio: `${inst} · ${category || 'TÜBİTAK / Yarışma'}`,
        registered_with_project: true,
        auth_provider: 'project',
      });

      const { groupCode: grpCode, mentorCode: mntCode } =
        await generateUniqueProjectCodes(client, schemaMeta);

      const hasAdvisorInfo = Boolean(
        advisorId ||
          (advisorName && String(advisorName).trim()) ||
          (advisorEmail && String(advisorEmail).trim())
      );

      let resolvedAdvisorId = advisorId ? Number(advisorId) : null;
      if (!resolvedAdvisorId && advisorEmail && hasColumn(schemaMeta, 'projects', 'advisor_id')) {
        const advRes = await client.query(
          `SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND role = 'danisman' LIMIT 1`,
          [String(advisorEmail).trim()]
        );
        resolvedAdvisorId = advRes.rows[0]?.id || null;
      }

      const projCandidate = {
        creator_id: createdUser.id,
        title: cleanTitle,
        description: cleanDesc,
        technologies: techArray,
        looking_for_roles: ['Frontend Geliştirici', 'Backend Geliştirici'],
        invite_code: grpCode,
        mentor_invite_code: mntCode,
        advisor_id: resolvedAdvisorId,
        advisor_status: hasAdvisorInfo ? 'invited' : 'unassigned',
        category: category || 'TÜBİTAK / Yarışma',
        reference_code: referenceCode ? String(referenceCode).trim() : null,
        is_corporate: true,
        manager_id: createdUser.id,
        university: inst,
      };

      const cols = [];
      const vals = [];
      const placeholders = [];
      for (const [c, v] of Object.entries(projCandidate)) {
        if (hasColumn(schemaMeta, 'projects', c)) {
          cols.push(c);
          vals.push(v);
          placeholders.push(`$${vals.length}`);
        }
      }

      const projRes = await client.query(
        `INSERT INTO projects (${cols.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
        vals
      );
      const createdProject = projRes.rows[0];

      if (hasColumn(schemaMeta, 'project_members', 'joined_via')) {
        await client.query(
          `INSERT INTO project_members (project_id, user_id, role_in_project, joined_via)
           VALUES ($1, $2, 'Proje Yöneticisi', 'creator')`,
          [createdProject.id, createdUser.id]
        );
      } else {
        await client.query(
          `INSERT INTO project_members (project_id, user_id, role_in_project)
           VALUES ($1, $2, 'Proje Yöneticisi')`,
          [createdProject.id, createdUser.id]
        );
      }

      return {
        user: createdUser,
        project: {
          ...createdProject,
          invite_code: createdProject.invite_code || grpCode,
          mentor_invite_code: createdProject.mentor_invite_code || mntCode,
          invited_advisor: hasAdvisorInfo
            ? { name: advisorName || null, email: advisorEmail || null }
            : null,
        },
      };
    });

    const safeUser = sanitizeUserRow(result.user);
    const token = signToken(safeUser);
    sendWelcomeEmailAsync(safeUser);

    return res.status(201).json({
      token,
      user: safeUser,
      project: result.project,
    });
  } catch (err) {
    return next(err);
  }
}

router.post('/auth/register-project', authLimiter, handleRegisterWithProject);
router.post('/auth/register-with-project', authLimiter, handleRegisterWithProject);

/**
 * POST /api/auth/login — E-posta + şifre doğrulama ve JWT üretimi
 */
router.post('/auth/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'E-posta ve sifre zorunludur.' });
    }

    const schemaMeta = await getSchemaMeta();
    const userRow = await getUserByEmail({ query }, cleanEmail);
    if (!userRow) {
      return res.status(401).json({ error: 'E-posta veya sifre hatali.' });
    }

    const valid = await verifyPassword(String(password), userRow.pwd_hash);
    if (!valid) {
      return res.status(401).json({ error: 'E-posta veya sifre hatali.' });
    }

    const synced = await syncUserEconomyState({ query }, schemaMeta, userRow);
    const safeUser = sanitizeUserRow(synced);
    const token = signToken(safeUser);

    return res.json({
      token,
      user: safeUser,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/users/me & GET /api/auth/me — Oturum açmış kullanıcının tam profili + dil ilerlemesi
 */
async function handleGetMe(req, res, next) {
  try {
    const schemaMeta = await getSchemaMeta();
    const row = await getUserById({ query }, req.user.id);
    if (!row) {
      return res.status(404).json({ error: 'Kullanici bulunamadi.' });
    }

    const synced = await syncUserEconomyState({ query }, schemaMeta, row);
    const user = sanitizeUserRow(synced);

    const progressSnapshot = await lessonRoutes.buildUserProgressSnapshot(
      { query },
      schemaMeta,
      req.user.id,
      user.role
    );
    const langProgress = {};
    for (const lang of SUPPORTED_LANGUAGES) {
      langProgress[lang] = progressSnapshot.languages[lang]?.unlockedLevel || 1;
    }

    let mentorProfile = null;
    if (user.role === 'danisman' && hasTable(schemaMeta, 'mentors')) {
      const mRes = await query(
        'SELECT id, field, experience_level, company_or_school, bio, created_at FROM mentors WHERE user_id = $1 ORDER BY id DESC LIMIT 1',
        [req.user.id]
      );
      mentorProfile = mRes.rows[0] || null;
    }

    return res.json({
      user: {
        ...user,
        lang_progress: langProgress,
        mentor_profile: mentorProfile,
      },
    });
  } catch (err) {
    return next(err);
  }
}

router.get('/users/me', authenticateToken, handleGetMe);
router.get('/auth/me', authenticateToken, handleGetMe);

/**
 * PUT /api/users/me & PUT /api/users/profile — Profil, eğitim/kıdem düzeyi, biyografi ve ayar güncelleme
 */
async function handleUpdateProfile(req, res, next) {
  try {
    const schemaMeta = await getSchemaMeta();
    const {
      username,
      name,
      education_level,
      educationLevel,
      mentor_level,
      mentorLevel,
      department,
      known_languages,
      languages,
      domain_area,
      domain,
      projects,
      bio,
      avatar_url,
      avatar,
      selected_language,
      selectedLanguage,
      mentor_field,
      company_or_school,
    } = req.body;

    const patch = {
      username: username || name,
      education_level: education_level || educationLevel,
      mentor_level: mentor_level || mentorLevel,
      department,
      known_languages: known_languages !== undefined ? known_languages : languages,
      domain_area: domain_area || domain,
      projects,
      bio,
      avatar_url: avatar_url || avatar,
      selected_language: selected_language || selectedLanguage,
    };

    const updated = await updateUserFields({ query }, schemaMeta, req.user.id, patch);
    if (!updated) {
      return res.status(404).json({ error: 'Kullanici bulunamadi.' });
    }

    if (updated.role === 'danisman' && hasTable(schemaMeta, 'mentors')) {
      const mExists = await query('SELECT id FROM mentors WHERE user_id = $1 LIMIT 1', [
        req.user.id,
      ]);
      const expLevel = patch.mentor_level || patch.education_level || updated.education_level;
      if (mExists.rows.length > 0) {
        await query(
          `UPDATE mentors
           SET field = COALESCE($1, field),
               experience_level = COALESCE($2, experience_level),
               company_or_school = COALESCE($3, company_or_school),
               bio = COALESCE($4, bio)
           WHERE user_id = $5`,
          [
            mentor_field || null,
            expLevel || null,
            company_or_school || patch.department || null,
            patch.bio || null,
            req.user.id,
          ]
        );
      } else {
        await query(
          `INSERT INTO mentors (user_id, field, experience_level, company_or_school, bio)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            req.user.id,
            mentor_field || 'Yazılım Geliştirme',
            expLevel || 'Üniversite / Mentor',
            company_or_school || patch.department || '',
            patch.bio || '',
          ]
        );
      }
    }

    return res.json({
      success: true,
      user: sanitizeUserRow(updated),
    });
  } catch (err) {
    return next(err);
  }
}

router.put('/users/me', authenticateToken, handleUpdateProfile);
router.put('/users/profile', authenticateToken, handleUpdateProfile);

/**
 * POST /api/auth/forgot-password — Tek kullanımlık 6 haneli şifre yenileme kodu gönderir
 */
router.post('/auth/forgot-password', authLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi giriniz.' });
    }

    const userRes = await query(
      'SELECT * FROM public.users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email]
    );
    const user = userRes.rows[0];
    if (!user) {
      return res.status(404).json({ error: 'Bu e-posta adresine kayıtlı bir hesap bulunamadı.' });
    }

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await query(
      `INSERT INTO public.password_reset_codes (user_id, email, code_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [user.id, email, codeHash, expiresAt.toISOString()]
    );

    const mailRes = await sendPasswordResetCodeEmail({
      to: email,
      username: user.username || 'Kullanıcı',
      code,
      userId: user.id,
    });

    if (!mailRes.sent) {
      return res.status(503).json({
        error:
          'E-posta sunucusu henüz yapılandırılmamış veya yanıt veremedi. Lütfen Render ortam değişkenlerini (GMAIL_USER / GMAIL_APP_PASSWORD veya RESEND_API_KEY) kontrol edin.',
        detail: mailRes.reason || 'email_not_sent',
      });
    }

    return res.json({
      success: true,
      message: '6 haneli tek kullanımlık şifre yenileme kodu e-posta adresinize gönderildi (15 dakika geçerli).',
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/reset-password — 6 haneli tek kullanımlık kod ile şifreyi yeniler ve anında giriş yaptırır
 */
router.post('/auth/reset-password', authLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    const newPassword = String(req.body?.newPassword || req.body?.password || '').trim();

    if (!email || !code || newPassword.length < 6) {
      return res.status(400).json({
        error: 'E-posta, 6 haneli kod ve en az 6 karakterli yeni şifre gereklidir.',
      });
    }

    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const recRes = await query(
      `SELECT id, user_id, expires_at, used_at
       FROM public.password_reset_codes
       WHERE LOWER(email) = LOWER($1)
         AND code_hash = $2
       ORDER BY created_at DESC
       LIMIT 1`,
      [email, codeHash]
    );

    const record = recRes.rows[0];
    if (!record) {
      return res.status(400).json({ error: 'Girilen tek kullanımlık kod hatalı.' });
    }
    if (record.used_at) {
      return res.status(400).json({ error: 'Bu kod daha önce kullanılmış. Yeni bir kod talep edin.' });
    }
    if (new Date(record.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Kodun süresi dolmuş (15 dk). Yeni bir kod talep edin.' });
    }

    const hashedPwd = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await query('UPDATE public.users SET pwd_hash = $1 WHERE id = $2', [hashedPwd, record.user_id]);
    await query('UPDATE public.password_reset_codes SET used_at = NOW() WHERE id = $1', [record.id]);

    const userRes = await query('SELECT * FROM public.users WHERE id = $1 LIMIT 1', [record.user_id]);
    const user = userRes.rows[0];
    const token = signToken(user);

    return res.json({
      success: true,
      message: 'Şifreniz başarıyla yenilendi ve oturumunuz açıldı!',
      token,
      user: sanitizeUserRow(user),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
