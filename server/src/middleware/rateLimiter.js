import rateLimit from 'express-rate-limit';

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function createRateLimiters() {
  const windowMs = parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000);
  const nextMax = parsePositiveInt(process.env.RATE_LIMIT_NEXT_MAX, 40);
  const uploadMax = parsePositiveInt(process.env.RATE_LIMIT_UPLOAD_MAX, 15);

  const buildHandler = (message) => (_req, res) => {
    res.status(429).json({
      ok: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message,
      },
    });
  };

  const nextImageLimiter = rateLimit({
    windowMs,
    max: nextMax,
    standardHeaders: true,
    legacyHeaders: false,
    handler: buildHandler('Too many picture requests. Please pause for a few minutes before printing again.'),
  });

  const uploadLimiter = rateLimit({
    windowMs,
    max: uploadMax,
    standardHeaders: true,
    legacyHeaders: false,
    handler: buildHandler('Too many uploads from this connection. Please wait a few minutes before leaving another picture.'),
  });

  const reportLimiter = rateLimit({
    windowMs,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: buildHandler('Too many report requests. Please try again later.'),
  });

  const statsLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    handler: buildHandler('Too many status requests.'),
  });

  return {
    nextImageLimiter,
    uploadLimiter,
    reportLimiter,
    statsLimiter,
  };
}
