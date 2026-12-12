import defaultImageService from '../services/imageService.js';

export function createImageController(imageService = defaultImageService) {
  async function getNextImage(_req, res, next) {
    try {
      const image = await imageService.deliverNextRandomImage();

      if (!image) {
        return res.status(200).json({
          ok: true,
          available: false,
          data: null,
          message: 'No pictures are currently waiting in the spool.',
        });
      }

      return res.status(200).json({
        ok: true,
        available: true,
        data: image,
      });
    } catch (err) {
      return next(err);
    }
  }

  async function uploadImage(req, res, next) {
    try {
      const saved = await imageService.uploadNewImage(req.processedImage);

      return res.status(201).json({
        ok: true,
        data: saved,
        message: 'Your picture is now waiting for someone.',
      });
    } catch (err) {
      return next(err);
    }
  }

  async function reportImage(req, res, next) {
    try {
      const { receiptCode, reason } = req.body || {};
      await imageService.reportImage(receiptCode, reason);

      return res.status(200).json({
        ok: true,
        message: 'Picture flagged and removed from circulation.',
      });
    } catch (err) {
      return next(err);
    }
  }

  return {
    getNextImage,
    uploadImage,
    reportImage,
  };
}

export default createImageController();
