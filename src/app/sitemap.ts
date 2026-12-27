import type { MetadataRoute } from 'next';
import { makeUrl, toSitemapDate } from '@/lib/sitemap';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import { isIndexableService } from '@/lib/services';
import { getPublishedServices } from '@/lib/servicesServer';

export const revalidate = 3600; // regenerate every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static routes — always present
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: makeUrl('/'), changeFrequency: 'daily', priority: 1 },
    { url: makeUrl('/about'), changeFrequency: 'monthly', priority: 0.6 },
    { url: makeUrl('/products'), changeFrequency: 'daily', priority: 0.9 },
    { url: makeUrl('/blog'), changeFrequency: 'weekly', priority: 0.8 },
    { url: makeUrl('/projects'), changeFrequency: 'weekly', priority: 0.8 },
    { url: makeUrl('/contact'), changeFrequency: 'monthly', priority: 0.6 },
    { url: makeUrl('/services'), changeFrequency: 'monthly', priority: 0.6 },
    { url: makeUrl('/sale'), changeFrequency: 'daily', priority: 0.8 },
    { url: makeUrl('/category'), changeFrequency: 'weekly', priority: 0.7 },
    { url: makeUrl('/privacy-policy'), changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/terms-conditions'), changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/shipping-policy'), changeFrequency: 'yearly', priority: 0.3 },
    { url: makeUrl('/dealers'), changeFrequency: 'monthly', priority: 0.5 },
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

  const services = await getPublishedServices().catch(error => {
    console.error('[sitemap] Failed to fetch services:', error);
    return [];
  });
  const serviceRoutes: MetadataRoute.Sitemap = services.filter(isIndexableService).map((service) => ({
    url: makeUrl(`/services/${encodeURIComponent(service.slug)}`),
    lastModified: toSitemapDate(service.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...serviceRoutes];
}
