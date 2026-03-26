import type { MetadataRoute } from 'next';

const FALLBACK_SITE_URL = 'https://axionlights.com';

export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    FALLBACK_SITE_URL;

  return raw.replace(/\/+$/, '');
}

export function toSitemapDate(value?: string | Date | null) {
  if (!value) return new Date();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function makeUrl(path: string) {
  return `${getSiteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

export type SitemapEntry = MetadataRoute.Sitemap[number];
