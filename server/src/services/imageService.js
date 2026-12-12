import crypto from 'node:crypto';
import Image from '../models/Image.js';
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from '../config/cloudinary.js';
import { AppError } from '../middleware/errorMiddleware.js';

const MAX_RANDOM_CLAIM_ATTEMPTS = 5;

function generateReceiptCode() {
  return `PX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function toPublicImageDTO(doc) {
  return {
    receiptCode: doc.receiptCode,
    imageUrl: doc.imageUrl,
    uploadedAt: doc.uploadedAt,
    deliveredAt: doc.deliveredAt,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
  };
}

/**
 * Factory allowing dependency injection of storage adapter for testing.
 */
export function createImageService({
  uploadFn = uploadBufferToCloudinary,
  deleteFn = deleteFromCloudinary,
} = {}) {
  /**
   * Atomically claims one random pending image and transitions it to `delivered`.
   * Retries random sampling up to 5 times under contention, then falls back to an
   * atomic FIFO claim so simultaneous requests can never receive the same image.
   */
  async function deliverNextRandomImage() {
    for (let attempt = 0; attempt < MAX_RANDOM_CLAIM_ATTEMPTS; attempt += 1) {
      const [candidate] = await Image.aggregate([
        { $match: { status: 'pending' } },
        { $sample: { size: 1 } },
        { $project: { _id: 1 } },
      ]);

      if (!candidate) {
        return null;
      }

      const claimed = await Image.findOneAndUpdate(
        { _id: candidate._id, status: 'pending' },
        { $set: { status: 'delivered', deliveredAt: new Date() } },
        { new: true }
      );

      if (claimed) {
        return toPublicImageDTO(claimed);
      }
    }

    // Fallback atomic claim if random candidates collided under high concurrency
    const fallbackClaimed = await Image.findOneAndUpdate(
      { status: 'pending' },
      { $set: { status: 'delivered', deliveredAt: new Date() } },
      { sort: { uploadedAt: 1 }, new: true }
    );

    return fallbackClaimed ? toPublicImageDTO(fallbackClaimed) : null;
  }

  /**
   * Validates uniqueness, uploads the optimized buffer to Cloudinary,
   * and saves queue metadata in MongoDB.
   */
  async function uploadNewImage({ buffer, mimeType, fileSize, fileHash }) {
    const existingDuplicate = await Image.findOne({
      fileHash,
      status: { $in: ['pending', 'rejected'] },
    })
      .select('_id status')
      .lean();

    if (existingDuplicate) {
      if (existingDuplicate.status === 'rejected') {
        throw new AppError(
          422,
          'IMAGE_REJECTED',
          'This picture cannot be accepted into the exchange queue.'
        );
      }
      throw new AppError(
        409,
        'DUPLICATE_IMAGE',
        'This exact picture is already waiting in the queue for a stranger.'
      );
    }

    const uploaded = await uploadFn(buffer, { mimeType });

    if (uploaded.moderatedRejected) {
      await deleteFn(uploaded.publicId).catch(() => {});
      throw new AppError(
        422,
        'MODERATION_REJECTED',
        'The uploaded picture did not pass automated content safety checks.'
      );
    }

    let createdDoc;
    try {
      createdDoc = await Image.create({
        imageUrl: uploaded.imageUrl,
        publicId: uploaded.publicId,
        receiptCode: generateReceiptCode(),
        status: 'pending',
        uploadedAt: new Date(),
        deliveredAt: null,
        fileSize,
        mimeType,
        fileHash,
      });
    } catch (dbErr) {
      await deleteFn(uploaded.publicId).catch(() => {});
      throw dbErr;
    }

    return {
      receiptCode: createdDoc.receiptCode,
      status: createdDoc.status,
      uploadedAt: createdDoc.uploadedAt,
      mimeType: createdDoc.mimeType,
      fileSize: createdDoc.fileSize,
    };
  }

  /**
   * Flags a delivered image as rejected/reported via its public receiptCode.
   */
  async function reportImage(receiptCode, reason = 'user_reported') {
    if (!receiptCode || typeof receiptCode !== 'string') {
      throw new AppError(400, 'INVALID_RECEIPT_CODE', 'A valid receipt code is required.');
    }

    const cleanReason = String(reason || 'user_reported').slice(0, 240);
    const updated = await Image.findOneAndUpdate(
      { receiptCode: receiptCode.trim() },
      {
        $inc: { reportCount: 1 },
        $set: {
          status: 'rejected',
          moderationReason: cleanReason,
        },
      },
      { new: true }
    );

    if (!updated) {
      throw new AppError(404, 'IMAGE_NOT_FOUND', 'No picture matches that receipt code.');
    }

    // Best-effort cleanup in Cloudinary so reported content is not retained
    await deleteFn(updated.publicId).catch(() => {});

    return {
      receiptCode: updated.receiptCode,
      status: updated.status,
    };
  }

  /**
   * Computes live queue & exchange statistics from MongoDB.
   */
  async function getExchangeStats() {
    const [totalUploaded, totalDelivered, pendingCount] = await Promise.all([
      Image.countDocuments({ status: { $ne: 'rejected' } }),
      Image.countDocuments({ status: 'delivered' }),
      Image.countDocuments({ status: 'pending' }),
    ]);

    return {
      totalUploaded,
      totalDelivered,
      totalExchanged: totalDelivered,
      pendingCount,
    };
  }

  return {
    deliverNextRandomImage,
    uploadNewImage,
    reportImage,
    getExchangeStats,
  };
}

export default createImageService();
