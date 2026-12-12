import multer from 'multer';

export class AppError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} code
   * @param {string} message
   */
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found.`,
    },
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        ok: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Image exceeds the 10 MB maximum file size.',
        },
      });
    }

    return res.status(400).json({
      ok: false,
      error: {
        code: 'UPLOAD_ERROR',
        message: err.message || 'Invalid file upload request.',
      },
    });
  }

  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({
      ok: false,
      error: {
        code: 'CORS_FORBIDDEN',
        message: 'Origin is not permitted to access this API.',
      },
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      ok: false,
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid image metadata.',
      },
    });
  }

  const isProd = process.env.NODE_ENV === 'production';
  console.error('[UnhandledError]', err);

  return res.status(500).json({
    ok: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: isProd ? 'An unexpected server error occurred.' : err?.message || 'Internal Server Error',
    },
  });
}
