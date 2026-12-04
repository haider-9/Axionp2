import React from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import OnSaleClient from './OnSaleClient';
import dbConnect from '@/lib/db';
import Sale from '@/models/Sale';
import ProductModel from '@/models/Products';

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
    await dbConnect();

    const now = new Date();
    const activeSales = await Sale.find({ active: true, endsAt: { $gt: now } })
      .sort({ createdAt: -1 })
      .lean();

    if (!activeSales.length) {
      return { products: [], saleMap: {} };
    }

    // Collect all product IDs and category slugs
    const explicitIds = Array.from(
      new Set(activeSales.flatMap((s) => (Array.isArray(s.productIds) ? s.productIds.filter(Boolean) : [])))
    );
    const categorySlugs = Array.from(
      new Set(activeSales.flatMap((s) => (Array.isArray(s.categorySlugs) ? s.categorySlugs.filter(Boolean) : [])))
    );

    // Query DB directly — no HTTP fetch
    const productMap = new Map<string, Product>();

    if (explicitIds.length) {
      const explicitProducts = await ProductModel.find({ _id: { $in: explicitIds } }).limit(6).lean();
      explicitProducts.forEach((p) => {
        if (p._id) productMap.set(String(p._id), p as unknown as Product);
      });
    }

    if (categorySlugs.length) {
      const categoryProducts = await ProductModel.find({
        'category.slug': { $in: categorySlugs },
      })
        .limit(12)
        .lean();
      categoryProducts.forEach((p) => {
        const id = String(p._id);
        if (!productMap.has(id)) productMap.set(id, p as unknown as Product);
      });
    }

    // Build per-product sale map
    const tmpSaleMap: SaleMap = {};
    for (const s of activeSales) {
      const ids = new Set<string>((s.productIds || []).map(String));

      // Add category-matched products
      for (const [id, p] of productMap.entries()) {
        const catSlug = (p as unknown as { category?: { slug?: string } }).category?.slug;
        if (catSlug && s.categorySlugs?.includes(catSlug)) ids.add(id);
      }

      ids.forEach((pid) => {
        const existing = tmpSaleMap[pid];
        const next = { percent: s.discountPercent || 0, endsAt: s.endsAt, saleId: String(s._id) };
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

    const serializedProducts = JSON.parse(JSON.stringify(Array.from(productMap.values())));
    const serializedSaleMap = JSON.parse(JSON.stringify(tmpSaleMap));
    return { products: serializedProducts, saleMap: serializedSaleMap, saleName: activeSales[0]?.name || '' };
  } catch (error) {
    console.error('[OnSale] Error fetching sale products from DB:', error);
    return { products: [], saleMap: {}, saleName: '' };
  }
}

const SaleSection = async () => {
  const { products, saleMap, saleName } = await getSaleProducts();

  // Banner shown always
  // const banner = (
  //   // <div className="relative w-full mb-8 rounded-xl overflow-hidden">
  //     {/* Desktop */}
  //     {/* <div className="hidden sm:block relative w-full aspect-[4/1]">
  //       <Image
  //         src="/Independence_sale.webp"
  //         alt="Independence Sale"
  //         fill
  //         className="object-cover"
  //         sizes="100vw"
  //         priority
  //       />
  //     </div>
  //     {/* Mobile */}
  //     <div className="block sm:hidden w-full">
  //       <Image
  //         src="/bigbannermobile.webp"
  //         alt="Independence Sale"
  //         width={800}
  //         height={1000}
  //         className="w-full h-auto"
  //         sizes="100vw"
  //         priority
  //       />
  //     </div> */}
  //   </div>
  // );

  if (products.length === 0) {
    return (
      <div className="px-4 sm:px-5 py-6 sm:py-8 bg-gray-50">
        <div className="max-w-[85rem] mx-auto px-4">
          {/* Sale Banner */}
          <div className="w-full mb-8 overflow-hidden rounded-xl">
            <div className="hidden sm:block w-full">
              <Image src="/desktop sale banner 12.12.webp" alt="12.12 Mega Sale" width={750} height={213} className="w-full h-auto" sizes="100vw" priority />
            </div>
            <div className="block sm:hidden w-full">
              <Image src="/Mobile Sale Banner 12.12 Sale.webp" alt="12.12 Mega Sale" width={1086} height={1448} className="w-full h-auto" sizes="100vw" priority />
            </div>
          </div>
          {saleName && (
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold">{saleName}</h2>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-5 py-6 sm:py-8 bg-gray-50">
      <div className="max-w-[85rem] mx-auto px-4">
        {/* Sale Banner */}
        <div className="w-full mb-8 overflow-hidden rounded-xl">
          <div className="hidden sm:block w-full">
            <Image src="/desktop sale banner 12.12.webp" alt="12.12 Mega Sale" width={1920} height={480} className="w-full h-auto" sizes="100vw" priority />
          </div>
          <div className="block sm:hidden w-full">
            <Image src="/Mobile Sale Banner 12.12 Sale.webp" alt="12.12 Mega Sale" width={800} height={1000} className="w-full h-auto" sizes="100vw" priority />
          </div>
        </div>
        {saleName && (
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold">{saleName}</h2>
          </div>
        )}

        <OnSaleClient products={products.slice(0, 6)} saleMap={saleMap} />

        <div className="flex justify-center mt-10">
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
