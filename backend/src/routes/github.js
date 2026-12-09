const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const SAFE_SLUG_RE = /^[A-Za-z0-9_.-]{1,100}$/;
const SAFE_REF_RE = /^[A-Za-z0-9_.\-/]{1,120}$/;

function sanitizeRepoPath(rawPath) {
  const clean = String(rawPath || '')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  if (!clean) return '';
  if (clean.includes('..') || clean.includes('\\') || clean.includes('\0')) {
    const err = new Error('Gecersiz dosya yolu (path).');
    err.statusCode = 400;
    throw err;
  }
  return clean
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

/**
 * GET /api/github/proxy?owner=&repo=&path=&type=contents|commits|tree&ref=&per_page=
 * Sunucu tarafindaki GITHUB_TOKEN ile GitHub API isteklerini proksiler (token asla disa sizdirilmaz).
 */
router.get('/github/proxy', authenticateToken, async (req, res, next) => {
  try {
    const owner = String(req.query.owner || '').trim();
    const repo = String(req.query.repo || '').trim();
    const type = String(req.query.type || 'contents').trim().toLowerCase();
    const ref = req.query.ref ? String(req.query.ref).trim() : '';
    const perPage = Math.min(100, Math.max(1, Number(req.query.per_page || 20)));

    if (!SAFE_SLUG_RE.test(owner) || !SAFE_SLUG_RE.test(repo)) {
      return res.status(400).json({ error: 'Gecerli owner ve repo parametreleri zorunludur.' });
    }
    if (!['contents', 'commits', 'tree'].includes(type)) {
      return res.status(400).json({
        error: "type parametresi 'contents', 'commits' veya 'tree' olmalidir.",
      });
    }
    if (ref && !SAFE_REF_RE.test(ref)) {
      return res.status(400).json({ error: 'Gecersiz ref/branch adi.' });
    }

    const encodedPath = sanitizeRepoPath(req.query.path);
    const baseRepoUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

    let targetUrl = '';
    if (type === 'contents') {
      targetUrl = encodedPath
        ? `${baseRepoUrl}/contents/${encodedPath}`
        : `${baseRepoUrl}/contents`;
      if (ref) targetUrl += `?ref=${encodeURIComponent(ref)}`;
    } else if (type === 'commits') {
      const qs = new URLSearchParams({ per_page: String(perPage) });
      if (encodedPath) qs.set('path', decodeURIComponent(encodedPath));
      if (ref) qs.set('sha', ref);
      targetUrl = `${baseRepoUrl}/commits?${qs.toString()}`;
    } else {
      // type === 'tree'
      const treeRef = ref || 'HEAD';
      targetUrl = `${baseRepoUrl}/git/trees/${encodeURIComponent(treeRef)}?recursive=1`;
    }

    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'COD-Plus-2026-Backend',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    const ghToken = (process.env.GITHUB_TOKEN || '').trim();
    if (ghToken) {
      headers.Authorization = `Bearer ${ghToken}`;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    let ghResp;
    try {
      ghResp = await fetch(targetUrl, { headers, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }

    const rawBody = await ghResp.text();
    let parsedBody;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch (_) {
      parsedBody = { message: rawBody };
    }

    if (!ghResp.ok) {
      return res.status(ghResp.status).json({
        error: parsedBody?.message || `GitHub API hatasi (${ghResp.status})`,
        status: ghResp.status,
      });
    }

    return res.json({
      ok: true,
      owner,
      repo,
      type,
      authenticated: Boolean(ghToken),
      rateLimitRemaining: ghResp.headers.get('x-ratelimit-remaining'),
      data: parsedBody,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
