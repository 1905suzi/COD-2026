const express = require('express');
const {
  query,
  withTransaction,
  getSchemaMeta,
  hasTable,
  hasColumn,
} = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  normalizeLanguageKey,
  isXpBoostActive,
  sanitizeUserRow,
} = require('../utils/gamification');
const {
  getUserById,
  awardUserProgressAndStreak,
} = require('../utils/userQueries');

const router = express.Router();

/**
 * GET /api/friends — Kabul edilmiş arkadaşlar ve bekleyen istekler
 */
router.get('/friends', authenticateToken, async (req, res, next) => {
  try {
    const schemaMeta = await getSchemaMeta();
    const myId = req.user.id;
    const byPeer = new Map();

    const tablesToCheck = ['friends', 'friendships'].filter((t) =>
      hasTable(schemaMeta, t)
    );

    const hasDomainArea = hasColumn(schemaMeta, 'users', 'domain_area');
    const hasAvatarUrl = hasColumn(schemaMeta, 'users', 'avatar_url');
    const hasUserTag = hasColumn(schemaMeta, 'users', 'user_tag');

    for (const table of tablesToCheck) {
      const { rows } = await query(
        `SELECT f.id, f.user_id, f.friend_id, f.status, f.created_at,
                u.id AS peer_id, u.username, u.role, u.level,
                ${hasUserTag ? 'u.user_tag' : 'NULL AS user_tag'},
                ${hasDomainArea ? 'u.domain_area' : "'frontend' AS domain_area"},
                ${hasAvatarUrl ? 'u.avatar_url' : "'avatar_default.png' AS avatar_url"}
         FROM ${table} f
         JOIN users u ON u.id = CASE WHEN f.user_id = $1 THEN f.friend_id ELSE f.user_id END
         WHERE f.user_id = $1 OR f.friend_id = $1
         ORDER BY f.created_at DESC`,
        [myId]
      );

      for (const r of rows) {
        const direction = Number(r.user_id) === Number(myId) ? 'outgoing' : 'incoming';
        const existing = byPeer.get(r.peer_id);
        if (!existing || r.status === 'accepted') {
          byPeer.set(r.peer_id, {
            id: r.id,
            source: table,
            peer_id: r.peer_id,
            username: r.username,
            user_tag: r.user_tag || null,
            display_tag: r.user_tag ? `${r.username}#${r.user_tag}` : r.username,
            role: r.role,
            level: r.level,
            domain_area: r.domain_area,
            avatar_url: r.avatar_url,
            status: r.status,
            direction,
            created_at: r.created_at,
          });
        }
      }
    }

    const all = Array.from(byPeer.values());
    return res.json({
      friends: all.filter((f) => f.status === 'accepted'),
      pendingIncoming: all.filter(
        (f) => f.status === 'pending' && f.direction === 'incoming'
      ),
      pendingOutgoing: all.filter(
        (f) => f.status === 'pending' && f.direction === 'outgoing'
      ),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/friends/search?q=... — Kayıtlı geliştirici/danışman arama
 */
router.get('/friends/search', authenticateToken, async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Math.min(30, Math.max(1, Number(req.query.limit || 15)));
    const schemaMeta = await getSchemaMeta();
    const hasDomainArea = hasColumn(schemaMeta, 'users', 'domain_area');
    const hasAvatarUrl = hasColumn(schemaMeta, 'users', 'avatar_url');
    const hasUserTag = hasColumn(schemaMeta, 'users', 'user_tag');

    const params = [req.user.id];
    let filterSql = 'u.id <> $1';
    if (q) {
      const cleanTag = q.replace(/^#/, '').trim();
      const hashParts = q.split('#');
      if (hasUserTag && hashParts.length === 2 && hashParts[1].trim()) {
        params.push(`%${hashParts[0].trim()}%`, `%${hashParts[1].trim()}%`);
        filterSql += ` AND (LOWER(u.username) LIKE LOWER($${params.length - 1}) AND u.user_tag LIKE $${params.length})`;
      } else {
        params.push(`%${q}%`);
        const pIdx = params.length;
        if (hasUserTag) {
          params.push(`%${cleanTag}%`);
          filterSql += ` AND (LOWER(u.username) LIKE LOWER($${pIdx}) OR LOWER(u.email) LIKE LOWER($${pIdx}) OR u.user_tag LIKE $${params.length})`;
        } else {
          filterSql += ` AND (LOWER(u.username) LIKE LOWER($${pIdx}) OR LOWER(u.email) LIKE LOWER($${pIdx}))`;
        }
      }
    }
    params.push(limit);

    const { rows: users } = await query(
      `SELECT u.id, u.username, u.role, u.level,
              ${hasUserTag ? 'u.user_tag' : 'NULL AS user_tag'},
              ${hasDomainArea ? 'u.domain_area' : "'frontend' AS domain_area"},
              ${hasAvatarUrl ? 'u.avatar_url' : "'avatar_default.png' AS avatar_url"}
       FROM users u
       WHERE ${filterSql}
       ORDER BY u.id DESC
       LIMIT $${params.length}`,
      params
    );

    const relationByPeer = new Map();
    const targetTable = hasTable(schemaMeta, 'friends') ? 'friends' : 'friendships';
    if (hasTable(schemaMeta, targetTable) && users.length > 0) {
      const peerIds = users.map((u) => u.id);
      const relRes = await query(
        `SELECT id, user_id, friend_id, status
         FROM ${targetTable}
         WHERE (user_id = $1 AND friend_id = ANY($2))
            OR (friend_id = $1 AND user_id = ANY($2))`,
        [req.user.id, peerIds]
      );
      for (const r of relRes.rows) {
        const peerId = Number(r.user_id) === Number(req.user.id) ? r.friend_id : r.user_id;
        const direction = Number(r.user_id) === Number(req.user.id) ? 'outgoing' : 'incoming';
        relationByPeer.set(peerId, { id: r.id, status: r.status, direction });
      }
    }

    return res.json({
      count: users.length,
      users: users.map((u) => ({
        ...u,
        display_tag: u.user_tag ? `${u.username}#${u.user_tag}` : u.username,
        friendship: relationByPeer.get(u.id) || { id: null, status: 'none', direction: null },
      })),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/friends — Arkadaşlık isteği gönder (friend_id, username veya email ile)
 */
router.post('/friends', authenticateToken, async (req, res, next) => {
  try {
    const { friend_id, friendId, username, email } = req.body;
    const schemaMeta = await getSchemaMeta();

    let targetId = Number(friend_id ?? friendId);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      const lookup = String(email || username || '').trim();
      if (!lookup) {
        return res
          .status(400)
          .json({ error: 'friend_id, username, kullanici#kod veya email alanlarindan biri zorunludur.' });
      }
      const hasUserTag = hasColumn(schemaMeta, 'users', 'user_tag');
      let uRes;
      if (hasUserTag && lookup.includes('#')) {
        const [rawU, rawT] = lookup.split('#').map((s) => s.trim());
        uRes = rawU
          ? await query(
              'SELECT id FROM users WHERE LOWER(username) = LOWER($1) AND user_tag = $2 LIMIT 1',
              [rawU, rawT]
            )
          : await query('SELECT id FROM users WHERE user_tag = $1 LIMIT 1', [rawT]);
      } else if (hasUserTag && /^\d{4,6}$/.test(lookup)) {
        uRes = await query('SELECT id FROM users WHERE user_tag = $1 LIMIT 1', [lookup]);
      } else {
        uRes = await query(
          'SELECT id FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1) LIMIT 1',
          [lookup]
        );
      }
      if (uRes.rows.length === 0) {
        return res.status(404).json({ error: 'Hedef kullanici bulunamadi.' });
      }
      targetId = uRes.rows[0].id;
    }

    if (targetId === Number(req.user.id)) {
      return res.status(400).json({ error: 'Kendinize arkadaslik istegi gonderemezsiniz.' });
    }

    const targetTable = hasTable(schemaMeta, 'friends') ? 'friends' : 'friendships';
    const dup = await query(
      `SELECT * FROM ${targetTable}
       WHERE (user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1)
       LIMIT 1`,
      [req.user.id, targetId]
    );
    if (dup.rows.length > 0) {
      const existing = dup.rows[0];
      if (existing.status === 'rejected') {
        const reRes = await query(
          `UPDATE ${targetTable}
           SET user_id = $1, friend_id = $2, status = 'pending', created_at = NOW()
           WHERE id = $3
           RETURNING *`,
          [req.user.id, targetId, existing.id]
        );
        return res.status(201).json({ success: true, friendship: reRes.rows[0] });
      }
      return res.status(409).json({
        error: 'Bu kullanici ile zaten bir arkadaslik kaydi veya bekleyen istek bulunuyor.',
        friendship: existing,
      });
    }

    const { rows } = await query(
      `INSERT INTO ${targetTable} (user_id, friend_id, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [req.user.id, targetId]
    );

    return res.status(201).json({ success: true, friendship: rows[0] });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/friends/:id/accept — Gelen arkadaşlık isteğini alıcı kabul eder
 */
router.patch('/friends/:id/accept', authenticateToken, async (req, res, next) => {
  try {
    const reqId = Number(req.params.id);
    if (!Number.isInteger(reqId) || reqId <= 0) {
      return res.status(400).json({ error: 'Gecersiz arkadaslik kaydi ID.' });
    }

    const schemaMeta = await getSchemaMeta();
    const updated = await withTransaction(async (client) => {
      const targetTable = hasTable(schemaMeta, 'friends') ? 'friends' : 'friendships';
      const existing = await client.query(
        `SELECT * FROM ${targetTable} WHERE id = $1`,
        [reqId]
      );
      const row = existing.rows[0];
      if (!row) {
        const err = new Error('Arkadaslik istegi bulunamadi.');
        err.statusCode = 404;
        throw err;
      }
      if (Number(row.friend_id) !== Number(req.user.id)) {
        const err = new Error('Yalnizca istegi alan kullanici arkadaslik istegini kabul edebilir.');
        err.statusCode = 403;
        throw err;
      }

      const upRes = await client.query(
        `UPDATE ${targetTable} SET status = 'accepted' WHERE id = $1 RETURNING *`,
        [reqId]
      );

      // Mirror into friendships table so SQL helper get_user_friends_list stays in sync
      if (targetTable === 'friends' && hasTable(schemaMeta, 'friendships')) {
        await client.query(
          `INSERT INTO friendships (user_id, friend_id, status)
           VALUES ($1, $2, 'accepted')
           ON CONFLICT (user_id, friend_id) DO UPDATE SET status = 'accepted'`,
          [row.user_id, row.friend_id]
        );
      }

      return upRes.rows[0];
    });

    return res.json({ success: true, friendship: updated });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/friends/:id/reject & DELETE /api/friends/:id — İsteği reddet veya arkadaşlığı sil
 */
async function handleRemoveFriend(req, res, next) {
  try {
    const reqId = Number(req.params.id);
    if (!Number.isInteger(reqId) || reqId <= 0) {
      return res.status(400).json({ error: 'Gecersiz arkadaslik kaydi ID.' });
    }

    const schemaMeta = await getSchemaMeta();
    const targetTable = hasTable(schemaMeta, 'friends') ? 'friends' : 'friendships';
    const existing = await query(`SELECT * FROM ${targetTable} WHERE id = $1`, [reqId]);
    const row = existing.rows[0];
    if (!row) {
      return res.status(404).json({ error: 'Arkadaslik kaydi bulunamadi.' });
    }
    if (
      Number(row.user_id) !== Number(req.user.id) &&
      Number(row.friend_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({ error: 'Bu kayit uzerinde islem yetkiniz yok.' });
    }

    await query(`DELETE FROM ${targetTable} WHERE id = $1`, [reqId]);
    if (targetTable === 'friends' && hasTable(schemaMeta, 'friendships')) {
      await query(
        `DELETE FROM friendships
         WHERE (user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1)`,
        [row.user_id, row.friend_id]
      );
    }

    return res.json({ success: true, deletedId: reqId });
  } catch (err) {
    return next(err);
  }
}

router.patch('/friends/:id/reject', authenticateToken, handleRemoveFriend);
router.delete('/friends/:id', authenticateToken, handleRemoveFriend);

/**
 * GET /api/messages/:peerId — İki kullanıcı arasındaki sohbet geçmişi
 */
router.get('/messages/:peerId', authenticateToken, async (req, res, next) => {
  try {
    const peerId = Number(req.params.peerId);
    if (!Number.isInteger(peerId) || peerId <= 0) {
      return res.status(400).json({ error: 'Gecersiz peerId.' });
    }

    const { rows } = await query(
      `SELECT m.*, su.username AS sender_name, ru.username AS receiver_name
       FROM messages m
       JOIN users su ON su.id = m.sender_id
       JOIN users ru ON ru.id = m.receiver_id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2)
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.sent_at ASC, m.id ASC`,
      [req.user.id, peerId]
    );

    await query(
      `UPDATE messages SET is_read = TRUE
       WHERE sender_id = $1 AND receiver_id = $2 AND is_read = FALSE`,
      [peerId, req.user.id]
    );

    return res.json({ peerId, count: rows.length, messages: rows });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/messages/:peerId (and POST /api/messages) — Mesaj gönder
 */
async function handleSendMessage(req, res, next) {
  try {
    const peerId = Number(
      req.params.peerId ?? req.body.receiver_id ?? req.body.peerId
    );
    const content = String(req.body.content ?? req.body.text ?? '').trim();

    if (!Number.isInteger(peerId) || peerId <= 0) {
      return res.status(400).json({ error: 'Gecerli bir alici (peerId) belirtin.' });
    }
    if (!content) {
      return res.status(400).json({ error: 'Mesaj icerigi bos olamaz.' });
    }

    const peerCheck = await query('SELECT id, role FROM users WHERE id = $1', [peerId]);
    if (peerCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Alici kullanici bulunamadi.' });
    }

    // Yalnizca onayli arkadaslar (veya ayni projedeki danisman/ogrenci) birbirine mesaj gonderebilir
    const schemaMeta = await getSchemaMeta();
    const tablesToCheck = ['friends', 'friendships'].filter((t) => hasTable(schemaMeta, t));
    let isAcceptedFriend = false;
    for (const table of tablesToCheck) {
      const frRes = await query(
        `SELECT id FROM ${table}
         WHERE status = 'accepted'
           AND ((user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1))
         LIMIT 1`,
        [req.user.id, peerId]
      );
      if (frRes.rows.length > 0) {
        isAcceptedFriend = true;
        break;
      }
    }

    if (!isAcceptedFriend && hasTable(schemaMeta, 'projects') && hasColumn(schemaMeta, 'projects', 'advisor_id')) {
      const advRes = await query(
        `SELECT p.id FROM projects p
         LEFT JOIN project_members pm ON pm.project_id = p.id
         WHERE (p.advisor_id = $1 AND (p.creator_id = $2 OR p.manager_id = $2 OR pm.user_id = $2))
            OR (p.advisor_id = $2 AND (p.creator_id = $1 OR p.manager_id = $1 OR pm.user_id = $1))
         LIMIT 1`,
        [req.user.id, peerId]
      );
      if (advRes.rows.length > 0) isAcceptedFriend = true;
    }

    if (!isAcceptedFriend) {
      return res.status(403).json({
        error: 'Bu kullanici arkadas listenizde degil. Mesaj gonderebilmek icin arkadas olmalisiniz.',
      });
    }

    const { rows } = await query(
      `INSERT INTO messages (sender_id, receiver_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, peerId, content]
    );

    return res.status(201).json({ success: true, message: rows[0] });
  } catch (err) {
    return next(err);
  }
}

router.post('/messages/:peerId', authenticateToken, handleSendMessage);
router.post('/messages', authenticateToken, handleSendMessage);

/**
 * POST /api/duels/complete — 1v1 Düello tamamlama (+15 💎 galibiyet, +5 💎 beraberlik, 2x XP destekli)
 */
router.post('/duels/complete', authenticateToken, async (req, res, next) => {
  try {
    const {
      duel_id,
      language,
      subcategory,
      opponent_id,
      question_ids,
      challenger_score,
      user_score,
      opponent_score,
      opp_score,
    } = req.body;

    const subcat = normalizeLanguageKey(subcategory || language || 'html');
    const myScore = Number(challenger_score ?? user_score ?? 0);
    const theirScore = Number(opponent_score ?? opp_score ?? 0);

    if (Number.isNaN(myScore) || Number.isNaN(theirScore) || myScore < 0 || theirScore < 0) {
      return res.status(400).json({ error: 'Gecersiz duello skor degeri.' });
    }

    const schemaMeta = await getSchemaMeta();

    const result = await withTransaction(async (client) => {
      const userRow = await getUserById(client, req.user.id);
      if (!userRow) {
        const err = new Error('Kullanici bulunamadi.');
        err.statusCode = 404;
        throw err;
      }

      const xpMult = isXpBoostActive(userRow.xp_boost_until) ? 2 : 1;
      let outcome = 'loss';
      let baseXp = 10;
      let gemsAwarded = 0;

      if (myScore > theirScore) {
        outcome = 'win';
        baseXp = 50;
        gemsAwarded = 15;
      } else if (myScore === theirScore) {
        outcome = 'draw';
        baseXp = 20;
        gemsAwarded = 5;
      }

      const xpAwarded = baseXp * xpMult;
      const updatedUser = await awardUserProgressAndStreak(client, schemaMeta, userRow, {
        xpDelta: xpAwarded,
        gemsDelta: gemsAwarded,
        incrementStreak: true,
      });

      let duelRecord = null;
      const parsedOppId = Number(opponent_id);
      const validOppId =
        Number.isInteger(parsedOppId) && parsedOppId > 0 && parsedOppId !== Number(req.user.id)
          ? parsedOppId
          : null;

      if (hasTable(schemaMeta, 'duels')) {
        if (duel_id) {
          const dRes = await client.query(
            `UPDATE duels
             SET challenger_score = $1,
                 opponent_score = $2,
                 winner_id = $3,
                 status = 'completed',
                 points_awarded = $4,
                 completed_at = NOW()
             WHERE id = $5
             RETURNING *`,
            [
              myScore,
              theirScore,
              outcome === 'win' ? req.user.id : outcome === 'loss' ? validOppId : null,
              xpAwarded,
              Number(duel_id),
            ]
          );
          duelRecord = dRes.rows[0] || null;
        } else if (validOppId) {
          const oppExists = await client.query('SELECT id FROM users WHERE id = $1', [
            validOppId,
          ]);
          if (oppExists.rows.length > 0) {
            const qIds = Array.isArray(question_ids)
              ? question_ids.map(Number).filter(Number.isInteger)
              : [];
            const cols = [
              'subcategory',
              'challenger_id',
              'opponent_id',
              'question_ids',
              'challenger_score',
              'opponent_score',
              'winner_id',
              'status',
              'points_awarded',
            ];
            const vals = [
              subcat,
              req.user.id,
              validOppId,
              qIds,
              myScore,
              theirScore,
              outcome === 'win' ? req.user.id : outcome === 'loss' ? validOppId : null,
              'completed',
              xpAwarded,
            ];
            if (hasColumn(schemaMeta, 'duels', 'gems_awarded')) {
              cols.push('gems_awarded');
              vals.push(gemsAwarded);
            }
            const ph = vals.map((_, i) => `$${i + 1}`).join(', ');
            const ins = await client.query(
              `INSERT INTO duels (${cols.join(', ')}) VALUES (${ph}) RETURNING *`,
              vals
            );
            duelRecord = ins.rows[0] || null;
          }
        }
      }

      return {
        outcome,
        language: subcat,
        challengerScore: myScore,
        opponentScore: theirScore,
        xpAwarded,
        xpMultiplier: xpMult,
        gemsAwarded,
        duel: duelRecord,
        user: sanitizeUserRow(updatedUser),
      };
    });

    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
