const express = require('express');
const { query, getSchemaMeta, hasTable, hasColumn } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { computeLevelTitle, computeLeague } = require('../utils/gamification');
const { getUserById, getXpColumn } = require('../utils/userQueries');
const lessonRoutes = require('./lessons');

const router = express.Router();

/**
 * Checks whether an advisor oversees a project containing the target student.
 */
async function advisorOverseesStudent(executor, schemaMeta, advisorId, studentId) {
  if (hasTable(schemaMeta, 'projects') && hasColumn(schemaMeta, 'projects', 'advisor_id')) {
    const pRes = await executor.query(
      `SELECT p.id
       FROM projects p
       LEFT JOIN project_members pm ON pm.project_id = p.id
       WHERE p.advisor_id = $1
         AND (p.creator_id = $2 OR p.manager_id = $2 OR pm.user_id = $2)
       LIMIT 1`,
      [advisorId, studentId]
    );
    if (pRes.rows.length > 0) return true;
  }

  if (hasTable(schemaMeta, 'mentor_students')) {
    const msRes = await executor.query(
      'SELECT id FROM mentor_students WHERE mentor_id = $1 AND student_id = $2 LIMIT 1',
      [advisorId, studentId]
    );
    if (msRes.rows.length > 0) return true;
  }

  return false;
}

/**
 * GET /api/advisor/students/:studentId/preview
 * Gizlilik Filtreli Danışman Öğrenci Ön İzlemesi:
 * - DÖNER: Ders ilerlemesi, XP/Seviye/Seri, zayıf konu % dağılımı, proje görevleri & kod/commit linkleri
 * - ASLA DÖNMEZ: Özel mesajlar (messages), AI sohbet geçmişi (ai_chats), şifre/token bilgileri
 */
router.get(
  '/advisor/students/:studentId/preview',
  authenticateToken,
  requireRole('danisman', 'admin'),
  async (req, res, next) => {
    try {
      const studentId = Number(req.params.studentId);
      if (!Number.isInteger(studentId) || studentId <= 0) {
        return res.status(400).json({ error: 'Gecersiz studentId.' });
      }

      const schemaMeta = await getSchemaMeta();

      if (req.user.role !== 'admin') {
        const allowed = await advisorOverseesStudent(
          { query },
          schemaMeta,
          req.user.id,
          studentId
        );
        if (!allowed) {
          return res.status(403).json({
            error:
              'Bu ogrenci sizin danismani oldugunuz bir projede yer almiyor; on izleme yetkiniz yok.',
          });
        }
      }

      const studentRow = await getUserById({ query }, studentId);
      if (!studentRow) {
        return res.status(404).json({ error: 'Ogrenci bulunamadi.' });
      }

      const xpCol = getXpColumn(schemaMeta);
      const xp = Number(studentRow[xpCol] ?? 0);

      // Strictly allow-listed safe student fields (no pwd_hash, no tokens, no private chats)
      const safeStudent = {
        id: studentRow.id,
        username: studentRow.username,
        role: studentRow.role,
        level: studentRow.level || computeLevelTitle(xp, studentRow.role),
        league: computeLeague(xp),
        xp,
        streak_days: Number(studentRow.streak_days ?? 0),
        education_level: studentRow.education_level || 'Üniversite',
        department: studentRow.department || '',
        domain_area: studentRow.domain_area || 'frontend',
        avatar_url: studentRow.avatar_url || 'avatar_default.png',
        last_active: studentRow.last_active || null,
      };

      const progress = await lessonRoutes.buildUserProgressSnapshot(
        { query },
        schemaMeta,
        studentId,
        studentRow.role
      );

      const weaknesses = await lessonRoutes.getStudentWeaknessSummary(
        { query },
        schemaMeta,
        studentId,
        null
      );

      let projectTasks = [];
      if (hasTable(schemaMeta, 'tasks')) {
        const hasAdvisorId = hasColumn(schemaMeta, 'projects', 'advisor_id');
        const hasCommitUrl = hasColumn(schemaMeta, 'tasks', 'commit_url');
        const hasPreviewUrl = hasColumn(schemaMeta, 'tasks', 'preview_url');

        const taskSql = `
          SELECT t.id, t.project_id, p.title AS project_title, t.title, t.description,
                 t.tech, t.status, t.submission_note, t.code_snippet,
                 ${hasCommitUrl ? 't.commit_url,' : 'NULL AS commit_url,'}
                 ${hasPreviewUrl ? 't.preview_url,' : 'NULL AS preview_url,'}
                 t.manager_approved_by, t.advisor_approved_by, t.mentor_feedback,
                 t.created_at, t.updated_at
          FROM tasks t
          JOIN projects p ON p.id = t.project_id
          WHERE (t.assignee_id = $1 OR LOWER(REGEXP_REPLACE(COALESCE(t.assignee_name, ''), '\\s*\\(.*\\)$', '')) = LOWER($2))
            ${req.user.role !== 'admin' && hasAdvisorId ? 'AND p.advisor_id = $3' : ''}
          ORDER BY t.updated_at DESC, t.id DESC
        `;
        const params =
          req.user.role !== 'admin' && hasAdvisorId
            ? [studentId, studentRow.username, req.user.id]
            : [studentId, studentRow.username];

        const tRes = await query(taskSql, params);
        projectTasks = tRes.rows;
      }

      return res.json({
        ok: true,
        privacyNotice:
          'Gizlilik filtresi aktif: Ozel mesajlar (messages) ve AI sohbet gecmisi (ai_chats) haric tutulmustur.',
        student: safeStudent,
        progress,
        weaknesses: {
          total_mistakes: weaknesses.total_mistakes,
          topic_mastery: weaknesses.topic_mastery,
          weak_topics: weaknesses.weak_topics,
        },
        project_tasks: projectTasks,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
