import 'server-only';

import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Category, Product } from '@/types/product';
import { listCatalogCategories } from './categories';
import { listCatalogProducts } from './products';

const MAX_AGE_SECONDS = 3600;
const ITEMS_PER_PAGE = 12;
const emptyCatalog = { products: [], totalPages: 1, totalItems: 0 };

const cachedProducts = unstable_cache(async (
  category: string | undefined,
  subcategory: string | undefined,
  page: number,
) => {
  const params = new URLSearchParams({ page: String(page), limit: String(ITEMS_PER_PAGE) });
  if (category && category !== 'all') params.set('category', category);
  if (subcategory && subcategory !== 'all') params.set('subcategory', subcategory);

  const { body } = await listCatalogProducts(params);
  if (!body.success) throw new Error(body.error);

  return {
    // Preserve the JSON representation used by the API, including ObjectIds and dates.
    products: JSON.parse(JSON.stringify(body.data)) as Product[],
    totalPages: body.pagination?.totalPages || 1,
    totalItems: body.pagination?.totalItems || 0,
  };
}, ['storefront-catalog-products'], { revalidate: MAX_AGE_SECONDS });

const cachedCategories = unstable_cache(async () => (
  JSON.parse(JSON.stringify(await listCatalogCategories())) as Category[]
), ['storefront-catalog-categories'], { revalidate: MAX_AGE_SECONDS });

export const getStorefrontProducts = cache(async (
  category?: string,
  subcategory?: string,
  page = 1,
) => {
  try {
    return await cachedProducts(category, subcategory, page);
  } catch (error) {
    console.error('[getStorefrontProducts]', error);
    return emptyCatalog;
  }
});

export const getStorefrontCategories = cache(async () => {
  try {
    return await cachedCategories();
  } catch (error) {
    console.error('[getStorefrontCategories]', error);
    return [];
  }
});
