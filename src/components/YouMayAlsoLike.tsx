'use client';

import React, { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';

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
  rating: number;
  numReviews?: number;
  category?: {
    name: string;
    slug: string;
  } | null;
  variants?: ProductVariant[];
  saleInfo?: {
    discountPercent: number;
    endsAt: string;
    saleName: string;
  };
}

interface YouMayAlsoLikeProps {
  currentProductId: string;
  categorySlug?: string;
  limit?: number;
}

const YouMayAlsoLike: React.FC<YouMayAlsoLikeProps> = ({
  currentProductId,
  categorySlug,
  limit = 4,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRelatedProducts = async () => {
      try {
        setLoading(true);
        
        // First try to get products from the same category
        let url = '/api/products?';
        if (categorySlug) {
          url += `category=${encodeURIComponent(categorySlug)}&`;
        }
        url += `limit=${limit + 5}`; // Get extra to filter out current product
        
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.success && Array.isArray(result.data)) {
          // Filter out the current product and limit results
          const filteredProducts = result.data
            .filter((product: Product) => product._id !== currentProductId)
            .slice(0, limit);
          
          // If we don't have enough products from the same category, get more from all products
          if (filteredProducts.length < limit) {
            const additionalResponse = await fetch(`/api/products?limit=${limit * 2}`);
            const additionalResult = await additionalResponse.json();
            
            if (additionalResult.success && Array.isArray(additionalResult.data)) {
              const additionalProducts = additionalResult.data
                .filter((product: Product) => 
                  product._id !== currentProductId && 
                  !filteredProducts.some((fp: Product) => fp._id === product._id)
                )
                .slice(0, limit - filteredProducts.length);
              
              setProducts([...filteredProducts, ...additionalProducts]);
            } else {
              setProducts(filteredProducts);
            }
          } else {
            setProducts(filteredProducts);
          }
        }
      } catch (error) {
        console.error('Error fetching related products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedProducts();
  }, [currentProductId, categorySlug, limit]);

  if (loading) {
    return (
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg overflow-hidden animate-pulse shadow">
              <div className="w-full h-48 bg-gray-200"></div>
              <div className="p-4 space-y-3">
                <div className="h-5 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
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
            discount={product.saleInfo?.discountPercent}
            saleEndsAt={product.saleInfo?.endsAt}
            product={product}
          />
        ))}
      </div>
    </div>
  );
};

export default YouMayAlsoLike;