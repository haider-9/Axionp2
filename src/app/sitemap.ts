import type { MetadataRoute } from 'next';
import { makeUrl, toSitemapDate } from '@/lib/sitemap';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';

export const revalidate = 3600; // regenerate every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Static routes — always present
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: makeUrl('/'), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: makeUrl('/about'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: makeUrl('/products'), lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: makeUrl('/product'), lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: makeUrl('/blog'), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: makeUrl('/projects'), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: makeUrl('/contact'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: makeUrl('/services'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: makeUrl('/sale'), lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: makeUrl('/category'), lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: makeUrl('/search'), lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
    { url: makeUrl('/privacy-policy'), lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/terms-conditions'), lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/shipping-policy'), lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/return-policy'), lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/dealers'), lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  // Dynamic category routes — fetched from DB
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const categories = await Category.find({}, { slug: 1, updatedAt: 1 }).lean();
    categoryRoutes = categories.map((cat) => ({
      url: makeUrl(`/category/${cat.slug}`),
      lastModified: toSitemapDate(cat.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));
  } catch (error) {
    console.error('[sitemap] Failed to fetch categories:', error);
    // Fail silently — static routes still served
  }

  return [...staticRoutes, ...categoryRoutes];
}
