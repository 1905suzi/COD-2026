const SUPPORTED_LANGUAGES = [
  'html',
  'css',
  'javascript',
  'python',
  'csharp',
  'sql',
  'cpp',
];

const LANGUAGE_TOTAL_LEVELS = {
  html: 30,
  css: 40,
  javascript: 50,
  python: 40,
  csharp: 50,
  sql: 50,
  cpp: 50,
};

const MAX_HEARTS = 5;
const HEART_REGEN_MS = 30 * 60 * 1000;
const MISTAKES_PER_HEART = 3;
const PROJECT_BASE_LEVEL = 25;

const SHOP_FRAMES = {
  siber_mimar: {
    id: 'siber_mimar',
    name: 'Siber Mimar',
    price: 75,
    icon: '💠',
    color: '#38bdf8',
  },
  altin_usta: {
    id: 'altin_usta',
    name: 'Altın Kod Ustası',
    price: 110,
    icon: '👑',
    color: '#fbbf24',
  },
  galaksi_lideri: {
    id: 'galaksi_lideri',
    name: 'Galaksi Lideri',
    price: 150,
    icon: '🌌',
    color: '#e879f9',
  },
};

const SHOP_ASSISTANT_THEMES = {
  cyber_blue: {
    id: 'cyber_blue',
    name: 'Siber Mavi',
    price: 0,
    accent: '#00f2fe',
  },
  emerald: {
    id: 'emerald',
    name: 'Zümrüt Yeşil',
    price: 100,
    accent: '#10b981',
  },
  neon_purple: {
    id: 'neon_purple',
    name: 'Mor Neon',
    price: 100,
    accent: '#c084fc',
  },
  gold: {
    id: 'gold',
    name: 'Altın Parıltı',
    price: 100,
    accent: '#fbbf24',
  },
};

const STREAK_FREEZE_PRICE = 70;
const MAX_STREAK_FREEZES = 2;
const STREAK_RESTORE_PRICE = 80;
const XP_BOOST_PRICE = 60;
const XP_BOOST_DURATION_MINUTES = 15;

/**
 * Normalizes language aliases (e.g., js -> javascript, c# -> csharp).
 */
function normalizeLanguageKey(lang) {
  const raw = String(lang || 'html').trim().toLowerCase();
  if (raw === 'js') return 'javascript';
  if (raw === 'c#' || raw === 'cs') return 'csharp';
  if (raw === 'c++') return 'cpp';
  return SUPPORTED_LANGUAGES.includes(raw) ? raw : 'html';
}

/**
 * Computes user rank title from XP and role.
 */
function computeLevelTitle(xp, role = 'ogrenci') {
  if (role === 'danisman' || role === 'admin') return 'Uzman';
  if (xp >= 3500) return 'Uzman';
  if (xp >= 1500) return 'Usta';
  if (xp >= 500) return 'Kalfa';
  return 'Çırak';
}

/**
 * Computes league metadata from XP matching frontend & leagues table thresholds.
 */
function computeLeague(xp) {
  if (xp >= 3500) return { name: 'Uzman Ligi', icon: '💎', key: 'uzman' };
  if (xp >= 1500) return { name: 'Usta Ligi', icon: '🥇', key: 'usta' };
  if (xp >= 500) return { name: 'Kalfa Ligi', icon: '🥈', key: 'kalfa' };
  return { name: 'Çırak Ligi', icon: '🥉', key: 'cirak' };
}

/**
 * Calculates server-side heart regeneration (every 30 min +1 heart, max 5).
 */
function calculateRegeneratedHearts(hearts, nextHeartAt, nowMs = Date.now()) {
  let currentHearts = Math.max(0, Math.min(MAX_HEARTS, Number(hearts ?? MAX_HEARTS)));
  let nextAtMs = nextHeartAt ? new Date(nextHeartAt).getTime() : null;
  let changed = false;

  if (currentHearts >= MAX_HEARTS) {
    if (currentHearts !== MAX_HEARTS || nextAtMs !== null) {
      currentHearts = MAX_HEARTS;
      nextAtMs = null;
      changed = true;
    }
  } else {
    if (!nextAtMs || Number.isNaN(nextAtMs)) {
      nextAtMs = nowMs + HEART_REGEN_MS;
      changed = true;
    }
    while (currentHearts < MAX_HEARTS && nextAtMs && nowMs >= nextAtMs) {
      currentHearts += 1;
      changed = true;
      nextAtMs = currentHearts < MAX_HEARTS ? nextAtMs + HEART_REGEN_MS : null;
    }
  }

  return {
    hearts: currentHearts,
    nextHeartAt: nextAtMs ? new Date(nextAtMs).toISOString() : null,
    changed,
  };
}

