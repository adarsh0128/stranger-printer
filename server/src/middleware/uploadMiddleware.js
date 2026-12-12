import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import sharp from 'sharp';
import { AppError } from './errorMiddleware.js';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MIN_DIMENSION_PX = 32;
const MAX_SOURCE_DIMENSION_PX = 12000;
const MAX_OUTPUT_DIMENSION_PX = 1600;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const SHARP_FORMAT_TO_MIME = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (!ALLOWED_MIME_TYPES.has(mime) || (ext && !ALLOWED_EXTENSIONS.has(ext))) {
      return cb(
        new AppError(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'Only JPG, JPEG, PNG, and WEBP images are supported.'
        )
      );
    }

    return cb(null, true);
  },
});

export const uploadSingleImage = upload.single('image');

/**
 * Inspects leading magic bytes to reject spoofed extensions or MIME headers.
 * @param {Buffer} buffer
 * @returns {'jpeg' | 'png' | 'webp' | null}
 */
export function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

/**
 * Validates actual binary image contents, strips EXIF/GPS metadata for privacy,
 * resizes oversized dimensions, and compresses the buffer before Cloudinary upload.
 */
export async function validateAndOptimizeImage(req, _res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      throw new AppError(400, 'MISSING_FILE', 'Please select an image to leave for a stranger.');
    }

    if (req.file.size > MAX_FILE_SIZE_BYTES || req.file.buffer.length > MAX_FILE_SIZE_BYTES) {
      throw new AppError(413, 'FILE_TOO_LARGE', 'Image exceeds the 10 MB maximum file size.');
    }

    const signature = detectImageSignature(req.file.buffer);
    if (!signature) {
      throw new AppError(
        415,
        'INVALID_IMAGE_SIGNATURE',
        'The uploaded file is not a valid JPG, PNG, or WEBP image.'
      );
    }

    let metadata;
    try {
      metadata = await sharp(req.file.buffer, { failOn: 'error', limitInputPixels: 144_000_000 }).metadata();
    } catch {
      throw new AppError(
        400,
        'CORRUPTED_IMAGE',
        'Could not decode the uploaded image. Please choose another picture.'
      );
    }

    if (!metadata?.format || !SHARP_FORMAT_TO_MIME[metadata.format]) {
      throw new AppError(
        415,
        'UNSUPPORTED_IMAGE_FORMAT',
        'Only JPG, JPEG, PNG, and WEBP images are supported.'
      );
    }

    const width = metadata.width || 0;
    const height = metadata.height || 0;

    if (width < MIN_DIMENSION_PX || height < MIN_DIMENSION_PX) {
      throw new AppError(
        400,
        'IMAGE_TOO_SMALL',
        `Image must be at least ${MIN_DIMENSION_PX}x${MIN_DIMENSION_PX} pixels.`
      );
    }

    if (width > MAX_SOURCE_DIMENSION_PX || height > MAX_SOURCE_DIMENSION_PX) {
      throw new AppError(
        400,
        'IMAGE_DIMENSIONS_TOO_LARGE',
        `Image dimensions cannot exceed ${MAX_SOURCE_DIMENSION_PX}x${MAX_SOURCE_DIMENSION_PX} pixels.`
      );
    }

    // Auto-orient and strip EXIF/IPTC/XMP metadata for complete anonymity
    let pipeline = sharp(req.file.buffer, { failOn: 'error' })
      .rotate()
      .resize({
        width: MAX_OUTPUT_DIMENSION_PX,
        height: MAX_OUTPUT_DIMENSION_PX,
        fit: 'inside',
        withoutEnlargement: true,
      });

    let normalizedMime = SHARP_FORMAT_TO_MIME[metadata.format];

    if (metadata.format === 'jpeg') {
      pipeline = pipeline.jpeg({ quality: 84, mozjpeg: true });
    } else if (metadata.format === 'png') {
      pipeline = pipeline.png({ compressionLevel: 9, palette: true });
    } else if (metadata.format === 'webp') {
      pipeline = pipeline.webp({ quality: 84 });
      normalizedMime = 'image/webp';
    }

    const optimizedBuffer = await pipeline.toBuffer();
    const originalHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');

    req.processedImage = {
      buffer: optimizedBuffer,
      mimeType: normalizedMime,
      fileSize: optimizedBuffer.length,
      fileHash: originalHash,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}
