import React from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import OnSaleClient from './OnSaleClient';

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

interface SaleConfig {
  _id: string;
  categorySlugs?: string[];
  productIds?: string[];
  endsAt: string;
  active: boolean;
  discountPercent?: number;
}

type SaleMap = Record<string, { percent: number; endsAt: string; saleId: string }>;

async function getSaleProducts() {
  try {
    // Use existing NEXT_PUBLIC_BASE_URL or NEXT_PUBLIC_SITE_URL from .env
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL 
      || process.env.NEXT_PUBLIC_SITE_URL
      || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null)
      || 'http://localhost:3000';
    
    console.log('[OnSale SSR] Fetching from:', baseUrl);
    
    const saleRes = await fetch(`${baseUrl}/api/sale?mode=all`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    
    console.log('[OnSale SSR] Sale API response status:', saleRes.status);
    
    const saleJson = await saleRes.json();
    
    console.log('[OnSale SSR] Sale API result:', { 
      success: saleJson.success, 
      count: Array.isArray(saleJson.data) ? saleJson.data.length : 0 
    });
    
    if (!saleJson.success) {
      return { products: [], saleMap: {} };
    }

    const activeSales: SaleConfig[] = Array.isArray(saleJson.data) ? saleJson.data : [];
    if (!activeSales.length) {
      return { products: [], saleMap: {} };
    }

    // Collect explicit product IDs
    const explicitIds = Array.from(
      new Set(
        activeSales.flatMap((s) =>
          Array.isArray(s.productIds) ? s.productIds.filter(Boolean) : [],
        ),
      ),
    );

    // Load explicit products
    let explicitProducts: Product[] = [];
    if (explicitIds.length) {
      const r = await fetch(
        `${baseUrl}/api/products?ids=${encodeURIComponent(explicitIds.join(','))}`,
        { next: { revalidate: 3600 } }
      );
      const j = await r.json();
      explicitProducts = j?.success ? (j.data ?? []) : [];
    }

    // Load category-based products
    const categorySlugs = activeSales.flatMap((s) => s.categorySlugs || []);
    let categoryProducts: Product[] = [];
    if (categorySlugs.length) {
      const results = await Promise.all(
        categorySlugs.map((slug) =>
          fetch(`${baseUrl}/api/products?category=${encodeURIComponent(slug)}&limit=12`, {
            next: { revalidate: 3600 }
          }).then((r) => r.json()),
        ),
      );
      categoryProducts = results.filter((r) => r?.success).flatMap((r) => r.data ?? []);
    }

    // Unique products
    const productMap = new Map<string, Product>();
    [...explicitProducts, ...categoryProducts].forEach((p) => {
      if (p?._id && !productMap.has(p._id)) productMap.set(p._id, p);
    });

    // Build per-product sale map
    const tmpSaleMap: SaleMap = {};
    for (const s of activeSales) {
      const ids = new Set<string>();
      (s.productIds || []).forEach((id) => ids.add(id));

      if (s.categorySlugs?.length) {
        for (const p of categoryProducts) {
          const catSlug = p?.category?.slug;
          if (catSlug && s.categorySlugs.includes(catSlug)) {
            ids.add(p._id);
          }
        }
      }

      ids.forEach((pid) => {
        const existing = tmpSaleMap[pid];
        const next = { percent: s.discountPercent || 0, endsAt: s.endsAt, saleId: s._id };
        if (
          !existing ||
          next.percent > existing.percent ||
          (next.percent === existing.percent &&
            new Date(next.endsAt).getTime() < new Date(existing.endsAt).getTime())
        ) {
          tmpSaleMap[pid] = next;
        }
      });
    }

    return { products: Array.from(productMap.values()), saleMap: tmpSaleMap };
  } catch (error) {
    console.error('Error fetching sale products:', error);
    return { products: [], saleMap: {} };
  }
}

const SaleSection = async () => {
  const { products, saleMap } = await getSaleProducts();

  if (products.length === 0) {
    return (
      <>
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            On Sale <span>Now</span>
          </h2>
        </div>
      </>
    );
  }

  return (
    <div className="px-4 sm:px-5 py-6 sm:py-8 bg-gray-50">
      <div className="max-w-[85rem] mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            On Sale <span>Now</span>
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Limited-time deals on our best lights, don&apos;t miss out
          </p>
        </div>

        <OnSaleClient products={products} saleMap={saleMap} />

        <div className="flex justify-center">
          <Link
            href="/sale"
            className="inline-flex items-center bg-[var(--color-logo)] text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium shadow-md transition-colors group text-sm sm:text-base"
          >
            View All Deals
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SaleSection;
