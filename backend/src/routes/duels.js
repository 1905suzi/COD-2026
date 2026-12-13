const express = require('express');
const { query, withTransaction, isConfigured } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const DUEL_SYNC_COUNTDOWN_MS = 3600;
function decorateDuelMatch(match) {
  if (!match) return match;
  const startAtMs =
    match.status === 'active' && match.updated_at
      ? new Date(match.updated_at).getTime() + DUEL_SYNC_COUNTDOWN_MS
      : null;
  return { ...match, start_at_ms: startAtMs };
}

/**
 * POST /api/duels/queue — Çevrimiçi 1v1 Düello eşleştirme kuyruğuna katıl
 * Başka bir gerçek kullanıcı bekliyorsa anında eşleştirir; kimse yoksa 'waiting' odası açar.
 */
router.post('/duels/queue', authenticateToken, async (req, res, next) => {
  try {
    if (!isConfigured()) {
      return res.status(503).json({ error: 'Veritabani yapilandirilmamis.' });
    }
    const lang = String(req.body?.language || 'html').trim().toLowerCase().slice(0, 24) || 'html';
    const isTimed = req.body?.isTimed !== undefined ? Boolean(req.body.isTimed) : true;
    const myId = req.user.id;
    const myName = req.user.username || 'Oyuncu';

    const outcome = await withTransaction(async (client) => {
      // 2 dakikadan eski bayat bekleyen odaları kapat
      await client.query(
        `UPDATE public.duel_matches
         SET status = 'cancelled', updated_at = NOW()
         WHERE status = 'waiting' AND created_at < NOW() - INTERVAL '2 minutes'`
      );

      // Kullanıcının kendi eski bekleyen odasını iptal et
      await client.query(
        `UPDATE public.duel_matches
         SET status = 'cancelled', updated_at = NOW()
         WHERE status = 'waiting' AND player1_id = $1`,
        [myId]
      );

      // Aynı dilde (veya yoksa herhangi bir dilde) bekleyen GERÇEK başka bir oyuncu ara (özel arkadaş davetlerini ASLA kapma: player2_id IS NULL)
      let waitRes = await client.query(
        `SELECT * FROM public.duel_matches
         WHERE status = 'waiting' AND player2_id IS NULL AND player1_id <> $1 AND language = $2
         ORDER BY created_at ASC
         LIMIT 1
         FOR UPDATE SKIP LOCKED`,
        [myId, lang]
      );

      if (!waitRes.rows.length) {
        waitRes = await client.query(
          `SELECT * FROM public.duel_matches
           WHERE status = 'waiting' AND player2_id IS NULL AND player1_id <> $1
           ORDER BY created_at ASC
           LIMIT 1
           FOR UPDATE SKIP LOCKED`,
          [myId]
        );
      }

      if (waitRes.rows.length > 0) {
        const room = waitRes.rows[0];
        const upd = await client.query(
          `UPDATE public.duel_matches
           SET player2_id = $1, player2_name = $2, status = 'active', updated_at = NOW()
           WHERE id = $3
           RETURNING *`,
          [myId, myName, room.id]
        );
        return { matched: true, match: upd.rows[0] };
      }

      // Kimse beklemiyorsa yeni 'waiting' odası oluştur
      const seed = Math.floor(1000 + Math.random() * 90000);
      const ins = await client.query(
        `INSERT INTO public.duel_matches
           (language, is_timed, status, player1_id, player1_name, question_seed)
         VALUES ($1, $2, 'waiting', $3, $4, $5)
         RETURNING *`,
        [lang, isTimed, myId, myName, seed]
      );
      return { matched: false, match: ins.rows[0] };
    });

    return res.json({
      success: true,
      matched: outcome.matched,
      match: decorateDuelMatch(outcome.match),
      server_now: Date.now(),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/duels/:matchId/status — Canlı eşleşme ve rakip skoru kontrolü
 */
router.get('/duels/:matchId/status', authenticateToken, async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ error: 'Gecersiz mac ID.' });
    }
    const { rows } = await query('SELECT * FROM public.duel_matches WHERE id = $1 LIMIT 1', [matchId]);
    const match = rows[0];
    if (!match) {
      return res.status(404).json({ error: 'Duello odasi bulunamadi.' });
    }
    const isParticipant =
      Number(match.player1_id) === Number(req.user.id) ||
      Number(match.player2_id) === Number(req.user.id);
    if (!isParticipant) {
      return res.status(403).json({ error: 'Bu duello odasini goruntuleme yetkiniz yok.' });
    }
    return res.json({ success: true, match: decorateDuelMatch(match), server_now: Date.now() });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/duels/:matchId/score — Oyuncunun canlı skorunu günceller
 */
router.post('/duels/:matchId/score', authenticateToken, async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    const score = Math.max(0, Math.min(50, Number(req.body?.score || 0)));
    const finished = Boolean(req.body?.finished);
    const myId = req.user.id;

    const { rows } = await query('SELECT * FROM public.duel_matches WHERE id = $1 LIMIT 1', [matchId]);
    const match = rows[0];
    if (!match) return res.status(404).json({ error: 'Duello odasi bulunamadi.' });

    const isP1 = Number(match.player1_id) === Number(myId);
    const isP2 = Number(match.player2_id) === Number(myId);
    if (!isP1 && !isP2) {
      return res.status(403).json({ error: 'Bu duello odasinin oyuncusu degilsiniz.' });
    }

    const p1Score = isP1 ? score : Number(match.player1_score || 0);
    const p2Score = isP2 ? score : Number(match.player2_score || 0);
    const p1Done = isP1 ? (finished || match.player1_finished) : Boolean(match.player1_finished);
    const p2Done = isP2 ? (finished || match.player2_finished) : Boolean(match.player2_finished);

    let nextStatus = match.status;
    let winnerId = match.winner_id;
    if (p1Done && p2Done) {
      nextStatus = 'finished';
      if (p1Score > p2Score) winnerId = match.player1_id;
      else if (p2Score > p1Score) winnerId = match.player2_id;
      else winnerId = null; // Berabere
    }

    const upd = await query(
      `UPDATE public.duel_matches
       SET player1_score = $1, player2_score = $2,
           player1_finished = $3, player2_finished = $4,
           status = $5, winner_id = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [p1Score, p2Score, p1Done, p2Done, nextStatus, winnerId, matchId]
    );
    return res.json({ success: true, match: upd.rows[0] });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/duels/invite — Belirli bir arkadaşı çevrimiçi 1v1 düelloya davet et
 */
router.post('/duels/invite', authenticateToken, async (req, res, next) => {
  try {
    const targetUserId = Number(req.body?.targetUserId || req.body?.friendId);
    const lang = String(req.body?.language || 'html').trim().toLowerCase().slice(0, 24) || 'html';
    const isTimed = req.body?.isTimed !== undefined ? Boolean(req.body.isTimed) : true;
    const myId = req.user.id;
    const myName = req.user.username || 'Oyuncu';

    if (!Number.isInteger(targetUserId) || targetUserId <= 0 || targetUserId === Number(myId)) {
      return res.status(400).json({ error: 'Gecerli bir arkadas secin.' });
    }

    const peerRes = await query('SELECT id, username FROM public.users WHERE id = $1 LIMIT 1', [targetUserId]);
    const peer = peerRes.rows[0];
    if (!peer) return res.status(404).json({ error: 'Davet edilen kullanici bulunamadi.' });

    // Önceki bekleyen davetleri temizle
    await query(
      `UPDATE public.duel_matches SET status = 'cancelled', updated_at = NOW()
       WHERE status = 'waiting' AND player1_id = $1`,
      [myId]
    );

    const seed = Math.floor(1000 + Math.random() * 90000);
    const ins = await query(
      `INSERT INTO public.duel_matches
         (language, is_timed, status, player1_id, player1_name, player2_id, player2_name, question_seed)
       VALUES ($1, $2, 'waiting', $3, $4, $5, $6, $7)
       RETURNING *`,
      [lang, isTimed, myId, myName, peer.id, peer.username, seed]
    );

    return res.status(201).json({ success: true, match: ins.rows[0] });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/duels/invites/incoming — Bana gelen aktif 1v1 düello davetleri
 */
router.get('/duels/invites/incoming', authenticateToken, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT * FROM public.duel_matches
       WHERE status = 'waiting'
         AND player2_id = $1
         AND created_at >= NOW() - INTERVAL '3 minutes'
       ORDER BY created_at DESC
       LIMIT 5`,
      [req.user.id]
    );
    return res.json({ success: true, invites: rows });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/duels/:matchId/accept — Gelen düello davetini kabul et ve maçı başlat
 */
router.post('/duels/:matchId/accept', authenticateToken, async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    const { rows } = await query(
      `UPDATE public.duel_matches
       SET status = 'active', player2_name = $1, updated_at = NOW()
       WHERE id = $2 AND player2_id = $3 AND status = 'waiting'
       RETURNING *`,
      [req.user.username || 'Oyuncu', matchId, req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'Davet artik gecerli degil veya iptal edilmis.' });
    }
    return res.json({ success: true, match: decorateDuelMatch(rows[0]), server_now: Date.now() });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/duels/:matchId/decline — Gelen düello davetini reddet
 */
router.post('/duels/:matchId/decline', authenticateToken, async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    await query(
      `UPDATE public.duel_matches
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND (player2_id = $2 OR player1_id = $2) AND status = 'waiting'`,
      [matchId, req.user.id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/duels/:matchId/cancel — Bekleyen eşleşmeyi iptal et
 */
router.post('/duels/:matchId/cancel', authenticateToken, async (req, res, next) => {
  try {
    const matchId = Number(req.params.matchId);
    if (!Number.isInteger(matchId) || matchId <= 0) {
      return res.status(400).json({ error: 'Gecersiz mac ID.' });
    }
    await query(
      `UPDATE public.duel_matches
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND (player1_id = $2 OR player2_id = $2) AND status = 'waiting'`,
      [matchId, req.user.id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
