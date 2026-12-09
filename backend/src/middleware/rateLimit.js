const rateLimit = require('express-rate-limit');

/**
 * Creates a standardized JSON rate-limiter middleware.
 */
function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: message || 'Cok fazla istek gonderildi. Lutfen biraz sonra tekrar deneyin.',
      });
    },
  });
}

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Cok fazla kimlik dogrulama istegi. Lutfen 15 dakika sonra tekrar deneyin.',
});

const aiLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'AI istek limiti asildi. Lutfen bir dakika bekleyip tekrar deneyin.',
});

const apiGeneralLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 180,
  message: 'Genel API hiz siniri asildi.',
});

module.exports = {
  authLimiter,
  aiLimiter,
  apiGeneralLimiter,
};
