import type { MetadataRoute } from 'next';

const siteUrl = 'https://axionlights.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    // Point crawlers at the sitemap(s)
    sitemap: [
      `${siteUrl}/sitemap.xml`,
      `${siteUrl}/blog/sitemap.xml`,
      `${siteUrl}/product/sitemap.xml`,
      `${siteUrl}/projects/sitemap.xml`,
    ],
  };
}

