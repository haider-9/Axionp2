import 'server-only';

import dbConnect from '@/lib/db';
import { sanitizeRichText } from '@/lib/sanitizeRichText';
import Category from '@/models/Category';
import Product from '@/models/Products';
import Review from '@/models/Review';
import Sale from '@/models/Sale';

export function isProductSlug(slug: string) {
  return Boolean(slug && slug !== 'undefined' && slug !== 'null');
}

export async function readProductDetail(slug: string) {
  if (!isProductSlug(slug)) return null;
  await dbConnect();

  const { product, withoutCategory } = await Product.findOne({ slug })
    .populate({ path: 'category', model: Category, select: 'name slug', options: { strictPopulate: false } })
    .then((product) => ({ product, withoutCategory: false as const }))
    .catch(async (error: unknown) => {
      console.warn('Product category lookup failed:', error);
      return { product: await Product.findOne({ slug }), withoutCategory: true as const };
    });

  if (!product) return null;
  const data = product.toObject();
  const productId = String(data._id);
  const categorySlug = data.category && typeof data.category === 'object' && 'slug' in data.category
    ? String(data.category.slug)
    : null;
  const [sale, reviewStats] = await Promise.all([
    withoutCategory ? null : Sale.findOne({
      active: true,
      endsAt: { $gt: new Date() },
      $or: [{ productIds: productId }, ...(categorySlug ? [{ categorySlugs: categorySlug }] : [])],
    }).sort({ discountPercent: -1, endsAt: 1, createdAt: -1 }),
    Review.aggregate<{ dbReviewCount: number; dbTotalRating: number }>([
      { $match: { productId: { $in: [data._id, productId] } } },
      { $group: { _id: '$productId', dbReviewCount: { $sum: 1 }, dbTotalRating: { $sum: '$rating' } } },
    ]),
  ]);

  const initialRating = data.rating || 0;
  const initialCount = data.numReviews || 0;
  const stats = reviewStats[0];
  const numReviews = initialCount + (stats?.dbReviewCount ?? 0);
  const rating = stats && numReviews > 0
    ? Number(((initialRating * initialCount + stats.dbTotalRating) / numReviews).toFixed(1))
    : initialRating;

  return {
    data: {
      ...data,
      description: sanitizeRichText(data.description ?? ''),
      rating,
      numReviews,
      inStock: data.inStock === undefined ? true : data.inStock,
      stock: data.stock ?? 0,
      ...(sale ? {
        discount: sale.discountPercent,
        saleInfo: {
          discountPercent: sale.discountPercent || 0,
          endsAt: sale.endsAt,
          saleName: sale.name,
          appliesToVariants: true,
        },
      } : withoutCategory ? {} : { saleInfo: data.saleInfo || null }),
    },
    warning: withoutCategory ? 'Fetched without category population due to error' : undefined,
  };
}
