const {
  hasColumn,
  hasTable,
  pickColumn,
} = require('../config/db');
const {
  MAX_HEARTS,
  calculateRegeneratedHearts,
  computeLevelTitle,
  diffDays,
  getTodayDateStr,
} = require('./gamification');

/**
 * Resolves the XP column name on public.users (total_points in backup vs points in schema.sql).
 */
function getXpColumn(schemaMeta) {
  return pickColumn(schemaMeta, 'users', ['total_points', 'points'], 'total_points');
}

/**
 * Fetches a user row by ID using any executor (pool.query or transaction client).
 */
async function getUserById(executor, userId) {
  const { rows } = await executor.query('SELECT * FROM users WHERE id = $1', [userId]);
  return rows[0] || null;
}

/**
 * Fetches a user row by case-insensitive email.
 */
async function getUserByEmail(executor, email) {
  const { rows } = await executor.query(
    'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
    [String(email || '').trim()]
  );
  return rows[0] || null;
}

/**
 * Generates a globally unique 4-digit hashtag code (e.g. "6606") for public.users.user_tag.
 */
async function generateUniqueUserTag(executor) {
  for (let i = 0; i < 30; i += 1) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const chk = await executor.query('SELECT 1 FROM users WHERE user_tag = $1 LIMIT 1', [code]);
    if (chk.rows.length === 0) return code;
  }
  for (let i = 0; i < 20; i += 1) {
    const code = String(Math.floor(10000 + Math.random() * 90000));
    const chk = await executor.query('SELECT 1 FROM users WHERE user_tag = $1 LIMIT 1', [code]);
    if (chk.rows.length === 0) return code;
  }
  return String(Date.now()).slice(-6);
}

/**
 * Builds a dynamic INSERT into users respecting only columns that actually exist in Supabase.
 */
