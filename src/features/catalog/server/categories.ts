import 'server-only';

import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Products';

export async function listCatalogCategories() {
  await dbConnect();
  const categories = await Category.find({}).sort({ name: 1 });
  const counts = await Product.aggregate<{ _id: unknown; count: number }>([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countByCategory = new Map(counts.map(({ _id, count }) => [String(_id), count]));

  return categories.map((category) => ({
    ...category.toObject(),
    productCount: countByCategory.get(String(category._id)) ?? 0,
  }));
}
