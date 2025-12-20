import mongoose, { Document, Schema } from 'mongoose';

export interface ICoupon extends Document {
  code: string;
  discountPercent: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  applicationType: 'all' | 'categories' | 'products';
  categories: string[]; // category slugs
  products: string[]; // product IDs
  expiresAt: Date;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  // Virtual properties
  isExpired: boolean;
  isUsageLimitReached: boolean;
  isValid: boolean;
}

const CouponSchema = new Schema<ICoupon>({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  discountPercent: {
    type: Number,
    required: true,
    min: 1,
    max: 100
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    default: 'percentage'
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0
  },
  applicationType: {
    type: String,
    enum: ['all', 'categories', 'products'],
    default: 'all'
  },
  categories: [{
    type: String,
    trim: true
  }],
  products: [{
    type: String,
    trim: true
  }],
  expiresAt: {
    type: Date,
    required: true
  },
  usageLimit: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  usedCount: {
    type: Number,
    default: 0,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
CouponSchema.index({ code: 1 });
CouponSchema.index({ expiresAt: 1 });
CouponSchema.index({ isActive: 1 });

// Virtual to check if coupon is expired
CouponSchema.virtual('isExpired').get(function() {
  return new Date() > this.expiresAt;
});

// Virtual to check if coupon usage limit is reached
CouponSchema.virtual('isUsageLimitReached').get(function() {
  return this.usedCount >= this.usageLimit;
});

// Virtual to check if coupon is valid
CouponSchema.virtual('isValid').get(function() {
  return this.isActive && !this.isExpired && !this.isUsageLimitReached;
});

const Coupon = mongoose.models.Coupon || mongoose.model<ICoupon>('Coupon', CouponSchema);

export default Coupon;