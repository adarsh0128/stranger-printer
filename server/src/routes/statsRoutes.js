import { Router } from 'express';
import { createStatsController } from '../controllers/statsController.js';

export function createStatsRoutes({ imageService, limiters, disableRateLimits = false } = {}) {
  const router = Router();
  const controller = createStatsController(imageService);
  const passThrough = (_req, _res, next) => next();

  const statsLimiter = disableRateLimits ? passThrough : limiters.statsLimiter;

  router.get('/stats', statsLimiter, controller.getStats);
  router.get('/health', controller.getHealth);

  return router;
}

export default createStatsRoutes;
