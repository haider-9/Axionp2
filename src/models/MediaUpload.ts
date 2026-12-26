import mongoose from 'mongoose';

const rateSchema = new mongoose.Schema({
  _id: String,
  count: { type: Number, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

const pendingSchema = new mongoose.Schema({
  owner: { type: String, required: true },
  batch: { type: String, required: true },
  publicId: { type: String, required: true, unique: true },
  url: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: true },
});
pendingSchema.index({ owner: 1, batch: 1 });

export const UploadRate = mongoose.models.UploadRate || mongoose.model('UploadRate', rateSchema);
export const PendingUpload = mongoose.models.PendingUpload || mongoose.model('PendingUpload', pendingSchema);
