import { v2 as cloudinary } from 'cloudinary';

let configured = false;

export function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    configured = false;
    return false;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  configured = true;
  return true;
}

export function isCloudinaryConfigured() {
  return configured;
}

/**
 * Streams an optimized image buffer directly to Cloudinary without touching disk.
 * @param {Buffer} buffer
 * @param {{ mimeType: string }} options
 * @returns {Promise<{ imageUrl: string, publicId: string, moderatedRejected: boolean }>}
 */
export function uploadBufferToCloudinary(buffer, { mimeType } = {}) {
  if (!configured && !configureCloudinary()) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.');
  }

  const folder = process.env.CLOUDINARY_FOLDER || 'stranger-printer';
  const moderation = process.env.CLOUDINARY_MODERATION?.trim();

  const uploadOptions = {
    folder,
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    unique_filename: true,
    overwrite: false,
    transformation: [{ quality: 'auto:good', fetch_format: 'auto' }],
  };

  if (moderation) {
    uploadOptions.moderation = moderation;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) {
        return reject(error);
      }

      if (!result?.secure_url || !result?.public_id) {
        return reject(new Error('Cloudinary upload returned an incomplete response.'));
      }

      const modStatus = Array.isArray(result.moderation)
        ? result.moderation[0]?.status
        : null;

      resolve({
        imageUrl: result.secure_url,
        publicId: result.public_id,
        moderatedRejected: modStatus === 'rejected',
      });
    });

    stream.end(buffer);
  });
}

/**
 * Deletes an image from Cloudinary by publicId.
 * @param {string} publicId
 */
export async function deleteFromCloudinary(publicId) {
  if (!publicId || (!configured && !configureCloudinary())) {
    return null;
  }
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
