import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import FeaturedProductsClient from './FeaturedProductsClient';
import dbConnect from '@/lib/db';
import Sale from '@/models/Sale';
import ProductModel from '@/models/Products';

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
    await dbConnect();

    const now = new Date();

    // Get all active sales
    const activeSales = await Sale.find({ active: true, endsAt: { $gt: now } }).lean();

    // Collect all product IDs and category slugs that are on sale
    const saleProductIds = new Set<string>();
    const saleCategorySlugs = new Set<string>();
    for (const s of activeSales) {
      (s.productIds || []).forEach((id: string) => saleProductIds.add(String(id)));
      (s.categorySlugs || []).forEach((slug: string) => saleCategorySlugs.add(slug));
    }

    // Fetch featured products
    const allFeatured = await ProductModel.find({ featured: true }).limit(12).lean();

    // Filter out any product that's in the sale (by ID or category slug)
    const featuredProducts = (allFeatured as unknown as Product[]).filter((p) => {
      const id = String(p._id);
      const catSlug = p.category?.slug;
      const inSaleById = saleProductIds.has(id);
      const inSaleByCategory = catSlug ? saleCategorySlugs.has(catSlug) : false;
      return !inSaleById && !inSaleByCategory;
    }).slice(0, 6).map((p) => JSON.parse(JSON.stringify(p)));

    const serializedSale = activeSales[0] ? JSON.parse(JSON.stringify(activeSales[0])) : null;

    return { products: featuredProducts, currentSale: serializedSale as SalesData | null };
  } catch (error) {
    console.error('[FeaturedProducts] Error fetching from DB:', error);
    return { products: [], currentSale: null };
  }
}

const FeaturedProducts = async () => {
  const { products, currentSale } = await getFeaturedProducts();

  if (products.length === 0) return null;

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
      </div>
    </div>
  );
};

export default FeaturedProducts;