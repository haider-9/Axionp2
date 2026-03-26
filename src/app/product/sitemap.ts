import type { MetadataRoute } from 'next';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import { makeUrl, toSitemapDate } from '@/lib/sitemap';

type ProductSitemapDoc = {
  slug: string;
  updatedAt?: Date;
  createdAt?: Date;
};

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await dbConnect();

  // Only need slug and timestamps for SEO URLs
  const products = await Product.find(
    {},
    { slug: 1, updatedAt: 1, createdAt: 1, _id: 0 },
  )
    .sort({ createdAt: -1 })
    .lean<ProductSitemapDoc[]>();

  return products
    .filter((p) => Boolean(p.slug))
    .map((product) => ({
      url: makeUrl(`/product/${product.slug}`),
      lastModified: toSitemapDate(product.updatedAt || product.createdAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
}
