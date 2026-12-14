import type { MetadataRoute } from 'next';

export function getSiteUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (!baseUrl) {
    if (process.env.NODE_ENV !== 'production') return 'http://localhost:3000';
    throw new Error('Set NEXT_PUBLIC_BASE_URL to the public origin for this deployment.');
  }

  const url = new URL(baseUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('NEXT_PUBLIC_BASE_URL must be an HTTP or HTTPS origin without credentials.');
  }
  return url.origin;
}

export function toSitemapDate(value?: string | Date | null) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function makeUrl(path: string) {
  return `${getSiteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

export type SitemapEntry = MetadataRoute.Sitemap[number];
