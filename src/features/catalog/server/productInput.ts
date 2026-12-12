// Simplified type definitions to avoid deep type instantiation
interface SimpleVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  subVariants?: SimpleSubVariant[];
  customProperties?: Record<string, unknown>;
  specifications: { name: string; value: string }[];
}

interface SimpleSubVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required: boolean;
  options: SimpleSubVariantOption[];
}

interface SimpleSubVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  subSubVariants?: SimpleSubSubVariant[];
  customProperties?: Record<string, unknown>;
  specifications: { name: string; value: string }[];
}
interface SimpleSubSubVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required: boolean;
  options: SimpleSubSubVariantOption[];
}

interface SimpleSubSubVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  customProperties?: Record<string, unknown>;
  specifications: { name: string; value: string }[];
}

export interface SimpleVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required: boolean;
  options: SimpleVariantOption[];
}
