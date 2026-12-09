const express = require('express');
const {
  query,
  withTransaction,
  getSchemaMeta,
  hasTable,
  hasColumn,
  pickColumn,
} = require('../config/db');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const {
  MAX_HEARTS,
  HEART_REGEN_MS,
  SHOP_FRAMES,
  SHOP_ASSISTANT_THEMES,
  STREAK_FREEZE_PRICE,
  MAX_STREAK_FREEZES,
  STREAK_RESTORE_PRICE,
  XP_BOOST_PRICE,
  XP_BOOST_DURATION_MINUTES,
  computeLeague,
  getStreakGoalReward,
  isXpBoostActive,
  getTodayDateStr,
  sanitizeUserRow,
} = require('../utils/gamification');
const {
  getXpColumn,
  getUserById,
  updateUserFields,
  syncUserEconomyState,
  logShopTransaction,
} = require('../utils/userQueries');

const router = express.Router();

function formatEconomyPayload(userRow) {
  const safe = sanitizeUserRow(userRow);
  const boostActive = isXpBoostActive(safe.xp_boost_until);
  return {
    hearts: safe.hearts,
    maxHearts: MAX_HEARTS,
    heartMistakeCount: safe.heart_mistake_count,
    nextHeartAt: safe.next_heart_at,
    gems: safe.gems,
    xp: safe.xp,
    level: safe.level,
    league: computeLeague(safe.xp),
    streakDays: safe.streak_days,
    streakLastDate: safe.streak_last_date,
    lostStreakBackup: safe.lost_streak_backup,
    streakFreezeCount: safe.streak_freeze_count,
    streakGoalDays: safe.streak_goal_days,
    streakGoalMode: safe.streak_goal_mode,
    claimedStreakGoals: safe.claimed_streak_goals,
    xpBoostUntil: safe.xp_boost_until,
    xpBoostActive: boostActive,
    inventory: {
      ownedFrames: safe.owned_frames,
      equippedFrame: safe.equipped_frame,
      ownedThemes: safe.owned_themes,
      equippedTheme: safe.equipped_theme,
    },
  };
}

/**
 * GET /api/economy — Can (30 dk yenileme), elmas, seri, aktif 2x XP ve envanter
 */
