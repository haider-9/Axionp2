'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import ProductCard from '@/components/ProductCard';

// Dynamic import for QuickView - only loads when user clicks Quick View button
const QuickView = dynamic(() => import('@/components/QuickView'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
        <p className="text-sm text-gray-600 mt-4">Loading...</p>
      </div>
    </div>
  )
});

interface ProductVariant {
  name: string;
  type: 'color' | 'text' | 'size' | 'dropdown';
  required: boolean;
  options: Array<{
    label: string;
    value: string;
    priceModifier: number;
    stock: number;
    specifications: Array<{ name: string; value: string }>;
    _id: string;
    image?: string;
    type: 'color' | 'text' | 'size' | 'dropdown';
  }>;
  _id: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  slug: string;
  featured?: boolean;
  discount?: number;
  rating: number;
  category?: {
    name: string;
    slug: string;
  } | null;
  variants?: ProductVariant[];
  inStock?: boolean;
  stock?: number;
  numReviews: number;
  colors: string[];
  sizes: string[];
}

type SaleMap = Record<string, { percent: number; endsAt: string; saleId: string }>;

interface OnSaleClientProps {
  products: Product[];
  saleMap: SaleMap;
}

const OnSaleClient: React.FC<OnSaleClientProps> = ({ products, saleMap }) => {
  const [quickViewProduct, setQuickViewProduct] = useState<{
    slug: string;
    _id: string;
    name: string;
    price: number;
    description?: string;
    images: string[];
    category?: {
      name: string;
      slug?: string;
    };
    inStock: boolean;
    stock?: number;
    rating: number;
    numReviews: number;
    variants?: ProductVariant[];
    saleInfo?: {
      discountPercent: number;
      endsAt: string;
      saleName: string;
    };
    featured?: boolean;
    discount?: number;
  } | null>(null);

  // Transform product for QuickView
  const transformProductForQuickView = (
    product: Product,
    saleInfo?: { percent: number; endsAt: string; saleId: string },
  ) => ({
    slug: product.slug,
    _id: product._id,
    name: product.name,
    price: product.price,
    description: product.description,
    images: product.images || [],
    category: product.category
      ? {
          name: product.category.name,
          slug: product.category.slug,
        }
      : undefined,
    inStock: product.inStock !== undefined ? product.inStock : true,
    stock: product.stock,
    rating: product.rating,
    numReviews: product.numReviews || 0,
    variants: product.variants?.map(variant => ({
      ...variant,
      options: variant.options.map(option => ({
        ...option,
        type: variant.type,
      }))
    })),
    saleInfo: saleInfo
      ? {
          discountPercent: saleInfo.percent,
          endsAt: saleInfo.endsAt,
          saleName: 'Sale',
        }
      : undefined,
    featured: product.featured,
    discount: saleInfo?.percent,
  });

  return (
    <>
      <div className="grid mb-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const mapping = saleMap[product._id];
          const discount = mapping?.percent || 0;

          return (
            <ProductCard
              key={product._id}
              id={product._id}
              name={product.name}
              price={product.price}
              img={product.images}
              rating={product.rating}
              numReviews={product.numReviews}
              href={`/product/${product.slug}`}
              variants={product.variants}
              discount={discount}
              saleEndsAt={mapping?.endsAt}
              onQuickView={() =>
                setQuickViewProduct(transformProductForQuickView(product, mapping))
              }
              hideActions={false}
              product={product}
            />
          );
        })}
      </div>

      {/* QuickView Modal */}
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
};

export default OnSaleClient;
