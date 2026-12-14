export const MAX_PROJECT_PRODUCTS = 100;
export const MAX_PROJECT_PRODUCT_TITLE_LENGTH = 120;

export interface ProjectProductPreview {
  _id: string;
  name: string;
  slug: string;
  images?: string[];
  displayTitle?: string;
}

export function parseProjectProductIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > MAX_PROJECT_PRODUCTS) return null;
  if (!value.every((id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id))) return null;
  return [...new Set(value.map((id) => id.toLowerCase()))];
}

export function parseProjectProductTitles(value: unknown, ids: string[]): Record<string, string> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  const selectedIds = new Set(ids);
  const titles: Record<string, string> = {};
  for (const [id, title] of Object.entries(value)) {
    const productId = id.toLowerCase();
    if (!selectedIds.has(productId) || typeof title !== 'string') return null;
    const trimmed = title.trim();
    if (trimmed.length > MAX_PROJECT_PRODUCT_TITLE_LENGTH) return null;
    if (trimmed) titles[productId] = trimmed;
  }

  return titles;
}
