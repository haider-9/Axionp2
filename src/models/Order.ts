import mongoose from 'mongoose';
import { nanoid } from 'nanoid';

const orderSchema = new mongoose.Schema(
  {
    orderId: { 
      type: String, 
      required: true, 
      unique: true,
      default: function() {
        return `ORD_${nanoid(8).toUpperCase()}`;
      }
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    checkoutKey: { type: String, select: false },
    inventoryReserved: { type: Boolean, default: false },
    customerEmail: { type: String, required: false },
    orderItems: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        quantity: { type: Number, required: true },
        color: { type: String, required: false },
        size: { type: String, required: false },
        image: { type: String, required: true },
        price: { type: Number, required: true },
        addons: [{
          addonName: String,
          optionLabel: String,
          quantity: Number,
        }],
        // Optional sale metadata per item
        saleName: { type: String, required: false },
        salePercent: { type: Number, required: false },
        product: {
          type: String,
          required: true,
        },
        // Enhanced variant information for stock restoration with sub and subsub variants
        variants: [
          {
            variantName: { type: String, required: true }, // e.g., "Color", "Size"
            optionValue: { type: String, required: true }, // e.g., "Red", "Large"
            optionLabel: { type: String, required: false }, // e.g., "Red", "Large"
            optionDetails: {
              priceModifier: { type: Number, required: false, default: 0 },
              sku: { type: String, required: false },
              customProperties: { type: Object, required: false },
            },
            subVariants: [
              {
                subVariantName: { type: String, required: false },
                optionValue: { type: String, required: false },
                optionLabel: { type: String, required: false },
                optionDetails: {
                  priceModifier: { type: Number, required: false, default: 0 },
                  sku: { type: String, required: false },
                  customProperties: { type: Object, required: false },
                },
                subSubVariants: [
                  {
                    subSubVariantName: { type: String, required: false },
                    optionValue: { type: String, required: false },
                    optionLabel: { type: String, required: false },
                    optionDetails: {
                      priceModifier: { type: Number, required: false, default: 0 },
                      sku: { type: String, required: false },
                      customProperties: { type: Object, required: false },
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: false, default: 'Pakistan' },
      phone: { type: String, required: false },
    },
    paymentMethod: { type: String, required: true },
    paymentResult: {
      id: String,
      status: String,
      update_time: String,
      email_address: String,
    },
    itemsPrice: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String, required: false },
    couponId: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon', required: false },
    shippingPrice: { type: Number, required: true },
    taxPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    isPaid: { type: Boolean, default: false },
    isConfirmed: { type: Boolean, default: false },
    isShipped: { type: Boolean, default: false },
    isDelivered: { type: Boolean, default: false },
    isCancelled: { type: Boolean, default: false },
    paidAt: Date,
    confirmedAt: Date,
    shippedAt: Date,
    deliveredAt: Date,
    cancelledAt: Date,
    cancellationReason: String,
    refund: {
      amount: Number,
      reason: String,
      processedAt: Date,
      status: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
    },
    shipping: {
      trackingNumber: String,
      carrier: String,
      updatedAt: Date,
    },
  },
  { timestamps: true },
);

// Pre-save hook to ensure orderId is always set
orderSchema.pre('save', function(next) {
  if (!this.orderId) {
    this.orderId = `ORD_${nanoid(8).toUpperCase()}`;
  }
  next();
});

// Add index for better query performance
orderSchema.index({ user: 1 });
orderSchema.index(
  { user: 1, checkoutKey: 1 },
  { unique: true, partialFilterExpression: { checkoutKey: { $type: 'string' } } },
);
orderSchema.index({ createdAt: -1 });
orderSchema.index({ isPaid: 1, isDelivered: 1, isCancelled: 1 });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);