import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
    receiptCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'delivered', 'rejected'],
      default: 'pending',
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ['image/jpeg', 'image/png', 'image/webp'],
    },
    fileHash: {
      type: String,
      required: true,
    },
    reportCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    moderationReason: {
      type: String,
      default: null,
      maxlength: 240,
    },
  },
  {
    versionKey: false,
  }
);

// Compound indexes for atomic queue delivery, stats aggregation, and duplicate detection
imageSchema.index({ status: 1, uploadedAt: 1 });
imageSchema.index({ status: 1, deliveredAt: -1 });
imageSchema.index({ fileHash: 1, status: 1 });

const Image = mongoose.model('Image', imageSchema);

export default Image;
