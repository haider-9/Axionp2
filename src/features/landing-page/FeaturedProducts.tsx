import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import FeaturedProductsClient from './FeaturedProductsClient';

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

async function getFeaturedProducts() {
  try {
    // Use existing NEXT_PUBLIC_BASE_URL or NEXT_PUBLIC_SITE_URL from .env
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL 
      || process.env.NEXT_PUBLIC_SITE_URL
      || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null)
      || 'http://localhost:3000';
    
    console.log('[FeaturedProducts SSR] Fetching from:', baseUrl);
    
    // Fetch both featured products and current sale in parallel
    const [productsResponse, saleResponse] = await Promise.all([
      fetch(`${baseUrl}/api/products?featured=true&limit=12`, {
        next: { revalidate: 3600 } // Cache for 1 hour
      }),
      fetch(`${baseUrl}/api/sale`, {
        next: { revalidate: 3600 }
      })
    ]);

    console.log('[FeaturedProducts SSR] Products response status:', productsResponse.status);
    console.log('[FeaturedProducts SSR] Sale response status:', saleResponse.status);

    const productsResult = await productsResponse.json();
    const saleResult = await saleResponse.json();

    console.log('[FeaturedProducts SSR] Products result:', { 
      success: productsResult.success, 
      count: productsResult.data?.length || 0 
    });

    let featuredProducts: Product[] = [];
    let currentSale: SalesData | null = null;

    if (productsResult.success) {
      featuredProducts = productsResult.data;

      // If there's an active sale, filter out products that are on sale
      if (saleResult.success && saleResult.data?.productIds?.length > 0) {
        const saleProductIds = new Set(saleResult.data.productIds);
        featuredProducts = featuredProducts.filter((product: Product) => !saleProductIds.has(product._id));
        currentSale = saleResult.data;
      }

      // Take only the first 6 products after filtering
      featuredProducts = featuredProducts.slice(0, 6);
    }

    console.log('[FeaturedProducts SSR] Returning', featuredProducts.length, 'products');

    return { products: featuredProducts, currentSale };
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return { products: [], currentSale: null };
  }
}

const FeaturedProducts = async () => {
  const { products, currentSale } = await getFeaturedProducts();

  return (
    <div className="px-4 sm:px-5 py-6 sm:py-8">
      <div className="max-w-[85rem] mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Featured
            <span> Products</span></h2>
          <p className="text-sm sm:text-base text-gray-600">
            Discover our handpicked collection of premium lighting solutions
          </p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12 max-w-[85rem] mx-auto">
            <div className="rounded-lg p-8">
              <h3 className="text-xl font-semibold mb-4">No Featured Products Yet</h3>
            </div>
          </div>
        ) : (
          <>
            <FeaturedProductsClient products={products} currentSale={currentSale} />

            <div className="flex mt-10 justify-center">
              <Link
                href="/products"
                className="inline-flex items-center justify-center bg-[var(--color-logo)] text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium shadow-md transition-colors group text-sm sm:text-base"
              >
                View All Products
                <ArrowRight className="w-4 h-4 mt-1" />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FeaturedProducts;