router.get('/economy', authenticateToken, async (req, res, next) => {
  try {
    const schemaMeta = await getSchemaMeta();
    const row = await getUserById({ query }, req.user.id);
    if (!row) {
      return res.status(404).json({ error: 'Kullanici bulunamadi.' });
    }
    const synced = await syncUserEconomyState({ query }, schemaMeta, row);
    return res.json(formatEconomyPayload(synced));
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/hearts/practice-reward — 3 hızlı pratik sorusu tamamlandığında +1 ❤️ (max 5)
 */
router.post('/hearts/practice-reward', authenticateToken, async (req, res, next) => {
  try {
    const { correct_count, completed } = req.body;
    const correctCount = Number(correct_count ?? (completed ? 3 : 0));

    if (correctCount < 3) {
      return res.status(400).json({
        error: 'Can kazanmak icin en az 3 pratik sorusunu dogru tamamlamalisiniz.',
      });
    }

    const schemaMeta = await getSchemaMeta();
    const updated = await withTransaction(async (client) => {
      let userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      userRow = await syncUserEconomyState(client, schemaMeta, userRow);
      const currentHearts = Number(userRow.hearts ?? MAX_HEARTS);
      const nextHearts = Math.min(MAX_HEARTS, currentHearts + 1);
      const nextHeartAt =
        nextHearts >= MAX_HEARTS
          ? null
          : userRow.next_heart_at || new Date(Date.now() + HEART_REGEN_MS).toISOString();

      return updateUserFields(client, schemaMeta, req.user.id, {
        hearts: nextHearts,
        heart_mistake_count: 0,
        next_heart_at: nextHeartAt,
      });
    });

    return res.json({
      success: true,
      heartsAdded: 1,
      ...formatEconomyPayload(updated),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/streak/goal — Seçmeli seri hedefi seçme veya ödülünü talep etme
 * Body: { action: 'select' | 'claim', days: 7 | 14 | 30 }
 */
router.post('/streak/goal', authenticateToken, async (req, res, next) => {
  try {
    const action = String(req.body.action || (req.body.claim ? 'claim' : 'select')).toLowerCase();
    const days = Number(req.body.days);

    if (![7, 14, 30].includes(days)) {
      return res.status(400).json({ error: 'Seri hedefi 7, 14 veya 30 gun olabilir.' });
    }
    if (!['select', 'claim'].includes(action)) {
      return res.status(400).json({ error: "action 'select' veya 'claim' olmalidir." });
    }

    const schemaMeta = await getSchemaMeta();
    const result = await withTransaction(async (client) => {
      let userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      userRow = await syncUserEconomyState(client, schemaMeta, userRow);
      const claimed = Array.isArray(userRow.claimed_streak_goals)
        ? userRow.claimed_streak_goals.map(Number)
        : [];

      if (claimed.includes(days)) {
        const err = new Error('Bu seri hedefi daha once tamamlanip odulu alinmis.');
        err.statusCode = 400;
        throw err;
      }

      const rewardInfo = getStreakGoalReward(days, claimed);
      const goalMode = rewardInfo.isDirect ? 'direct' : 'sequential';

      if (action === 'select') {
        const updated = await updateUserFields(client, schemaMeta, req.user.id, {
          streak_goal_days: days,
          streak_goal_mode: goalMode,
        });
        return {
          action: 'select',
          goalDays: days,
          goalMode,
          potentialRewardGems: rewardInfo.gems,
          economy: formatEconomyPayload(updated),
        };
      }

      // action === 'claim'
      const currentStreak = Number(userRow.streak_days ?? 0);
      if (currentStreak < days) {
        const err = new Error(
          `Bu odulu almak icin en az ${days} gunluk seriye ulasmalisiniz (Mevcut: ${currentStreak} gun).`
        );
        err.statusCode = 400;
        throw err;
      }

      const nextClaimed = [...claimed, days];
      const nextGoal = [7, 14, 30].find((d) => !nextClaimed.includes(d)) || 30;
      const newGems = Number(userRow.gems ?? 0) + rewardInfo.gems;

      const patch = {
        gems: newGems,
        streak_goal_days: nextGoal,
        streak_goal_mode: 'sequential',
      };
      if (hasColumn(schemaMeta, 'users', 'claimed_streak_goals')) {
        patch.claimed_streak_goals = JSON.stringify(nextClaimed);
      }

      const updated = await updateUserFields(client, schemaMeta, req.user.id, patch);
      return {
        action: 'claim',
        claimedDays: days,
        gemsAwarded: rewardInfo.gems,
        isDirect: rewardInfo.isDirect,
        economy: formatEconomyPayload(updated),
      };
    });

    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/shop/purchase — Bakiye kontrolü ile mağaza satın alma & kuşanma
 * Body: { item_type, item_id, action }
 */
router.post('/shop/purchase', authenticateToken, async (req, res, next) => {
  try {
    const itemType = String(req.body.item_type || req.body.itemType || '').trim();
    const itemId = String(req.body.item_id || req.body.itemId || '').trim();
    const action = String(req.body.action || 'buy').toLowerCase();

    if (!itemType) {
      return res.status(400).json({ error: 'item_type zorunludur.' });
    }

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      let userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      userRow = await syncUserEconomyState(client, schemaMeta, userRow);
      const currentGems = Number(userRow.gems ?? 0);

      if (itemType === 'streak_freeze') {
        const freezes = Number(userRow.streak_freeze_count ?? 0);
        if (freezes >= MAX_STREAK_FREEZES) {
          const err = new Error(`En fazla ${MAX_STREAK_FREEZES} adet Seri Dondurma biriktirebilirsiniz.`);
          err.statusCode = 400;
          throw err;
        }
        if (currentGems < STREAK_FREEZE_PRICE) {
          const err = new Error(`Yetersiz elmas! Seri Dondurma icin ${STREAK_FREEZE_PRICE} elmas gerekiyor.`);
          err.statusCode = 400;
          throw err;
        }

        const updated = await updateUserFields(client, schemaMeta, req.user.id, {
          gems: currentGems - STREAK_FREEZE_PRICE,
          streak_freeze_count: freezes + 1,
        });
        await logShopTransaction(client, schemaMeta, {
          userId: req.user.id,
          itemType: 'streak_freeze',
          itemId: 'streak_freeze',
          gemsDelta: -STREAK_FREEZE_PRICE,
        });

        return {
          message: 'Seri Dondurma alindi!',
          gemsSpent: STREAK_FREEZE_PRICE,
          economy: formatEconomyPayload(updated),
        };
      }

      if (itemType === 'streak_restore') {
        const backup = Number(userRow.lost_streak_backup ?? 0);
        if (backup <= 0) {
          const err = new Error('Kurtarilacak kirilmis bir seri bulunmuyor.');
          err.statusCode = 400;
          throw err;
        }
        if (currentGems < STREAK_RESTORE_PRICE) {
          const err = new Error(`Yetersiz elmas! Seri Geri Yukleme icin ${STREAK_RESTORE_PRICE} elmas gerekiyor.`);
          err.statusCode = 400;
          throw err;
        }

        const restored = Math.max(Number(userRow.streak_days ?? 0), backup);
        const updated = await updateUserFields(client, schemaMeta, req.user.id, {
          gems: currentGems - STREAK_RESTORE_PRICE,
          streak_days: restored,
          lost_streak_backup: 0,
          streak_last_date: getTodayDateStr(),
        });
        await logShopTransaction(client, schemaMeta, {
          userId: req.user.id,
          itemType: 'streak_restore',
          itemId: 'streak_restore',
          gemsDelta: -STREAK_RESTORE_PRICE,
          metadata: { restored_days: restored },
        });

        return {
          message: `${restored} gunluk seri geri yuklendi!`,
          gemsSpent: STREAK_RESTORE_PRICE,
          economy: formatEconomyPayload(updated),
        };
      }

      if (itemType === 'xp_boost') {
        if (currentGems < XP_BOOST_PRICE) {
          const err = new Error(`Yetersiz elmas! 2x XP Guclendirici icin ${XP_BOOST_PRICE} elmas gerekiyor.`);
          err.statusCode = 400;
          throw err;
        }

        const nowMs = Date.now();
        const existingMs = userRow.xp_boost_until ? new Date(userRow.xp_boost_until).getTime() : 0;
        const baseMs = Math.max(nowMs, Number.isNaN(existingMs) ? 0 : existingMs);
        const nextBoostUntil = new Date(
          baseMs + XP_BOOST_DURATION_MINUTES * 60 * 1000
        ).toISOString();

        const updated = await updateUserFields(client, schemaMeta, req.user.id, {
          gems: currentGems - XP_BOOST_PRICE,
          xp_boost_until: nextBoostUntil,
        });
        await logShopTransaction(client, schemaMeta, {
          userId: req.user.id,
          itemType: 'xp_boost',
          itemId: 'xp_boost_15m',
          gemsDelta: -XP_BOOST_PRICE,
          metadata: { xp_boost_until: nextBoostUntil },
        });

        return {
          message: '2x XP Guclendirici 15 dakika boyunca aktif edildi!',
          gemsSpent: XP_BOOST_PRICE,
          economy: formatEconomyPayload(updated),
        };
      }

      if (itemType === 'profile_frame') {
        const frame = SHOP_FRAMES[itemId];
        if (!frame) {
          const err = new Error('Gecersiz profil cercevesi ID.');
          err.statusCode = 400;
          throw err;
        }
        const owned = Array.isArray(userRow.owned_frames) ? [...userRow.owned_frames] : [];
        const alreadyOwned = owned.includes(itemId);

        if (!alreadyOwned) {
          if (action === 'equip') {
            const err = new Error('Bu cerceveye sahip degilsiniz.');
            err.statusCode = 400;
            throw err;
          }
          if (currentGems < frame.price) {
            const err = new Error(`Yetersiz elmas! ${frame.name} icin ${frame.price} elmas gerekiyor.`);
            err.statusCode = 400;
            throw err;
          }
          owned.push(itemId);
          const updated = await updateUserFields(client, schemaMeta, req.user.id, {
            gems: currentGems - frame.price,
            owned_frames: JSON.stringify(owned),
            equipped_frame: itemId,
          });
          await logShopTransaction(client, schemaMeta, {
            userId: req.user.id,
            itemType: 'profile_frame',
            itemId,
            gemsDelta: -frame.price,
          });
          return {
            message: `${frame.name} cercevesi acildi ve kusanildi!`,
            gemsSpent: frame.price,
            economy: formatEconomyPayload(updated),
          };
        }

        const nextEquipped = userRow.equipped_frame === itemId ? null : itemId;
        const updated = await updateUserFields(client, schemaMeta, req.user.id, {
          equipped_frame: nextEquipped,
        });
        return {
          message: nextEquipped
            ? `${frame.name} cercevesi kusanildi!`
            : 'Cerceve cikarildi.',
          gemsSpent: 0,
          economy: formatEconomyPayload(updated),
        };
      }

      if (itemType === 'assistant_theme') {
        const theme = SHOP_ASSISTANT_THEMES[itemId];
        if (!theme) {
          const err = new Error('Gecersiz asistan temasi ID.');
          err.statusCode = 400;
          throw err;
        }
        const owned = Array.isArray(userRow.owned_themes)
          ? [...userRow.owned_themes]
          : ['cyber_blue'];
        if (!owned.includes('cyber_blue')) owned.unshift('cyber_blue');
        const alreadyOwned = owned.includes(itemId);

        if (!alreadyOwned) {
          if (currentGems < theme.price) {
            const err = new Error(`Yetersiz elmas! ${theme.name} temasi icin ${theme.price} elmas gerekiyor.`);
            err.statusCode = 400;
            throw err;
          }
          owned.push(itemId);
          const updated = await updateUserFields(client, schemaMeta, req.user.id, {
            gems: currentGems - theme.price,
            owned_themes: JSON.stringify(owned),
            equipped_theme: itemId,
          });
          await logShopTransaction(client, schemaMeta, {
            userId: req.user.id,
            itemType: 'assistant_theme',
            itemId,
            gemsDelta: -theme.price,
          });
          return {
            message: `${theme.name} asistan temasi acildi ve uygulandi!`,
            gemsSpent: theme.price,
            economy: formatEconomyPayload(updated),
          };
        }

        const updated = await updateUserFields(client, schemaMeta, req.user.id, {
          equipped_theme: itemId,
        });
        return {
          message: `${theme.name} asistan temasi secildi!`,
          gemsSpent: 0,
          economy: formatEconomyPayload(updated),
        };
      }

      const err = new Error(`Desteklenmeyen magaza urun tipi: ${itemType}`);
      err.statusCode = 400;
      throw err;
    });

    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/shop/equip — Sahip olunan profil çerçevesini veya asistan temasını kuşanır
 * Body: { item_type: 'profile_frame' | 'assistant_theme', item_id }
 */
router.post('/shop/equip', authenticateToken, async (req, res, next) => {
  try {
    const itemType = String(req.body.item_type || req.body.itemType || '').trim();
    const itemId = req.body.item_id ?? req.body.itemId ?? null;

    if (!['profile_frame', 'assistant_theme'].includes(itemType)) {
      return res.status(400).json({
        error: "item_type 'profile_frame' veya 'assistant_theme' olmalidir.",
      });
    }

    const schemaMeta = await getSchemaMeta();
    const userRow = await getUserById({ query }, req.user.id);
    if (!userRow) {
      return res.status(404).json({ error: 'Kullanici bulunamadi.' });
    }

    if (itemType === 'profile_frame') {
      if (!itemId) {
        const updated = await updateUserFields({ query }, schemaMeta, req.user.id, {
          equipped_frame: null,
        });
        return res.json({
          success: true,
          message: 'Cerceve cikarildi.',
          economy: formatEconomyPayload(updated),
        });
      }
      const frame = SHOP_FRAMES[itemId];
      const owned = Array.isArray(userRow.owned_frames) ? userRow.owned_frames : [];
      if (!frame || !owned.includes(itemId)) {
        return res.status(400).json({ error: 'Bu profil cercevesine sahip degilsiniz.' });
      }
      const updated = await updateUserFields({ query }, schemaMeta, req.user.id, {
        equipped_frame: itemId,
      });
      return res.json({
        success: true,
        message: `${frame.name} cercevesi kusanildi!`,
        economy: formatEconomyPayload(updated),
      });
    }

    const theme = SHOP_ASSISTANT_THEMES[itemId];
    const ownedThemes = Array.isArray(userRow.owned_themes)
      ? userRow.owned_themes
      : ['cyber_blue'];
    if (!theme || (itemId !== 'cyber_blue' && !ownedThemes.includes(itemId))) {
      return res.status(400).json({ error: 'Bu asistan temasina sahip degilsiniz.' });
    }
    const updated = await updateUserFields({ query }, schemaMeta, req.user.id, {
      equipped_theme: itemId,
    });
    return res.json({
      success: true,
      message: `${theme.name} asistan temasi uygulandi!`,
      economy: formatEconomyPayload(updated),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/leaderboard — XP, lig ve unvan/çerçeveye göre sıralama
 */
router.get('/leaderboard', optionalAuth, async (req, res, next) => {
  try {
    const schemaMeta = await getSchemaMeta();
    const xpCol = getXpColumn(schemaMeta);
    const tab = String(req.query.tab || 'global').toLowerCase();
    const leagueFilter = req.query.league ? String(req.query.league).toLowerCase() : null;
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));

    const hasLeagues = hasTable(schemaMeta, 'leagues');
    const leagueNameCol = pickColumn(schemaMeta, 'leagues', ['league_name', 'name'], 'league_name');
    const hasEquippedFrame = hasColumn(schemaMeta, 'users', 'equipped_frame');
    const hasGems = hasColumn(schemaMeta, 'users', 'gems');
    const hasAvatar = hasColumn(schemaMeta, 'users', 'avatar_url');

    let friendFilterClause = '';
    const params = [];

    if (tab === 'friends' && req.user) {
      const friendIds = new Set([req.user.id]);
      if (hasTable(schemaMeta, 'friends')) {
        const fRes = await query(
          `SELECT user_id, friend_id FROM friends WHERE (user_id = $1 OR friend_id = $1) AND status = 'accepted'`,
          [req.user.id]
        );
        fRes.rows.forEach((r) => {
          friendIds.add(r.user_id);
          friendIds.add(r.friend_id);
        });
      }
      if (hasTable(schemaMeta, 'friendships')) {
        const fsRes = await query(
          `SELECT user_id, friend_id FROM friendships WHERE (user_id = $1 OR friend_id = $1) AND status = 'accepted'`,
          [req.user.id]
        );
        fsRes.rows.forEach((r) => {
          friendIds.add(r.user_id);
          friendIds.add(r.friend_id);
        });
      }
      params.push(Array.from(friendIds));
      friendFilterClause = `WHERE u.id = ANY($${params.length})`;
    }

    params.push(limit);

    const selectFields = [
      'u.id',
      'u.username',
      'u.role',
      'u.level',
      `COALESCE(u.${xpCol}, 0) AS xp`,
      hasGems ? 'COALESCE(u.gems, 0) AS gems' : '0 AS gems',
      'COALESCE(u.streak_days, 0) AS streak_days',
      hasAvatar ? 'u.avatar_url' : "'avatar_default.png' AS avatar_url",
      hasEquippedFrame ? 'u.equipped_frame' : 'NULL AS equipped_frame',
      hasLeagues
        ? `l.${leagueNameCol} AS db_league_name, l.badge_icon AS db_badge_icon`
        : 'NULL AS db_league_name, NULL AS db_badge_icon',
    ];

    const joinClause = hasLeagues
      ? `LEFT JOIN leagues l ON COALESCE(u.${xpCol}, 0) >= l.min_points AND COALESCE(u.${xpCol}, 0) <= l.max_points`
      : '';

    const sql = `
      SELECT ${selectFields.join(', ')},
             RANK() OVER (ORDER BY COALESCE(u.${xpCol}, 0) DESC, u.id ASC) AS rank
      FROM users u
      ${joinClause}
      ${friendFilterClause}
      ORDER BY COALESCE(u.${xpCol}, 0) DESC, u.id ASC
      LIMIT $${params.length}
    `;

    const { rows } = await query(sql, params);
    let entries = rows.map((r) => {
      const xp = Number(r.xp || 0);
      const league = computeLeague(xp);
      const frame = r.equipped_frame ? SHOP_FRAMES[r.equipped_frame] || null : null;
      return {
        id: r.id,
        rank: Number(r.rank),
        username: r.username,
        role: r.role,
        level: r.level,
        xp,
        gems: Number(r.gems || 0),
        streak_days: Number(r.streak_days || 0),
        avatar_url: r.avatar_url,
        equipped_frame: r.equipped_frame,
        title_badge: frame ? { id: frame.id, name: frame.name, icon: frame.icon, color: frame.color } : null,
        league: {
          key: league.key,
          name: r.db_league_name || league.name,
          icon: r.db_badge_icon || league.icon,
        },
        isMe: Boolean(req.user && Number(req.user.id) === Number(r.id)),
      };
    });

    if (leagueFilter) {
      entries = entries.filter((e) => e.league.key === leagueFilter);
    }

    return res.json({
      tab,
      count: entries.length,
      entries,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
