import { Router } from 'express';
import { createImageController } from '../controllers/imageController.js';
import {
  uploadSingleImage,
  validateAndOptimizeImage,
} from '../middleware/uploadMiddleware.js';

export function createImageRoutes({ imageService, limiters, disableRateLimits = false } = {}) {
  const router = Router();
  const controller = createImageController(imageService);
  const passThrough = (_req, _res, next) => next();

  const nextLimiter = disableRateLimits ? passThrough : limiters.nextImageLimiter;
  const uploadLimiter = disableRateLimits ? passThrough : limiters.uploadLimiter;
  const reportLimiter = disableRateLimits ? passThrough : limiters.reportLimiter;

  router.get('/next', nextLimiter, controller.getNextImage);
  router.post(
    '/upload',
    uploadLimiter,
    uploadSingleImage,
    validateAndOptimizeImage,
    controller.uploadImage
  );
  router.post('/report', reportLimiter, controller.reportImage);

  return router;
}

export default createImageRoutes;
