export function getCategoryCanonical(slug: string, page: number, subcategory?: string) {
  const url = new URL(`/category/${encodeURIComponent(slug)}`, 'https://axionlights.com');
  if (subcategory && subcategory !== 'all') url.searchParams.set('subcategory', subcategory);
  if (page > 1) url.searchParams.set('page', String(page));
  return url.href;
}
