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

interface ProductVariantOption {
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  specifications: Array<{ name: string; value: string }>;
  _id: string;
  type: 'color' | 'text' | 'size' | 'dropdown';
  sku?: string;
  image?: string;
  customProperties?: Record<string, unknown>;
}

interface ProductVariant {
  name: string;
  type: 'color' | 'text' | 'size' | 'dropdown';
  required: boolean;
  options: ProductVariantOption[];
  _id: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  slug: string;
  rating: number;
  featured?: boolean;
  discount?: number;
  stock?: number;
  inStock?: boolean;
  category?: {
    name: string;
    slug: string;
  };
  variants?: ProductVariant[];
  numReviews: number;
  colors: string[];
  sizes: string[];
}

interface SalesData {
  _id: string;
  productIds?: string[];
  categorySlugs?: string[];
  discountPercent: number;
  endsAt: string;
}

interface FeaturedProductsClientProps {
  products: Product[];
  currentSale: SalesData | null;
}

const FeaturedProductsClient: React.FC<FeaturedProductsClientProps> = ({ products, currentSale }) => {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          // Check if product is in current sale
          const isInSale = currentSale && (
            currentSale.productIds?.includes(product._id) ||
            currentSale.categorySlugs?.includes(product.category?.slug as string)
          );
          const saleDiscount = isInSale ? currentSale.discountPercent : 0;
          const finalDiscount = Math.max(product.discount || 0, saleDiscount);

          return (
            <ProductCard
              key={product._id}
              id={product._id}
              name={product.name}
              price={product.price}
              discount={finalDiscount}
              stock={product.stock}
              inStock={product.inStock}
              saleEndsAt={isInSale ? currentSale.endsAt : undefined}
              img={product.images}
              rating={product.rating}
              numReviews={product.numReviews}
              href={`/product/${product.slug}`}
              variants={product.variants}
              onQuickView={() => setQuickViewProduct(product)}
              product={product}
            />
          );
        })}
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickView
          product={{
            ...quickViewProduct,
            inStock: quickViewProduct.inStock || (quickViewProduct.stock ?? 0) > 0,
            stock: quickViewProduct.stock,
            variants: quickViewProduct.variants?.map(variant => ({
              ...variant,
              type: variant.type as 'color' | 'text' | 'size' | 'dropdown',
              options: variant.options.map(option => ({
                ...option,
                type: variant.type as 'color' | 'text' | 'size' | 'dropdown',
                specifications: option.specifications || []
              }))
            }))
          }}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  );
};

export default FeaturedProductsClient;
