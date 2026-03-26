import type { MetadataRoute } from 'next';
import { makeUrl } from '@/lib/sitemap';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes = [
    '/',
    '/about',
    '/products',
    '/product',
    '/blog',
    '/projects',
    '/contact',
    '/sale',
    '/category',
    '/search',
    '/privacy-policy',
    '/terms-conditions',
    '/shipping-policy',
    '/return-policy',
    '/dealers',
  ];

  return staticRoutes.map((path) => ({
    url: makeUrl(path),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
