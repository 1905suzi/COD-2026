const express = require('express');
const {
  query,
  withTransaction,
  getSchemaMeta,
  hasTable,
  hasColumn,
} = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { generateInviteCode } = require('../utils/gamification');
const {
  getXpColumn,
  getUserById,
  awardUserProgressAndStreak,
} = require('../utils/userQueries');
const { recordMentorBehaviorEvent } = require('../utils/mentorEvents');
const {
  sendTaskAssignedEmail,
  sendTaskCompletedEmails,
} = require('../utils/emailService');

const router = express.Router();

function sanitizeHttpUrl(raw, fieldName = 'URL') {
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
    const err = new Error(`Gecersiz ${fieldName}: yalnizca http:// veya https:// URL kabul edilir.`);
    err.statusCode = 400;
    throw err;
  }
  return trimmed;
}

function requireTasksTable(schemaMeta) {
  if (!hasTable(schemaMeta, 'tasks')) {
    const err = new Error(
      "Veritabaninda 'tasks' tablosu henuz olusturulmamis. Lutfen SQL yamasini uygulayin."
    );
    err.statusCode = 503;
    throw err;
  }
}

async function resolveAssigneeUserId(executor, taskRow) {
  if (taskRow.assignee_id) return Number(taskRow.assignee_id);
  const rawName = String(taskRow.assignee_name || taskRow.assignee || '')
    .replace(/\s*\(.*\)$/, '')
    .trim();
  if (!rawName) return null;
  const uRes = await executor.query(
    'SELECT id FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1',
    [rawName]
  );
  return uRes.rows[0]?.id || null;
}

async function fetchEnrichedProjects(executor, schemaMeta, filter = 'all', userId = null) {
  const hasAdvisorId = hasColumn(schemaMeta, 'projects', 'advisor_id');
  const hasManagerId = hasColumn(schemaMeta, 'projects', 'manager_id');

  const sql = `
    SELECT p.*,
           cu.username AS creator_name,
           ${hasManagerId ? 'mu.username AS manager_name,' : 'cu.username AS manager_name,'}
           ${hasAdvisorId ? 'au.username AS advisor_name, au.email AS advisor_email' : 'NULL AS advisor_name, NULL AS advisor_email'}
    FROM projects p
    LEFT JOIN users cu ON cu.id = p.creator_id
    ${hasManagerId ? 'LEFT JOIN users mu ON mu.id = p.manager_id' : ''}
    ${hasAdvisorId ? 'LEFT JOIN users au ON au.id = p.advisor_id' : ''}
    ORDER BY p.created_at DESC, p.id DESC
  `;
  const { rows: projRows } = await executor.query(sql);

  const memberSql = `
    SELECT pm.project_id, pm.user_id, pm.role_in_project, pm.joined_at, u.username, u.email
    FROM project_members pm
    JOIN users u ON u.id = pm.user_id
    ORDER BY pm.joined_at ASC
  `;
  const { rows: memberRows } = hasTable(schemaMeta, 'project_members')
    ? await executor.query(memberSql)
    : { rows: [] };

  const membersByProj = new Map();
  for (const m of memberRows) {
    if (!membersByProj.has(m.project_id)) membersByProj.set(m.project_id, []);
    membersByProj.get(m.project_id).push(m);
  }

  let list = projRows
    .map((p) => {
      const rawMembers = membersByProj.get(p.id) || [];
      // Danışman asla ekip üyesi listesinde yer almaz
      const filteredMembers = rawMembers.filter(
        (m) => !p.advisor_id || Number(m.user_id) !== Number(p.advisor_id)
      );

      const isOwnerOrManager =
        userId !== null &&
        (Number(p.creator_id) === Number(userId) || Number(p.manager_id) === Number(userId));
      const isAdvisor =
        userId !== null && p.advisor_id && Number(p.advisor_id) === Number(userId);
      const isMember =
        isOwnerOrManager ||
        isAdvisor ||
        (userId !== null && filteredMembers.some((m) => Number(m.user_id) === Number(userId)));

      // Gizlilik Kuralı 1: Üyesi/yöneticisi/danışmanı olunmayan ve açık ilanı (looking_for_roles) bulunmayan projeler ASLA gösterilmez.
      // Proje yöneticisi veya danışmanı "Frontend Aranıyor" vb. açık pozisyon ilan ettiyse dış kullanıcılar SADECE ilan özetini (kodsuz/görevsiz) görür.
      const hasOpenRoles = Array.isArray(p.looking_for_roles) && p.looking_for_roles.length > 0;
      if (!isMember && !hasOpenRoles) {
        return null;
      }

      // Gizlilik Kuralı 2: Üye olmayanlara SADECE genel keşif bilgileri döner (kodlar, repo, canlı link, üye detayı GİZLİ!)
      if (!isMember) {
        return {
          id: p.id,
          title: p.title,
          description: p.description,
          technologies: p.technologies,
          looking_for_roles: p.looking_for_roles,
          category: p.category,
          is_corporate: false,
          creator_name: p.creator_name,
          member_count: filteredMembers.length,
          members: [],
          invite_code: null,
          mentor_invite_code: null,
          repo_url: null,
          live_url: null,
          advisor_name: null,
          advisor_email: null,
          is_member: false,
          can_view_codes: false,
          created_at: p.created_at,
        };
      }

      // Gizlilik Kuralı 3: GRP-... ve MNT-... davet kodları YALNIZCA proje sahibi / yöneticisine döner!
      return {
        ...p,
        invite_code: isOwnerOrManager ? p.invite_code : null,
        mentor_invite_code: isOwnerOrManager ? p.mentor_invite_code : null,
        is_member: true,
        can_view_codes: isOwnerOrManager,
        member_count: filteredMembers.length,
        members: filteredMembers.map((m) => ({
          user_id: m.user_id,
          username: m.username,
          role_in_project: m.role_in_project,
          label: `${m.username} (${m.role_in_project || 'Geliştirici'})`,
        })),
      };
    })
    .filter(Boolean);

  if (filter === 'my' && userId) {
    list = list.filter((p) => p.is_member);
  } else if (filter === 'open') {
    list = list.filter(
      (p) => Array.isArray(p.looking_for_roles) && p.looking_for_roles.length > 0
    );
  }

  return list;
}

/**
 * GET /api/projects — Proje listeleme (?filter=all|my|open)
 */
