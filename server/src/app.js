import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import defaultImageService from './services/imageService.js';
import { createRateLimiters } from './middleware/rateLimiter.js';
import { createImageRoutes } from './routes/imageRoutes.js';
import { createStatsRoutes } from './routes/statsRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

function parseAllowedOrigins() {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createApp({
  imageService = defaultImageService,
  disableRateLimits = false,
} = {}) {
  const app = express();
  const allowedOrigins = parseAllowedOrigins();
  const limiters = createRateLimiters();

  // Required behind Render / Vercel reverse proxies for accurate rate-limiting
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const host = req.header('Host');
      const sameOrigin = origin && host && (origin === `http://${host}` || origin === `https://${host}`);

      if (!origin || sameOrigin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'OPTIONS'],
          allowedHeaders: ['Content-Type'],
        });
      }

      return callback(new Error('Origin not allowed by CORS'));
    })
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/', (_req, res) => {
    res.status(200).json({
      ok: true,
      name: 'Stranger Printer API',
      model: 'PX-58 THERMAL',
      health: '/api/health',
    });
  });

  app.use(
    '/api/images',
    createImageRoutes({ imageService, limiters, disableRateLimits })
  );
  app.use('/api', createStatsRoutes({ imageService, limiters, disableRateLimits }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
