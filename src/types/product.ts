export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface Product {
  _id: string;
  id: string;
  rating?: number;
  numReviews?: number;
  stock: number;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  inStock?: boolean;
  images: string[];
  slug: string;
  variants?: Array<{
    _id: string;
    name: string;
    type: 'color' | 'size' | 'text' | 'dropdown';
    required: boolean;
    options: Array<{
      _id: string;
      label: string;
      value: string;
      priceModifier: number;
      stock: number;
      type: 'color' | 'size' | 'text' | 'dropdown';
      image?: string;
      sku?: string;
      subVariants?: Array<{
        _id: string;
        name: string;
        type: 'color' | 'text' | 'size' | 'dropdown';
        required: boolean;
        options: Array<{
          _id: string;
          label: string;
          value: string;
          priceModifier: number;
          stock: number;
          type: 'color' | 'size' | 'text' | 'dropdown';
          sku?: string;
          specifications: Array<{ name: string; value: string }>;
        }>;
      }>;
      customProperties?: Record<string, unknown>;
      specifications: Array<{ name: string; value: string }>;
    }>;
  }>;
  saleInfo?: {
    discountPercent: number;
    endsAt: string;
    saleName: string;
  };
}

export interface SaleData {
  _id: string;
  name: string;
  categorySlugs: string[];
  productIds: string[];
  endsAt: string;
  discountPercent: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Filters {
  selectedCategory: string;
  selectedSubcategory: string;
  priceBucket: string;
  sortBy: string;
}
