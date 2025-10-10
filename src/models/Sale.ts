import mongoose from 'mongoose';

const variantSaleInfoSchema = new mongoose.Schema({
  variantId: { type: String, required: true },
  optionId: { type: String, required: true },
  originalPrice: { type: Number, required: true },
  salePrice: { type: Number, required: true }
});

const saleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    categorySlugs: { type: [String], default: [] },
    productIds: { type: [String], default: [] },
    endsAt: { type: Date, required: true },
    discountPercent: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    appliesToVariants: { type: Boolean, default: true },
    variantSales: [variantSaleInfoSchema],
  },
  { timestamps: true }
);

export default mongoose.models.Sale || mongoose.model('Sale', saleSchema);