async function insertUser(executor, schemaMeta, fields) {
  const xpCol = getXpColumn(schemaMeta);
  const hasUserTag = hasColumn(schemaMeta, 'users', 'user_tag');
  const resolvedTag = hasUserTag
    ? (fields.user_tag ? String(fields.user_tag).replace(/^#/, '').trim() : await generateUniqueUserTag(executor))
    : undefined;
  const candidateMap = {
    username: fields.username,
    ...(hasUserTag ? { user_tag: resolvedTag } : {}),
    email: String(fields.email).toLowerCase().trim(),
    pwd_hash: fields.pwd_hash,
    role: fields.role || 'ogrenci',
    level: fields.level || 'Çırak',
    [xpCol]: fields.xp !== undefined ? fields.xp : 100,
    gems: fields.gems !== undefined ? fields.gems : 50,
    streak_days: fields.streak_days !== undefined ? fields.streak_days : 1,
    education_level: fields.education_level || 'Üniversite',
    mentor_level: fields.mentor_level || null,
    department: fields.department || '',
    known_languages: fields.known_languages || '',
    domain_area: fields.domain_area || 'frontend',
    projects: fields.projects || '',
    bio: fields.bio || '',
    avatar_url: fields.avatar_url || 'avatar_default.png',
    selected_language: fields.selected_language || 'html',
    registered_with_project: Boolean(fields.registered_with_project),
    auth_provider: fields.auth_provider || 'local',
    must_change_password: Boolean(fields.must_change_password),
    hearts: fields.hearts !== undefined ? fields.hearts : MAX_HEARTS,
    heart_mistake_count: 0,
    streak_last_date: fields.streak_last_date || getTodayDateStr(),
  };

  const columns = [];
  const values = [];
  const placeholders = [];

  for (const [col, val] of Object.entries(candidateMap)) {
    if (hasColumn(schemaMeta, 'users', col)) {
      columns.push(col);
      values.push(val);
      placeholders.push(`$${values.length}`);
    }
  }

  const sql = `
    INSERT INTO users (${columns.join(', ')})
    VALUES (${placeholders.join(', ')})
    RETURNING *
  `;
  const { rows } = await executor.query(sql, values);
  return rows[0];
}

/**
 * Updates only existing columns on public.users for a given userId.
 */
async function updateUserFields(executor, schemaMeta, userId, patch) {
  const setParts = [];
  const values = [];

  for (const [col, val] of Object.entries(patch)) {
    if (val === undefined || !hasColumn(schemaMeta, 'users', col)) continue;
    values.push(val);
    setParts.push(`${col} = $${values.length}`);
  }

  if (hasColumn(schemaMeta, 'users', 'last_active')) {
    setParts.push('last_active = NOW()');
  }

  if (setParts.length === 0) {
    return getUserById(executor, userId);
  }

  values.push(userId);
  const { rows } = await executor.query(
    `UPDATE users SET ${setParts.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values
  );
  return rows[0] || null;
}

/**
 * Synchronizes server-side heart regeneration (30 min/+1) and daily streak decay/freeze.
 */
async function syncUserEconomyState(executor, schemaMeta, userRow) {
  if (!userRow) return null;

  const updates = {};
  if (hasColumn(schemaMeta, 'users', 'hearts')) {
    const regen = calculateRegeneratedHearts(userRow.hearts, userRow.next_heart_at);
    if (regen.changed) {
      updates.hearts = regen.hearts;
      if (hasColumn(schemaMeta, 'users', 'next_heart_at')) {
        updates.next_heart_at = regen.nextHeartAt;
      }
    }
  }

  if (hasColumn(schemaMeta, 'users', 'streak_last_date')) {
    const todayStr = getTodayDateStr();
    const lastDate = userRow.streak_last_date
      ? new Date(userRow.streak_last_date).toISOString().slice(0, 10)
      : null;
    const currentStreak = Number(userRow.streak_days ?? 0);

    if (lastDate && currentStreak > 0) {
      const gap = diffDays(lastDate, todayStr);
      const freezeCount = Number(userRow.streak_freeze_count ?? 0);

      if (gap === 2 && freezeCount > 0 && hasColumn(schemaMeta, 'users', 'streak_freeze_count')) {
        const yesterday = new Date(Date.now() - 86400000);
        updates.streak_freeze_count = freezeCount - 1;
        updates.streak_last_date = getTodayDateStr(yesterday);
      } else if (gap !== null && gap > 1) {
        if (hasColumn(schemaMeta, 'users', 'lost_streak_backup')) {
          updates.lost_streak_backup = currentStreak;
        }
        updates.streak_days = 0;
      }
    }
  }

  if (Object.keys(updates).length > 0) {
    return updateUserFields(executor, schemaMeta, userRow.id, updates);
  }
  return userRow;
}

/**
 * Applies daily streak increment (when completing a lesson or duel) and awards XP/gems.
 */
async function awardUserProgressAndStreak(
  executor,
  schemaMeta,
  userRow,
  { xpDelta = 0, gemsDelta = 0, incrementStreak = false }
) {
  const xpCol = getXpColumn(schemaMeta);
  const currentXp = Number(userRow[xpCol] ?? 0);
  const currentGems = Number(userRow.gems ?? 0);
  const newXp = Math.max(0, currentXp + xpDelta);
  const newGems = Math.max(0, currentGems + gemsDelta);

  const updates = {
    [xpCol]: newXp,
    level: computeLevelTitle(newXp, userRow.role),
  };

  if (hasColumn(schemaMeta, 'users', 'gems')) {
    updates.gems = newGems;
  }

  if (incrementStreak) {
    const todayStr = getTodayDateStr();
    const lastDate = userRow.streak_last_date
      ? new Date(userRow.streak_last_date).toISOString().slice(0, 10)
      : null;
    if (lastDate !== todayStr) {
      const nextStreak = Number(userRow.streak_days ?? 0) + 1;
      updates.streak_days = nextStreak;
      if (hasColumn(schemaMeta, 'users', 'streak_last_date')) {
        updates.streak_last_date = todayStr;
      }
      if (
        hasColumn(schemaMeta, 'users', 'lost_streak_backup') &&
        Number(userRow.lost_streak_backup ?? 0) > 0 &&
        nextStreak >= Number(userRow.lost_streak_backup)
      ) {
        updates.lost_streak_backup = 0;
      }
    }
  }

  return updateUserFields(executor, schemaMeta, userRow.id, updates);
}

/**
 * Records a shop/economy transaction if shop_transactions table exists.
 */
async function logShopTransaction(
  executor,
  schemaMeta,
  { userId, itemType, itemId, gemsDelta, priceTry = null, metadata = {} }
) {
  if (!hasTable(schemaMeta, 'shop_transactions')) return;
  await executor.query(
    `INSERT INTO shop_transactions (user_id, item_type, item_id, gems_delta, price_try, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [userId, itemType, itemId, gemsDelta, priceTry, JSON.stringify(metadata)]
  );
}

module.exports = {
  getXpColumn,
  getUserById,
  getUserByEmail,
  insertUser,
  updateUserFields,
  syncUserEconomyState,
  awardUserProgressAndStreak,
  logShopTransaction,
};
