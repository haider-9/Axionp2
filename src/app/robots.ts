import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/sitemap';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          // Admin pages — never index
          '/admin/',
          '/dashboard',
          // Auth pages — no SEO value
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
          // User-specific private pages
          '/profile/',
          // Order flow — user-specific, session-dependent
          '/order/',
          // Internal API routes
          '/api/',
          // Category/project create forms (admin-only)
          '/category/new',
          '/projects/new',
        ],
      },
    ],
    sitemap: [
      `${siteUrl}/sitemap.xml`,
      `${siteUrl}/blog/sitemap.xml`,
      `${siteUrl}/product/sitemap.xml`,
      `${siteUrl}/projects/sitemap.xml`,
    ],
  };
}
