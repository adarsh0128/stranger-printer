import mongoose from 'mongoose';
import defaultImageService from '../services/imageService.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';

export function createStatsController(imageService = defaultImageService) {
  async function getStats(_req, res, next) {
    try {
      const stats = await imageService.getExchangeStats();

      return res.status(200).json({
        ok: true,
        data: stats,
      });
    } catch (err) {
      return next(err);
    }
  }

  async function getHealth(_req, res) {
    const dbReady = mongoose.connection.readyState === 1;

    return res.status(dbReady ? 200 : 503).json({
      ok: dbReady,
      status: dbReady ? 'healthy' : 'degraded',
      service: 'stranger-printer-api',
      database: dbReady ? 'connected' : 'disconnected',
      cloudinaryConfigured: isCloudinaryConfigured(),
      timestamp: new Date().toISOString(),
    });
  }

  return {
    getStats,
    getHealth,
  };
}

export default createStatsController();