router.get('/projects', authenticateToken, async (req, res, next) => {
  try {
    const schemaMeta = await getSchemaMeta();
    const filter = String(req.query.filter || 'all').toLowerCase();
    const projects = await fetchEnrichedProjects(
      { query },
      schemaMeta,
      filter,
      req.user.id
    );
    return res.json({ count: projects.length, projects });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/projects — Proje oluşturma (danışman seçimi opsiyonel; GRP-... ve MNT-... ayrı)
 */
router.post('/projects', authenticateToken, async (req, res, next) => {
  try {
    const {
      title,
      description,
      desc,
      technologies,
      tech,
      looking_for_roles,
      lookingFor,
      is_corporate,
      isCorporate,
      category,
      reference_code,
      referenceCode,
      university,
      advisor_id,
      advisor_name,
      advisor_email,
      repo_url,
      repoUrl,
      live_url,
      liveUrl,
    } = req.body;

    const cleanTitle = String(title || '').trim();
    const cleanDesc = String(description || desc || '').trim();
    if (cleanTitle.length < 3) {
      return res.status(400).json({ error: 'Proje basligi en az 3 karakter olmalidir.' });
    }
    if (cleanDesc.length < 3) {
      return res.status(400).json({ error: 'Proje aciklamasi en az 3 karakter olmalidir.' });
    }

    const schemaMeta = await getSchemaMeta();
    const corporate = is_corporate !== undefined ? Boolean(is_corporate) : Boolean(isCorporate);

    const created = await withTransaction(async (client) => {
      const userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      const xpCol = getXpColumn(schemaMeta);
      const userXp = Number(userRow[xpCol] ?? 0);

      // Community projects require eligibility unless corporate/advisor/registered_with_project
      if (
        !corporate &&
        userRow.role !== 'danisman' &&
        userRow.role !== 'admin' &&
        !userRow.registered_with_project
      ) {
        let eligible = userXp >= 300;
        if (!eligible && hasTable(schemaMeta, 'user_language_progress') && hasTable(schemaMeta, 'language_project_requirements')) {
          const elRes = await client.query(
            `SELECT 1
             FROM user_language_progress p
             JOIN language_project_requirements r ON r.language = p.language
             WHERE p.user_id = $1 AND p.current_level >= r.required_level
             LIMIT 1`,
            [req.user.id]
          );
          eligible = elRes.rows.length > 0;
        }
        if (!eligible) {
          const err = new Error(
            'Topluluk projesi olusturmak icin gerekli dil seviyesine veya 300 XP esigine ulasmalisiniz (Kurumsal projeler icin is_corporate: true gonderin).'
          );
          err.statusCode = 403;
          throw err;
        }
      }

      const techArr = Array.isArray(technologies || tech)
        ? (technologies || tech).map((t) => String(t).trim()).filter(Boolean)
        : String(technologies || tech || 'HTML5, JavaScript')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);

      const rolesArr = Array.isArray(looking_for_roles || lookingFor)
        ? (looking_for_roles || lookingFor).map((r) => String(r).trim()).filter(Boolean)
        : ['Frontend Geliştirici', 'Backend Geliştirici'];

      const grpCode = generateInviteCode('GRP');
      let mntCode = generateInviteCode('MNT');
      while (mntCode === grpCode) mntCode = generateInviteCode('MNT');

      let resolvedAdvisorId = advisor_id ? Number(advisor_id) : null;
      if (!resolvedAdvisorId && advisor_email && hasColumn(schemaMeta, 'projects', 'advisor_id')) {
        const advRes = await client.query(
          `SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND role = 'danisman' LIMIT 1`,
          [String(advisor_email).trim()]
        );
        resolvedAdvisorId = advRes.rows[0]?.id || null;
      }

      const advisorStatus = resolvedAdvisorId
        ? 'active'
        : advisor_name || advisor_email
          ? 'invited'
          : 'unassigned';

      const candidate = {
        creator_id: req.user.id,
        manager_id: req.user.id,
        advisor_id: resolvedAdvisorId,
        title: cleanTitle,
        description: cleanDesc,
        technologies: techArr,
        looking_for_roles: rolesArr,
        invite_code: grpCode,
        mentor_invite_code: mntCode,
        advisor_status: advisorStatus,
        category: category || (corporate ? 'Kurumsal / Yarışma' : 'Topluluk'),
        reference_code: reference_code || referenceCode || null,
        university: university || userRow.department || null,
        is_corporate: corporate,
        repo_url: sanitizeHttpUrl(repo_url !== undefined ? repo_url : repoUrl, 'repo_url'),
        live_url: sanitizeHttpUrl(live_url !== undefined ? live_url : liveUrl, 'live_url'),
      };

      const cols = [];
      const vals = [];
      const ph = [];
      for (const [k, v] of Object.entries(candidate)) {
        if (v !== undefined && hasColumn(schemaMeta, 'projects', k)) {
          cols.push(k);
          vals.push(v);
          ph.push(`$${vals.length}`);
        }
      }

      const insRes = await client.query(
        `INSERT INTO projects (${cols.join(', ')}) VALUES (${ph.join(', ')}) RETURNING *`,
        vals
      );
      const proj = insRes.rows[0];

      // Creator is Project Manager (unless creator is advisor-only? Spec: creator is manager)
      if (!resolvedAdvisorId || Number(resolvedAdvisorId) !== Number(req.user.id)) {
        if (hasColumn(schemaMeta, 'project_members', 'joined_via')) {
          await client.query(
            `INSERT INTO project_members (project_id, user_id, role_in_project, joined_via)
             VALUES ($1, $2, 'Proje Yöneticisi', 'creator')`,
            [proj.id, req.user.id]
          );
        } else {
          await client.query(
            `INSERT INTO project_members (project_id, user_id, role_in_project)
             VALUES ($1, $2, 'Proje Yöneticisi')`,
            [proj.id, req.user.id]
          );
        }
      }

      return proj;
    });

    return res.status(201).json({ success: true, project: created });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH / PUT /api/projects/:id — Proje repo_url (GitHub), live_url ve detay güncelleme
 */
async function handleUpdateProject(req, res, next) {
  try {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Gecersiz proje ID.' });
    }

    const schemaMeta = await getSchemaMeta();
    const existingRes = await query('SELECT * FROM projects WHERE id = $1', [projectId]);
    const proj = existingRes.rows[0];
    if (!proj) {
      return res.status(404).json({ error: 'Proje bulunamadi.' });
    }

    const isOwnerOrAdvisor =
      Number(proj.creator_id) === Number(req.user.id) ||
      Number(proj.manager_id) === Number(req.user.id) ||
      Number(proj.advisor_id) === Number(req.user.id) ||
      req.user.role === 'admin';

    let isMember = false;
    if (!isOwnerOrAdvisor && hasTable(schemaMeta, 'project_members')) {
      const mRes = await query(
        'SELECT 1 FROM project_members WHERE project_id = $1 AND user_id = $2 LIMIT 1',
        [projectId, req.user.id]
      );
      isMember = mRes.rows.length > 0;
    }

    if (!isOwnerOrAdvisor && !isMember) {
      return res.status(403).json({
        error: 'Bu projeyi guncellemek icin proje uyesi, yoneticisi veya danismani olmalisiniz.',
      });
    }

    const {
      title,
      description,
      desc,
      technologies,
      tech,
      looking_for_roles,
      lookingFor,
      category,
      reference_code,
      referenceCode,
      university,
      repo_url,
      repoUrl,
      live_url,
      liveUrl,
    } = req.body;

    const candidatePatch = {};
    if (title !== undefined) candidatePatch.title = String(title).trim();
    if (description !== undefined || desc !== undefined) {
      candidatePatch.description = String(description ?? desc).trim();
    }
    if (technologies !== undefined || tech !== undefined) {
      const rawTech = technologies !== undefined ? technologies : tech;
      candidatePatch.technologies = Array.isArray(rawTech)
        ? rawTech.map((t) => String(t).trim()).filter(Boolean)
        : String(rawTech || '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }
    if (looking_for_roles !== undefined || lookingFor !== undefined) {
      const rawRoles = looking_for_roles !== undefined ? looking_for_roles : lookingFor;
      candidatePatch.looking_for_roles = Array.isArray(rawRoles)
        ? rawRoles.map((r) => String(r).trim()).filter(Boolean)
        : [];
    }
    if (category !== undefined) candidatePatch.category = String(category).trim();
    if (reference_code !== undefined || referenceCode !== undefined) {
      candidatePatch.reference_code = reference_code ?? referenceCode ?? null;
    }
    if (university !== undefined) candidatePatch.university = university;
    if (repo_url !== undefined || repoUrl !== undefined) {
      candidatePatch.repo_url = sanitizeHttpUrl(repo_url !== undefined ? repo_url : repoUrl, 'repo_url');
    }
    if (live_url !== undefined || liveUrl !== undefined) {
      candidatePatch.live_url = sanitizeHttpUrl(live_url !== undefined ? live_url : liveUrl, 'live_url');
    }

    const setParts = [];
    const vals = [];
    const skippedColumns = [];
    for (const [col, val] of Object.entries(candidatePatch)) {
      if (val === undefined) continue;
      if (hasColumn(schemaMeta, 'projects', col)) {
        vals.push(val);
        setParts.push(`${col} = $${vals.length}`);
      } else {
        skippedColumns.push(col);
      }
    }

    if (setParts.length === 0) {
      return res.status(skippedColumns.length > 0 ? 503 : 400).json({
        error:
          skippedColumns.length > 0
            ? `Veritabaninda su kolon(lar) henuz ekli degil: ${skippedColumns.join(', ')}`
            : 'Guncellenecek gecerli alan gonderilmedi.',
        missingColumns: skippedColumns,
      });
    }

    vals.push(projectId);
    const upRes = await query(
      `UPDATE projects SET ${setParts.join(', ')} WHERE id = $${vals.length} RETURNING *`,
      vals
    );
    return res.json({
      success: true,
      project: upRes.rows[0],
      ...(skippedColumns.length > 0 ? { missingColumns: skippedColumns } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

router.patch('/projects/:id', authenticateToken, handleUpdateProject);
router.put('/projects/:id', authenticateToken, handleUpdateProject);

/**
 * DELETE /api/projects/:id — Projeyi ve ilişkili kayıtlarını sil (yalnızca creator_id, manager_id veya admin)
 */
router.delete('/projects/:id', authenticateToken, async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Gecersiz proje ID.' });
    }

    const schemaMeta = await getSchemaMeta();

    await withTransaction(async (client) => {
      const existingRes = await client.query(
        'SELECT * FROM projects WHERE id = $1 FOR UPDATE',
        [projectId]
      );
      const proj = existingRes.rows[0];
      if (!proj) {
        const err = new Error('Proje bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      const canDelete =
        Number(proj.creator_id) === Number(req.user.id) ||
        (proj.manager_id && Number(proj.manager_id) === Number(req.user.id)) ||
        req.user.role === 'admin';
      if (!canDelete) {
        const err = new Error(
          'Bu projeyi silme yetkiniz yok. Yalnizca proje kurucusu veya yoneticisi silebilir.'
        );
        err.statusCode = 403;
        throw err;
      }

      if (hasTable(schemaMeta, 'tasks')) {
        await client.query('DELETE FROM tasks WHERE project_id = $1', [projectId]);
      }
      if (hasTable(schemaMeta, 'project_members')) {
        await client.query('DELETE FROM project_members WHERE project_id = $1', [projectId]);
      }
      if (
        hasTable(schemaMeta, 'mentor_events') &&
        hasColumn(schemaMeta, 'mentor_events', 'project_id')
      ) {
        await client.query('DELETE FROM mentor_events WHERE project_id = $1', [projectId]);
      }

      await client.query('DELETE FROM projects WHERE id = $1', [projectId]);
    });

    return res.json({ success: true, deletedProjectId: projectId });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/projects/:id/members/:userId — Üyeyi projeden çıkar veya kendi isteğiyle ayrıl
 */
router.delete('/projects/:id/members/:userId', authenticateToken, async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    const targetUserId = Number(req.params.userId);
    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !Number.isInteger(targetUserId) ||
      targetUserId <= 0
    ) {
      return res.status(400).json({ error: 'Gecersiz proje ID veya kullanici ID.' });
    }

    const schemaMeta = await getSchemaMeta();

    await withTransaction(async (client) => {
      const existingRes = await client.query(
        'SELECT * FROM projects WHERE id = $1 FOR UPDATE',
        [projectId]
      );
      const proj = existingRes.rows[0];
      if (!proj) {
        const err = new Error('Proje bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      const isManager =
        Number(proj.creator_id) === Number(req.user.id) ||
        (proj.manager_id && Number(proj.manager_id) === Number(req.user.id)) ||
        req.user.role === 'admin';
      const isSelf = Number(targetUserId) === Number(req.user.id);

      if (!isManager && !isSelf) {
        const err = new Error('Bu ekip uyesini projeden cikarma yetkiniz yok.');
        err.statusCode = 403;
        throw err;
      }

      const isTargetManagerOrCreator =
        Number(proj.creator_id) === targetUserId ||
        (proj.manager_id && Number(proj.manager_id) === targetUserId);
      const hasOtherManager =
        (proj.creator_id && Number(proj.creator_id) !== targetUserId) ||
        (proj.manager_id && Number(proj.manager_id) !== targetUserId);

      if (isTargetManagerOrCreator && !hasOtherManager) {
        const err = new Error(
          'Projenin tek yoneticisi/kurucusu kendini projeden cikaramaz; once projeyi silmelisiniz.'
        );
        err.statusCode = 400;
        throw err;
      }

      if (!hasTable(schemaMeta, 'project_members')) {
        const err = new Error("Veritabaninda 'project_members' tablosu bulunamadi.");
        err.statusCode = 503;
        throw err;
      }

      const delRes = await client.query(
        'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2 RETURNING id',
        [projectId, targetUserId]
      );
      if (delRes.rows.length === 0) {
        const err = new Error('Belirtilen kullanici bu projenin ekip uyesi degil.');
        err.statusCode = 404;
        throw err;
      }

      if (hasTable(schemaMeta, 'tasks') && hasColumn(schemaMeta, 'tasks', 'assignee_id')) {
        const setCols = ['assignee_id = NULL'];
        if (hasColumn(schemaMeta, 'tasks', 'updated_at')) {
          setCols.push('updated_at = NOW()');
        }
        await client.query(
          `UPDATE tasks
           SET ${setCols.join(', ')}
           WHERE project_id = $1
             AND assignee_id = $2
             AND status NOT IN ('completed', 'done')`,
          [projectId, targetUserId]
        );
      }
    });

    return res.json({
      success: true,
      projectId,
      removedUserId: targetUserId,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/projects/join-by-code — GRP-... -> project_members | MNT-... -> advisor_id (ekip üyesi olmadan)
 */
router.post('/projects/join-by-code', authenticateToken, async (req, res, next) => {
  try {
    const rawCode = String(req.body.code || '').trim().toUpperCase();
    const roleInProject = String(
      req.body.role_in_project || req.body.memberRole || 'Geliştirici'
    ).trim();

    if (!rawCode) {
      return res.status(400).json({ error: 'Katilim kodu (GRP-... veya MNT-...) zorunludur.' });
    }

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      const hasInvite = hasColumn(schemaMeta, 'projects', 'invite_code');
      const hasMentorInvite = hasColumn(schemaMeta, 'projects', 'mentor_invite_code');

      let mentorProj = null;
      if (hasMentorInvite) {
        const mRes = await client.query(
          'SELECT * FROM projects WHERE UPPER(mentor_invite_code) = $1 LIMIT 1',
          [rawCode]
        );
        mentorProj = mRes.rows[0] || null;
      }

      if (mentorProj) {
        // MNT-... kodu: Danışman olarak bağla, project_members'a EKLEME!
        if (hasTable(schemaMeta, 'project_members')) {
          await client.query(
            'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2',
            [mentorProj.id, req.user.id]
          );
        }

        const updates = [];
        const params = [];
        if (hasColumn(schemaMeta, 'projects', 'advisor_id')) {
          params.push(req.user.id);
          updates.push(`advisor_id = $${params.length}`);
        }
        if (hasColumn(schemaMeta, 'projects', 'advisor_status')) {
          params.push('active');
          updates.push(`advisor_status = $${params.length}`);
        }
        if (hasColumn(schemaMeta, 'projects', 'is_corporate')) {
          params.push(true);
          updates.push(`is_corporate = $${params.length}`);
        }

        let updatedProj = mentorProj;
        if (updates.length > 0) {
          params.push(mentorProj.id);
          const upRes = await client.query(
            `UPDATE projects SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *`,
            params
          );
          updatedProj = upRes.rows[0] || mentorProj;
        }

        await client.query(
          `UPDATE users SET role = 'danisman', last_active = NOW() WHERE id = $1`,
          [req.user.id]
        );

        if (hasTable(schemaMeta, 'mentors')) {
          const mExists = await client.query(
            'SELECT id FROM mentors WHERE user_id = $1 LIMIT 1',
            [req.user.id]
          );
          if (mExists.rows.length === 0) {
            await client.query(
              `INSERT INTO mentors (user_id, field, experience_level, bio)
               VALUES ($1, $2, 'Proje Danışmanı', 'Danışman Kodu ile Projeye Bağlandı')`,
              [req.user.id, updatedProj.category || 'Proje Danışmanlığı']
            );
          }
        }

        const canSeeCodes =
          Number(updatedProj.creator_id) === Number(req.user.id) ||
          Number(updatedProj.manager_id) === Number(req.user.id);
        const safeMentorProj = {
          ...updatedProj,
          invite_code: canSeeCodes ? updatedProj.invite_code : null,
          mentor_invite_code: canSeeCodes ? updatedProj.mentor_invite_code : null,
          is_member: true,
          can_view_codes: canSeeCodes,
        };
        return { mode: 'mentor', project: safeMentorProj };
      }

      let groupProj = null;
      if (hasInvite) {
        const gRes = await client.query(
          'SELECT * FROM projects WHERE UPPER(invite_code) = $1 LIMIT 1',
          [rawCode]
        );
        groupProj = gRes.rows[0] || null;
      }

      if (groupProj) {
        if (groupProj.advisor_id && Number(groupProj.advisor_id) === Number(req.user.id)) {
          const err = new Error(
            'Bu projenin Danismani olarak kayitlisiniz; ekip uyesi (project_members) olarak eklenemezsiniz.'
          );
          err.statusCode = 400;
          throw err;
        }

        if (hasColumn(schemaMeta, 'project_members', 'joined_via')) {
          await client.query(
            `INSERT INTO project_members (project_id, user_id, role_in_project, joined_via)
             VALUES ($1, $2, $3, 'group_code')
             ON CONFLICT (project_id, user_id) DO UPDATE SET role_in_project = EXCLUDED.role_in_project`,
            [groupProj.id, req.user.id, roleInProject]
          );
        } else {
          await client.query(
            `INSERT INTO project_members (project_id, user_id, role_in_project)
             VALUES ($1, $2, $3)
             ON CONFLICT (project_id, user_id) DO UPDATE SET role_in_project = EXCLUDED.role_in_project`,
            [groupProj.id, req.user.id, roleInProject]
          );
        }

        const safeJoinedProj = { ...groupProj, invite_code: null, mentor_invite_code: null, is_member: true, can_view_codes: false };
        return { mode: 'team', role_in_project: roleInProject, project: safeJoinedProj };
      }

      const err = new Error('Gecersiz kod! Bu GRP-... veya MNT-... koduna ait proje bulunamadi.');
      err.statusCode = 404;
      throw err;
    });

    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/tasks & GET /api/projects/:projectId/tasks — YALNIZCA kullanıcının dahil olduğu projelerin görevlerini listele
 */
async function handleListTasks(req, res, next) {
  try {
    const schemaMeta = await getSchemaMeta();
    requireTasksTable(schemaMeta);

    const projectId = req.params.projectId || req.query.project_id || null;
    const status = req.query.status || null;
    const conditions = [];
    const params = [];

    // Gizlilik Kilidi: Kullanıcı yalnızca yöneticisi, danışmanı, üyesi veya atananı olduğu projelerin görevlerini görebilir!
    if (String(req.user.role || '').toLowerCase() !== 'admin') {
      params.push(req.user.id);
      const uParam = `$${params.length}`;
      const memberCheck = hasTable(schemaMeta, 'project_members')
        ? ` OR EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = ${uParam})`
        : '';
      conditions.push(
        `(p.creator_id = ${uParam} OR p.manager_id = ${uParam} OR p.advisor_id = ${uParam} OR t.assignee_id = ${uParam}${memberCheck})`
      );
    }

    if (projectId) {
      params.push(Number(projectId));
      conditions.push(`t.project_id = $${params.length}`);
    }
    if (status && status !== 'all') {
      params.push(String(status));
      conditions.push(`t.status = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT t.*, p.title AS project_title, p.manager_id, p.creator_id, p.advisor_id,
              au.username AS assignee
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       LEFT JOIN users au ON au.id = t.assignee_id
       ${where}
       ORDER BY t.created_at DESC, t.id DESC`,
      params
    );

    return res.json({ count: rows.length, tasks: rows });
  } catch (err) {
    return next(err);
  }
}

router.get('/tasks', authenticateToken, handleListTasks);
router.get('/projects/:projectId/tasks', authenticateToken, handleListTasks);

/**
 * POST /api/tasks & POST /api/projects/:id/tasks — Görev atama (in_progress) + task_assigned olayı
 */
async function handleCreateTask(req, res, next) {
  try {
    const {
      project_id,
      projectId,
      title,
      description,
      desc,
      assignee_id,
      assignee_name,
      assignee,
      tech,
      status,
    } = req.body;

    const initialStatus = status === 'todo' ? 'todo' : 'in_progress';

    const pid = Number(req.params.id ?? project_id ?? projectId);
    const cleanTitle = String(title || '').trim();
    if (!Number.isInteger(pid) || pid <= 0 || !cleanTitle) {
      return res.status(400).json({ error: 'project_id ve title zorunludur.' });
    }

    const schemaMeta = await getSchemaMeta();
    requireTasksTable(schemaMeta);

    const task = await withTransaction(async (client) => {
      const projRes = await client.query('SELECT * FROM projects WHERE id = $1', [pid]);
      const proj = projRes.rows[0];
      if (!proj) {
        const err = new Error('Proje bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      // Yetki Kilidi:
      // - Projede atanmış bir Danışman (advisor_id) varsa görev atamasını YALNIZCA o projenin Danışmanı (veya admin) yapabilir.
      // - Projede Danışman yoksa Proje Kurucusu / Yöneticisi (veya admin) görev atayabilir.
      const isAdmin = String(req.user.role || '').toLowerCase() === 'admin';
      const hasAssignedAdvisor = Boolean(proj.advisor_id);
      if (hasAssignedAdvisor) {
        const isThisProjectAdvisor = Number(proj.advisor_id) === Number(req.user.id);
        if (!isThisProjectAdvisor && !isAdmin) {
          const err = new Error(
            'Danışman bulunan projelerde görev atamasını yalnızca projenin Danışmanı yapabilir.'
          );
          err.statusCode = 403;
          throw err;
        }
      } else {
        const canAssignTask =
          Number(proj.creator_id) === Number(req.user.id) ||
          Number(proj.manager_id) === Number(req.user.id) ||
          isAdmin;
        if (!canAssignTask) {
          const err = new Error('Bu projede gorev atamak icin proje yoneticisi olmalisiniz.');
          err.statusCode = 403;
          throw err;
        }
      }

      const assigneeLabel = String(assignee_name || assignee || req.user.username).trim();
      let resolvedAssigneeId = assignee_id ? Number(assignee_id) : null;
      if (!resolvedAssigneeId) {
        resolvedAssigneeId = await resolveAssigneeUserId(client, { assignee_name: assigneeLabel });
      }

      const candidate = {
        project_id: pid,
        title: cleanTitle,
        description: String(description || desc || '').trim(),
        assignee_id: resolvedAssigneeId,
        assignee_name: assigneeLabel,
        tech: String(tech || 'JavaScript').trim(),
        status: initialStatus,
        created_by: req.user.id,
        due_date: (() => {
          const rawDue = req.body?.due_date || req.body?.dueDate || null;
          if (!rawDue) return null;
          const d = new Date(rawDue);
          return Number.isNaN(d.getTime()) ? null : d.toISOString();
        })(),
      };

      const cols = [];
      const vals = [];
      const ph = [];
      for (const [k, v] of Object.entries(candidate)) {
        if (hasColumn(schemaMeta, 'tasks', k)) {
          cols.push(k);
          vals.push(v);
          ph.push(`$${vals.length}`);
        }
      }

      const ins = await client.query(
        `INSERT INTO tasks (${cols.join(', ')}) VALUES (${ph.join(', ')}) RETURNING *`,
        vals
      );
      const createdTask = ins.rows[0];

      await recordMentorBehaviorEvent(client, schemaMeta, {
        mentorId: req.user.id,
        mentorName: req.user.username,
        mentorRole: req.user.role,
        eventType: 'task_assigned',
        projectId: pid,
        taskId: createdTask.id,
        assignee: assigneeLabel,
        studentId: resolvedAssigneeId,
        tech: candidate.tech,
        feedback: candidate.description,
        metadata: { project_title: proj.title, task_title: cleanTitle },
      });

      return { createdTask, projectTitle: proj.title, resolvedAssigneeId };
    });

    // Asenkron: Görev atanan kişiye bildirim maili gönder
    if (task.resolvedAssigneeId) {
      query('SELECT id, username, email FROM public.users WHERE id = $1 LIMIT 1', [task.resolvedAssigneeId])
        .then((uRes) => {
          const assignee = uRes.rows[0];
          if (assignee && assignee.email) {
            return sendTaskAssignedEmail({
              to: assignee.email,
              assigneeName: assignee.username,
              assignerName: req.user.username || 'Proje Yöneticisi / Danışman',
              projectTitle: task.projectTitle,
              taskTitle: task.createdTask.title,
              dueDate: req.body?.due_date || req.body?.dueDate || null,
              userId: assignee.id,
            });
          }
        })
        .catch(() => {});
    }

    return res.status(201).json({ success: true, task: task.createdTask });
  } catch (err) {
    return next(err);
  }
}

router.post('/tasks', authenticateToken, handleCreateTask);
router.post('/projects/:id/tasks', authenticateToken, handleCreateTask);

/**
 * PATCH /api/tasks/:taskId/submit & PUT /api/tasks/:id/submit — Geliştirici teslimi (status -> review)
 */
async function handleSubmitTask(req, res, next) {
  try {
    const taskId = Number(req.params.taskId ?? req.params.id);
    const {
      submission_note,
      submissionNote,
      code_snippet,
      codeSnippet,
      commit_url,
      commitUrl,
      preview_url,
      previewUrl,
    } = req.body;
    const schemaMeta = await getSchemaMeta();
    requireTasksTable(schemaMeta);

    // Yetki Kilidi: Yalnızca görevin atandığı üye, proje üyesi veya proje yöneticisi teslim edebilir (Danışman öğrenci adına teslim yapamaz!)
    const authRes = await query(
      `SELECT t.assignee_id, p.creator_id, p.manager_id, p.advisor_id, p.id AS pid
       FROM tasks t JOIN projects p ON p.id = t.project_id
       WHERE t.id = $1 LIMIT 1`,
      [taskId]
    );
    const tAuth = authRes.rows[0];
    if (!tAuth) {
      return res.status(404).json({ error: 'Gorev bulunamadi.' });
    }
    const isOnlyAdvisor =
      Number(tAuth.advisor_id) === Number(req.user.id) &&
      Number(tAuth.creator_id) !== Number(req.user.id) &&
      Number(tAuth.manager_id) !== Number(req.user.id);
    if (isOnlyAdvisor) {
      return res.status(403).json({ error: 'Danisman ogrenci adina gorev teslim edemez; yalnizca inceleme/onay yapabilir.' });
    }
    let canSubmit =
      Number(tAuth.assignee_id) === Number(req.user.id) ||
      Number(tAuth.creator_id) === Number(req.user.id) ||
      Number(tAuth.manager_id) === Number(req.user.id) ||
      String(req.user.role || '').toLowerCase() === 'admin';
    if (!canSubmit && hasTable(schemaMeta, 'project_members')) {
      const mChk = await query(
        'SELECT 1 FROM project_members WHERE project_id = $1 AND user_id = $2 LIMIT 1',
        [tAuth.pid, req.user.id]
      );
      canSubmit = mChk.rows.length > 0;
    }
    if (!canSubmit) {
      return res.status(403).json({ error: 'Bu gorevi teslim etme yetkiniz yok.' });
    }

    const setParts = [
      "status = 'review'",
      'submission_note = $1',
      'code_snippet = $2',
      'updated_at = NOW()',
    ];
    if (hasColumn(schemaMeta, 'tasks', 'submitted_at')) {
      setParts.push('submitted_at = NOW()');
    }
    const vals = [
      String(submission_note || submissionNote || '').trim(),
      String(code_snippet || codeSnippet || '').trim(),
    ];

    const cleanCommitUrl = sanitizeHttpUrl(
      commit_url !== undefined ? commit_url : commitUrl,
      'commit_url'
    );
    const cleanPreviewUrl = sanitizeHttpUrl(
      preview_url !== undefined ? preview_url : previewUrl,
      'preview_url'
    );

    if (cleanCommitUrl !== undefined && hasColumn(schemaMeta, 'tasks', 'commit_url')) {
      vals.push(cleanCommitUrl);
      setParts.push(`commit_url = $${vals.length}`);
    }
    if (cleanPreviewUrl !== undefined && hasColumn(schemaMeta, 'tasks', 'preview_url')) {
      vals.push(cleanPreviewUrl);
      setParts.push(`preview_url = $${vals.length}`);
    }

    vals.push(taskId);
    const { rows } = await query(
      `UPDATE tasks
       SET ${setParts.join(', ')}
       WHERE id = $${vals.length}
       RETURNING *`,
      vals
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Gorev bulunamadi.' });
    }
    const submittedTask = rows[0];
    // Asenkron: Görev incelemeye gönderildiğinde danışman, proje yöneticisi ve diğer ekip üyelerine mail
    sendTaskCompletedEmails({
      projectId: submittedTask.project_id,
      taskTitle: submittedTask.title,
      completedByUserId: req.user.id,
      completedByName: req.user.username || 'Ekip Üyesi',
      commitUrl: submittedTask.commit_url || cleanCommitUrl || null,
      previewUrl: submittedTask.preview_url || cleanPreviewUrl || null,
      statusLabel: 'tamamlayıp incelemeye gönderdi',
    }).catch(() => {});
    return res.json({ success: true, task: submittedTask });
  } catch (err) {
    return next(err);
  }
}

router.patch('/tasks/:taskId/submit', authenticateToken, handleSubmitTask);
router.put('/tasks/:id/submit', authenticateToken, handleSubmitTask);

async function executeTaskReviewAction(client, schemaMeta, { taskId, user, action, feedback }) {
  const tRes = await client.query(
    `SELECT t.*, p.title AS project_title, p.creator_id, p.manager_id, p.advisor_id
     FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE t.id = $1`,
    [taskId]
  );
  const task = tRes.rows[0];
  if (!task) {
    const err = new Error('Gorev bulunamadi.');
    err.statusCode = 404;
    throw err;
  }

  const isManager = Number(task.manager_id || task.creator_id) === Number(user.id);
  const isAdvisor =
    user.role === 'admin' ||
    (user.role === 'danisman' && Number(task.advisor_id) === Number(user.id));
  const studentId = await resolveAssigneeUserId(client, task);

  let resolvedAction = action;
  if (!resolvedAction) {
    if (task.status === 'review') {
      resolvedAction = isAdvisor && !isManager ? 'supervision_note' : 'manager_approve';
    } else if (task.status === 'manager_approved') {
      resolvedAction = 'advisor_approve';
    } else {
      const err = new Error(`Bu gorev su an inceleme asamasinda degil (Mevcut: ${task.status}).`);
      err.statusCode = 400;
      throw err;
    }
  }

  if (resolvedAction === 'revise') {
    if (!isManager && !isAdvisor) {
      const err = new Error('Revize istegini yalnizca Proje Yoneticisi veya Danisman gonderebilir.');
      err.statusCode = 403;
      throw err;
    }
    if (!feedback) {
      const err = new Error('Revize nedeni (feedback) zorunludur.');
      err.statusCode = 400;
      throw err;
    }
    const authorRole = user.role === 'danisman' ? 'Danışman' : 'Proje Yöneticisi';
    const upRes = await client.query(
      `UPDATE tasks
       SET status = 'in_progress',
           mentor_feedback = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [`🔄 Revize İsteği (${authorRole}): ${feedback}`, taskId]
    );
    await recordMentorBehaviorEvent(client, schemaMeta, {
      mentorId: user.id,
      mentorName: user.username,
      mentorRole: user.role,
      eventType: 'task_revision_requested',
      projectId: task.project_id,
      taskId,
      assignee: task.assignee_name || null,
      studentId,
      tech: task.tech || null,
      feedback,
      rating: 3,
      metadata: {
        author_role: authorRole,
        project_title: task.project_title,
        task_title: task.title,
      },
    });
    return { task: upRes.rows[0], action: 'revise' };
  }

  if (resolvedAction === 'supervision_note') {
    if (!isAdvisor) {
      const err = new Error('Gozetim notu yalnizca Danisman tarafindan eklenebilir.');
      err.statusCode = 403;
      throw err;
    }
    if (!feedback) {
      const err = new Error('Gozetim notu (feedback) bos olamaz.');
      err.statusCode = 400;
      throw err;
    }
    const upRes = await client.query(
      `UPDATE tasks SET mentor_feedback = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [feedback, taskId]
    );
    await recordMentorBehaviorEvent(client, schemaMeta, {
      mentorId: user.id,
      mentorName: user.username,
      mentorRole: 'danisman',
      eventType: 'advisor_supervision_note',
      projectId: task.project_id,
      taskId,
      assignee: task.assignee_name || null,
      studentId,
      tech: task.tech || null,
      feedback,
      metadata: {
        stage: 'advisor_preview',
        project_title: task.project_title,
        task_title: task.title,
        codeSnippet: task.code_snippet,
      },
    });
    return { task: upRes.rows[0], action: 'supervision_note' };
  }

  if (resolvedAction === 'manager_approve') {
    if (task.status !== 'review') {
      const err = new Error(
        `Yonetici onayi yalnizca 'review' asamasindaki gorevler icin verilebilir (Mevcut: ${task.status}).`
      );
      err.statusCode = 400;
      throw err;
    }
    if (!isManager && user.role !== 'admin') {
      const err = new Error('Bu gorevi yalnizca projenin Yoneticisi on onaydan gecirebilir.');
      err.statusCode = 403;
      throw err;
    }
    const note = feedback || 'Proje yöneticisi tarafından incelendi ve onaylandı.';
    const hasAssignedAdvisor = Boolean(task.advisor_id);
    const nextStatus = hasAssignedAdvisor ? 'manager_approved' : 'completed';
    const mgrAtSql = hasColumn(schemaMeta, 'tasks', 'manager_approved_at')
      ? ', manager_approved_at = NOW()'
      : '';
    const upRes = await client.query(
      `UPDATE tasks
       SET status = $1,
           manager_approved_by = $2,
           manager_feedback = $3${mgrAtSql},
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [nextStatus, user.id, note, taskId]
    );
    if (!hasAssignedAdvisor && studentId) {
      const assigneeUser = await getUserById(client, studentId);
      if (assigneeUser) {
        await awardUserProgressAndStreak(client, schemaMeta, assigneeUser, {
          xpDelta: 50,
          gemsDelta: 0,
          incrementStreak: false,
        });
      }
    }
    await recordMentorBehaviorEvent(client, schemaMeta, {
      mentorId: user.id,
      mentorName: user.username,
      mentorRole: user.role,
      eventType: 'manager_task_approved',
      projectId: task.project_id,
      taskId,
      assignee: task.assignee_name || null,
      studentId,
      tech: task.tech || null,
      feedback: note,
      metadata: {
        stage: hasAssignedAdvisor ? 'manager_review' : 'manager_direct_complete',
        xp_awarded: hasAssignedAdvisor ? 0 : 50,
        project_title: task.project_title,
        task_title: task.title,
      },
    });
    return {
      task: upRes.rows[0],
      action: 'manager_approve',
      ...(hasAssignedAdvisor ? {} : { xpAwarded: 50, assigneeUserId: studentId }),
    };
  }

  if (resolvedAction === 'advisor_approve') {
    if (!isAdvisor) {
      const err = new Error('Nihai tamamlama onayi yalnizca Danisman tarafindan verilebilir.');
      err.statusCode = 403;
      throw err;
    }
    if (task.status !== 'manager_approved') {
      const err = new Error(
        `Nihai danisman onayi icin gorevin once Proje Yoneticisi tarafindan onaylanmis (manager_approved) olmasi gerekir (Mevcut: ${task.status}).`
      );
      err.statusCode = 400;
      throw err;
    }
    const note = feedback || 'Danışman nihai kontrolü tamamlandı, görev başarıyla onaylandı.';
    const advAtSql = hasColumn(schemaMeta, 'tasks', 'advisor_approved_at')
      ? ', advisor_approved_at = NOW()'
      : '';
    const upRes = await client.query(
      `UPDATE tasks
       SET status = 'completed',
           advisor_approved_by = $1,
           mentor_feedback = $2${advAtSql},
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [user.id, note, taskId]
    );
    if (studentId) {
      const assigneeUser = await getUserById(client, studentId);
      if (assigneeUser) {
        await awardUserProgressAndStreak(client, schemaMeta, assigneeUser, {
          xpDelta: 50,
          gemsDelta: 0,
          incrementStreak: false,
        });
      }
    }
    await recordMentorBehaviorEvent(client, schemaMeta, {
      mentorId: user.id,
      mentorName: user.username,
      mentorRole: 'danisman',
      eventType: 'advisor_task_approved',
      projectId: task.project_id,
      taskId,
      assignee: task.assignee_name || null,
      studentId,
      tech: task.tech || null,
      feedback: note,
      metadata: {
        stage: 'advisor_final',
        xp_awarded: 50,
        project_title: task.project_title,
        task_title: task.title,
        codeSnippet: task.code_snippet,
      },
    });
    return {
      task: upRes.rows[0],
      action: 'advisor_approve',
      xpAwarded: 50,
      assigneeUserId: studentId,
    };
  }

  const err = new Error(`Gecersiz review aksiyonu: ${resolvedAction}`);
  err.statusCode = 400;
  throw err;
}

function makeReviewHandler(fixedAction = null) {
  return async (req, res, next) => {
    try {
      const taskId = Number(req.params.taskId ?? req.params.id);
      const feedback = String(req.body.feedback || '').trim();
      const action = fixedAction || (req.body.action ? String(req.body.action).trim() : null);
      const schemaMeta = await getSchemaMeta();
      requireTasksTable(schemaMeta);

      const outcome = await withTransaction((client) =>
        executeTaskReviewAction(client, schemaMeta, {
          taskId,
          user: req.user,
          action,
          feedback,
        })
      );
      return res.json({ success: true, ...outcome });
    } catch (err) {
      return next(err);
    }
  };
}

/**
 * PUT /api/tasks/:id/review — Birleşik 2 aşamalı görev inceleme / onay / gözetim / revize ucu
 */
router.put('/tasks/:id/review', authenticateToken, makeReviewHandler(null));
router.patch('/tasks/:taskId/approve-manager', authenticateToken, makeReviewHandler('manager_approve'));
router.patch(
  '/tasks/:taskId/supervision-note',
  authenticateToken,
  requireRole('danisman', 'admin'),
  makeReviewHandler('supervision_note')
);
router.patch(
  '/tasks/:taskId/approve-advisor',
  authenticateToken,
  requireRole('danisman', 'admin'),
  makeReviewHandler('advisor_approve')
);
router.patch('/tasks/:taskId/revise', authenticateToken, makeReviewHandler('revise'));

/**
 * PATCH /api/tasks/:id — Genel görev güncelleme (todo/in_progress/review/manager_approved/completed)
 */
router.patch('/tasks/:id', authenticateToken, async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({ error: 'Gecersiz gorev ID.' });
    }

    const schemaMeta = await getSchemaMeta();
    requireTasksTable(schemaMeta);

    // Yetki Kilidi: Görevin atandığı üye, proje üyesi, proje yöneticisi veya projenin danışmanı işlem yapabilir (Danışman öğrenci teslimi yapamaz, sadece inceleme/onay/revize yapabilir)
    const authRes = await query(
      `SELECT t.assignee_id, p.creator_id, p.manager_id, p.advisor_id, p.id AS pid
       FROM tasks t JOIN projects p ON p.id = t.project_id
       WHERE t.id = $1 LIMIT 1`,
      [taskId]
    );
    const tAuth = authRes.rows[0];
    if (!tAuth) {
      return res.status(404).json({ error: 'Gorev bulunamadi.' });
    }
    let canSubmit =
      Number(tAuth.assignee_id) === Number(req.user.id) ||
      Number(tAuth.creator_id) === Number(req.user.id) ||
      Number(tAuth.manager_id) === Number(req.user.id) ||
      Number(tAuth.advisor_id) === Number(req.user.id) ||
      String(req.user.role || '').toLowerCase() === 'admin';
    if (!canSubmit && hasTable(schemaMeta, 'project_members')) {
      const mChk = await query(
        'SELECT 1 FROM project_members WHERE project_id = $1 AND user_id = $2 LIMIT 1',
        [tAuth.pid, req.user.id]
      );
      canSubmit = mChk.rows.length > 0;
    }
    if (!canSubmit) {
      return res.status(403).json({ error: 'Bu gorev uzerinde islem yapma yetkiniz yok.' });
    }

    const {
      status,
      action,
      feedback,
      submission_note,
      submissionNote,
      code_snippet,
      codeSnippet,
      commit_url,
      commitUrl,
      preview_url,
      previewUrl,
      title,
      description,
      desc,
    } = req.body;

    // Route 2-stage workflow transitions through unified review handler
    if (
      action ||
      ['manager_approved', 'completed'].includes(status)
    ) {
      const resolvedAction =
        action ||
        (status === 'manager_approved' ? 'manager_approve' : 'advisor_approve');
      const outcome = await withTransaction((client) =>
        executeTaskReviewAction(client, schemaMeta, {
          taskId,
          user: req.user,
          action: resolvedAction,
          feedback: String(feedback || '').trim(),
        })
      );
      if (outcome && outcome.task && ['completed', 'manager_approved'].includes(outcome.task.status)) {
        sendTaskCompletedEmails({
          projectId: outcome.task.project_id,
          taskTitle: outcome.task.title,
          completedByUserId: req.user.id,
          completedByName: req.user.username || 'Ekip Üyesi',
          commitUrl: outcome.task.commit_url || null,
          previewUrl: outcome.task.preview_url || null,
          statusLabel: outcome.task.status === 'completed' ? 'tamamladı (onaylandı)' : 'yönetici onayıyla ilerletti',
        }).catch(() => {});
      }
      return res.json({ success: true, ...outcome });
    }

    if (status === 'in_progress' && feedback) {
      const outcome = await withTransaction((client) =>
        executeTaskReviewAction(client, schemaMeta, {
          taskId,
          user: req.user,
          action: 'revise',
          feedback: String(feedback).trim(),
        })
      );
      return res.json({ success: true, ...outcome });
    }

    const patch = {};
    if (status !== undefined) {
      if (!['todo', 'in_progress', 'review'].includes(status)) {
        return res.status(400).json({
          error:
            "Gecersiz durum. 'todo', 'in_progress', 'review', 'manager_approved' veya 'completed' kullanin.",
        });
      }
      patch.status = status;
    }
    if (title !== undefined) patch.title = String(title).trim();
    if (description !== undefined || desc !== undefined) {
      patch.description = String(description ?? desc).trim();
    }
    if (submission_note !== undefined || submissionNote !== undefined) {
      patch.submission_note = String(submission_note ?? submissionNote).trim();
    }
    if (code_snippet !== undefined || codeSnippet !== undefined) {
      patch.code_snippet = String(code_snippet ?? codeSnippet).trim();
    }
    if (commit_url !== undefined || commitUrl !== undefined) {
      patch.commit_url = sanitizeHttpUrl(
        commit_url !== undefined ? commit_url : commitUrl,
        'commit_url'
      );
    }
    if (preview_url !== undefined || previewUrl !== undefined) {
      patch.preview_url = sanitizeHttpUrl(
        preview_url !== undefined ? preview_url : previewUrl,
        'preview_url'
      );
    }

    const setParts = ['updated_at = NOW()'];
    if (patch.status === 'review' && hasColumn(schemaMeta, 'tasks', 'submitted_at')) {
      setParts.push('submitted_at = NOW()');
    }
    const vals = [];
    for (const [col, val] of Object.entries(patch)) {
      if (val !== undefined && hasColumn(schemaMeta, 'tasks', col)) {
        vals.push(val);
        setParts.push(`${col} = $${vals.length}`);
      }
    }

    if (vals.length === 0) {
      return res.status(400).json({ error: 'Guncellenecek gecerli gorev alani gonderilmedi.' });
    }

    vals.push(taskId);
    const { rows } = await query(
      `UPDATE tasks SET ${setParts.join(', ')} WHERE id = $${vals.length} RETURNING *`,
      vals
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Gorev bulunamadi.' });
    }
    const submittedTask = rows[0];
    // Asenkron: Görev incelemeye gönderildiğinde danışman, proje yöneticisi ve diğer ekip üyelerine mail
    if (patch.status === 'review') {
      sendTaskCompletedEmails({
        projectId: submittedTask.project_id,
        taskTitle: submittedTask.title,
        completedByUserId: req.user.id,
        completedByName: req.user.username || 'Ekip Üyesi',
        commitUrl: submittedTask.commit_url || null,
        previewUrl: submittedTask.preview_url || null,
        statusLabel: 'tamamlayıp incelemeye gönderdi',
      }).catch(() => {});
    }
    return res.json({ success: true, task: submittedTask });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