/**
 * Calculates streak goal reward in gems (direct vs sequential).
 */
function getStreakGoalReward(days, claimedGoals = []) {
  const claimed = Array.isArray(claimedGoals) ? claimedGoals.map(Number) : [];
  if (days === 7) return { gems: 25, isDirect: true };
  if (days === 14) {
    const isDirect = !claimed.includes(7);
    return { gems: isDirect ? 60 : 50, isDirect };
  }
  if (days === 30) {
    const isDirect = !claimed.includes(7) && !claimed.includes(14);
    return { gems: isDirect ? 140 : 100, isDirect };
  }
  return null;
}

/**
 * Checks whether 2x XP boost is currently active.
 */
function isXpBoostActive(xpBoostUntil, nowMs = Date.now()) {
  if (!xpBoostUntil) return false;
  const ts = new Date(xpBoostUntil).getTime();
  return !Number.isNaN(ts) && ts > nowMs;
}

/**
 * Generates uppercase GRP-XXXXX or MNT-XXXXX invite codes.
 */
function generateInviteCode(prefix) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

/**
 * Strips sensitive fields like pwd_hash before returning a user row.
 */
function sanitizeUserRow(row) {
  if (!row) return null;
  const xp = Number(row.total_points ?? row.points ?? 0);
  const userTag = row.user_tag ? String(row.user_tag).replace(/^#/, '').trim() : null;
  const displayTag = userTag ? `${row.username}#${userTag}` : row.username;
  return {
    id: row.id,
    username: row.username,
    name: row.username,
    user_tag: userTag,
    display_tag: displayTag,
    email: row.email,
    role: row.role || 'ogrenci',
    level: row.level || computeLevelTitle(xp, row.role),
    xp,
    total_points: xp,
    gems: Number(row.gems ?? 0),
    streak_days: Number(row.streak_days ?? 0),
    education_level: row.education_level || 'Üniversite',
    mentor_level: row.mentor_level || null,
    department: row.department || '',
    known_languages: row.known_languages || '',
    domain_area: row.domain_area || 'frontend',
    projects: row.projects || '',
    bio: row.bio || '',
    avatar_url: row.avatar_url || 'avatar_default.png',
    selected_language: row.selected_language || 'html',
    registered_with_project: Boolean(row.registered_with_project),
    must_change_password: Boolean(row.must_change_password),
    hearts: row.hearts !== undefined ? Number(row.hearts) : MAX_HEARTS,
    heart_mistake_count: Number(row.heart_mistake_count ?? 0),
    next_heart_at: row.next_heart_at || null,
    streak_last_date: row.streak_last_date || null,
    streak_goal_days: Number(row.streak_goal_days ?? 7),
    streak_goal_mode: row.streak_goal_mode || 'sequential',
    streak_freeze_count: Number(row.streak_freeze_count ?? 0),
    lost_streak_backup: Number(row.lost_streak_backup ?? 0),
    claimed_streak_goals: Array.isArray(row.claimed_streak_goals)
      ? row.claimed_streak_goals
      : [],
    xp_boost_until: row.xp_boost_until || null,
    owned_frames: Array.isArray(row.owned_frames) ? row.owned_frames : [],
    equipped_frame: row.equipped_frame || null,
    owned_themes: Array.isArray(row.owned_themes)
      ? row.owned_themes
      : ['cyber_blue'],
    equipped_theme: row.equipped_theme || 'cyber_blue',
    last_active: row.last_active || null,
    created_at: row.created_at || null,
  };
}

/**
 * Returns YYYY-MM-DD in UTC+3 (Istanbul) or local server date string.
 */
function getTodayDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDays(fromStr, toStr) {
  if (!fromStr || !toStr) return null;
  const a = new Date(`${String(fromStr).slice(0, 10)}T00:00:00Z`).getTime();
  const b = new Date(`${String(toStr).slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

module.exports = {
  SUPPORTED_LANGUAGES,
  LANGUAGE_TOTAL_LEVELS,
  MAX_HEARTS,
  HEART_REGEN_MS,
  MISTAKES_PER_HEART,
  PROJECT_BASE_LEVEL,
  SHOP_FRAMES,
  SHOP_ASSISTANT_THEMES,
  STREAK_FREEZE_PRICE,
  MAX_STREAK_FREEZES,
  STREAK_RESTORE_PRICE,
  XP_BOOST_PRICE,
  XP_BOOST_DURATION_MINUTES,
  normalizeLanguageKey,
  computeLevelTitle,
  computeLeague,
  calculateRegeneratedHearts,
  getStreakGoalReward,
  isXpBoostActive,
  generateInviteCode,
  sanitizeUserRow,
  getTodayDateStr,
  diffDays,
};
