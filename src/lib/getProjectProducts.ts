import 'server-only';

import Product from '@/models/Products';
import { parseProjectProductIds, type ProjectProductPreview } from './projectProducts';

export async function getProjectProducts(value: unknown): Promise<ProjectProductPreview[]> {
  const ids = parseProjectProductIds(value);
  if (!ids?.length) return [];

  const products = await Product.find({ _id: { $in: ids } }, { name: 1, slug: 1, images: { $slice: 1 } })
    .lean<ProjectProductPreview[]>();
  const byId = new Map(products.map((product) => {
    const id = String(product._id);
    return [id, { ...product, _id: id }];
  }));
  return ids.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });
}
