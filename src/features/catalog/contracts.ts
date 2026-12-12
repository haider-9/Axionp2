import type { ProductCardPriceRange } from './pricing';

export interface CatalogProductCard {
  _id: string;
  name: string;
  slug: string;
  price: number;
  images?: string[];
  rating?: number;
  numReviews?: number;
  category?: { _id?: string; name?: string; slug?: string } | string | null;
  priceRange: ProductCardPriceRange;
}

export interface CatalogPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}
