const jwt = require('jsonwebtoken');

const JWT_SECRET =
  process.env.JWT_SECRET || 'codplus_2026_dev_fallback_secret_change_in_env';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Signs a JWT payload for an authenticated user.
 */
function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role || 'ogrenci',
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Extracts and verifies a Bearer JWT token from Authorization header.
 */
function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

/**
 * Middleware: requires a valid JWT Bearer token.
 */
function authenticateToken(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res
      .status(401)
      .json({ error: 'Yetkilendirme basarisiz: Bearer token gerekli.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res
      .status(401)
      .json({ error: 'Gecersiz veya suresi dolmus oturum tokeni.' });
  }
}

/**
 * Middleware: attaches req.user when a valid Bearer token is sent, otherwise continues as anonymous.
 */
function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();
  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch (_) {
    // Ignore invalid optional token
  }
  return next();
}

/**
 * Middleware factory: restricts access to users with one of the allowed roles.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Oturum dogrulanamadi.' });
    }
    const role = (req.user.role || '').toLowerCase();
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({
        error: `Bu islem icin yetkiniz yok. Gerekli rol: ${allowedRoles.join(' veya ')}`,
      });
    }
    return next();
  };
}

/**
 * Middleware: accepts either a valid JWT OR an AI service key header for Render AI bridge routes.
 */
function authenticateUserOrAiService(req, res, next) {
  const configuredServiceKey = (process.env.AI_SERVICE_KEY || '').trim();
  const providedKey = (req.headers['x-ai-service-key'] || '').trim();
  if (configuredServiceKey && providedKey && providedKey === configuredServiceKey) {
    req.isAiService = true;
    return next();
  }
  return authenticateToken(req, res, next);
}

module.exports = {
  signToken,
  authenticateToken,
  optionalAuth,
  requireRole,
  authenticateUserOrAiService,
};
