const { hasTable, hasColumn } = require('../config/db');

const RENDER_AI_URL = (
  process.env.RENDER_AI_URL || 'https://cod2026-socratic-ai.onrender.com'
).replace(/\/+$/, '');

/**
 * Asynchronously notifies Render AI (/api/ai/mentor-learn) without blocking DB response.
 */
function forwardMentorEventToRenderAi(eventPayload) {
  if (!RENDER_AI_URL || typeof fetch !== 'function') return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  fetch(`${RENDER_AI_URL}/api/ai/mentor-learn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: String(eventPayload.mentor_id || eventPayload.mentor_name || 'mentor'),
      event: eventPayload,
    }),
    signal: controller.signal,
  })
    .catch((err) => {
      console.warn('⚠️ Render AI mentor-learn bildirim uyarisi:', err.message);
    })
    .finally(() => {
      clearTimeout(timer);
    });
}

/**
 * Records a mentor/manager behavioral event into mentor_events (if present),
 * mirrors into mentor_feedback when applicable, and forwards async to Render AI.
 */
async function recordMentorBehaviorEvent(
  executor,
  schemaMeta,
  {
    mentorId = null,
    mentorName = 'Danışman',
    mentorRole = 'danisman',
    eventType,
    projectId = null,
    taskId = null,
    assignee = null,
    studentId = null,
    tech = null,
    feedback = '',
    metadata = {},
    rating = 5,
    forwardToAi = true,
  }
) {
  const results = { mentorEventId: null, mentorFeedbackId: null };

  if (hasTable(schemaMeta, 'mentor_events')) {
    const evRes = await executor.query(
      `INSERT INTO mentor_events
         (mentor_id, mentor_name, mentor_role, event_type, project_id, task_id, assignee, tech, feedback, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
       RETURNING id, created_at`,
      [
        mentorId,
        String(mentorName || 'Danışman').slice(0, 120),
        String(mentorRole || 'danisman').slice(0, 30),
        eventType,
        projectId,
        taskId,
        assignee ? String(assignee).slice(0, 120) : null,
        tech ? String(tech).slice(0, 80) : null,
        feedback || '',
        JSON.stringify(metadata || {}),
      ]
    );
    results.mentorEventId = evRes.rows[0]?.id || null;
  }

  // Mirror into mentor_feedback so existing schema.sql table always captures advisor/manager notes
  if (
    hasTable(schemaMeta, 'mentor_feedback') &&
    mentorId &&
    studentId &&
    feedback &&
    String(feedback).trim().length > 0
  ) {
    const cols = ['mentor_id', 'student_id', 'feedback_text', 'rating'];
    const vals = [mentorId, studentId, String(feedback).trim(), rating];
    if (hasColumn(schemaMeta, 'mentor_feedback', 'code_snippet') && metadata?.codeSnippet) {
      cols.push('code_snippet');
      vals.push(String(metadata.codeSnippet));
    }
    const ph = vals.map((_, idx) => `$${idx + 1}`).join(', ');
    const fbRes = await executor.query(
      `INSERT INTO mentor_feedback (${cols.join(', ')}) VALUES (${ph}) RETURNING id`,
      vals
    );
    results.mentorFeedbackId = fbRes.rows[0]?.id || null;
  }

  if (forwardToAi) {
    forwardMentorEventToRenderAi({
      id: results.mentorEventId,
      type: eventType,
      mentor_id: mentorId,
      mentor_name: mentorName,
      mentor_role: mentorRole,
      project_id: projectId,
      task_id: taskId,
      assignee,
      tech,
      feedback,
      metadata,
      timestamp: new Date().toISOString(),
    });
  }

  return results;
}

module.exports = {
  RENDER_AI_URL,
  forwardMentorEventToRenderAi,
  recordMentorBehaviorEvent,
};
