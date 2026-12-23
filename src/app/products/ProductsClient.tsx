'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import Loading from '@/loading';
import { useActiveSales, type ActiveSale } from '@/contexts/ActiveSalesContext';
import { Package } from 'lucide-react';
import type { Product, Category, Filters } from '@/types/product';

// Dynamic import for QuickView - only loads when needed
const QuickView = dynamic(() => import('@/components/QuickView'), {
  ssr: false,
  loading: () => <Loading sizeFactor={0.3} label="Loading Quick View" />
});

interface ProductsClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialTotalPages: number;
  initialPage: number;
  initialFilters: {
    category?: string;
    subcategory?: string;
  };
  pageTitle?: string; // optional override for the page header title
}

export default function ProductsClient({
  initialProducts,
  initialCategories,
  initialTotalPages,
  initialPage,
  initialFilters,
  pageTitle,
}: ProductsClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  // State
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Filter state - initialize with URL parameters
  const [filters, setFilters] = useState<Filters>({
    selectedCategory: initialFilters.category || 'all',
    selectedSubcategory: initialFilters.subcategory || 'all',
    priceBucket: 'all',
    sortBy: 'default',
  });

  // Price buckets
  const priceOptions = useMemo(
    () => [
      { value: 'all', label: 'All Prices', min: 0, max: Infinity },
      { value: '0-999', label: 'Rs. 0 – 999', min: 0, max: 999 },
      { value: '1000-2000', label: 'Rs. 1000 – 2000', min: 1000, max: 2000 },
      { value: '2000-5000', label: 'Rs. 2000 – 5000', min: 2000, max: 5000 },
      { value: '5000+', label: 'Rs. 5000+', min: 5000, max: Infinity },
    ],
    [],
  );

  const itemsPerPage = 12;

  const { sales } = useActiveSales();

  const useRoutePagination =
    filters.selectedCategory === (initialFilters.category || 'all') &&
    filters.selectedSubcategory === (initialFilters.subcategory || 'all') &&
    filters.priceBucket === 'all' &&
    filters.sortBy === 'default';
  const useInitialProducts = useRoutePagination && currentPage === initialPage;

  const getPageHref = (page: number) => {
    const params = new URLSearchParams();
    if (pathname === '/products' && initialFilters.category && initialFilters.category !== 'all') {
      params.set('category', initialFilters.category);
    }
    if (initialFilters.subcategory && initialFilters.subcategory !== 'all') {
      params.set('subcategory', initialFilters.subcategory);
    }
    if (page > 1) params.set('page', String(page));
    return params.size ? `${pathname}?${params}` : pathname;
  };


  useEffect(() => {
    if (useInitialProducts) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(itemsPerPage),
    });

    if (filters.selectedCategory !== 'all') params.set('category', filters.selectedCategory);
    if (filters.selectedSubcategory !== 'all') params.set('subcategory', filters.selectedSubcategory);
    if (filters.sortBy !== 'default') params.set('sortBy', filters.sortBy);

    const bucket = priceOptions.find((option) => option.value === filters.priceBucket);
    if (bucket && bucket.value !== 'all') {
      params.set('minPrice', String(bucket.min));
      if (Number.isFinite(bucket.max)) params.set('maxPrice', String(bucket.max));
    }

    setLoading(true);
    fetch(`/api/products?${params}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        if (!controller.signal.aborted && result.success && Array.isArray(result.data)) {
          setProducts(result.data);
          setTotalPages(result.pagination?.totalPages ?? 1);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error('Error fetching products:', error);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [currentPage, filters, itemsPerPage, priceOptions, useInitialProducts]);

  // Apply client-side sorting
  const sortedProducts = useMemo(() => {
    const visibleProducts = useInitialProducts ? initialProducts : products;
    const sorted = visibleProducts.map((product) => {
      const best = sales.reduce<ActiveSale | undefined>((current, sale) => {
        const applies = sale.productIds?.includes(String(product._id)) ||
          sale.categorySlugs?.includes(product.category?.slug || '');
        return applies && (!current || sale.discountPercent > current.discountPercent)
          ? sale
          : current;
      }, undefined);

      if (!best) return product;
      return {
        ...product,
        saleInfo: {
          discountPercent: best.discountPercent,
          endsAt: best.endsAt,
          saleName: best.name,
        },
      };
    });

    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => {
          const baseA = (a as Product & { calculatedPrice?: number }).calculatedPrice || a.price;
          const baseB = (b as Product & { calculatedPrice?: number }).calculatedPrice || b.price;
          const priceA = a.saleInfo ? baseA * (1 - a.saleInfo.discountPercent / 100) : baseA;
          const priceB = b.saleInfo ? baseB * (1 - b.saleInfo.discountPercent / 100) : baseB;
          return (Number(priceA) || 0) - (Number(priceB) || 0);
        });
        break;
      case 'price-desc':
        sorted.sort((a, b) => {
          const baseA = (a as Product & { calculatedPrice?: number }).calculatedPrice || a.price;
          const baseB = (b as Product & { calculatedPrice?: number }).calculatedPrice || b.price;
          const priceA = a.saleInfo ? baseA * (1 - a.saleInfo.discountPercent / 100) : baseA;
          const priceB = b.saleInfo ? baseB * (1 - b.saleInfo.discountPercent / 100) : baseB;
          return (Number(priceB) || 0) - (Number(priceA) || 0);
        });
        break;
      case 'name-asc':
        sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'name-desc':
        sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
        break;
      default:
        break;
    }

    return sorted;
  }, [products, initialProducts, useInitialProducts, sales, filters.sortBy]);

  const currentProducts = useMemo(() => sortedProducts, [sortedProducts]);

  const handlePriceBucketChange = (value: string) => {
    setFilters((f) => ({ ...f, priceBucket: value }));
    setCurrentPage(1);
  };

  const handleSortChange = (value: string) => setFilters((f) => ({ ...f, sortBy: value }));

  const handleQuickView = useCallback((product: Product) => {
    const productData = {
      ...product,
      inStock: product.inStock !== undefined ? product.inStock : (product.stock || 0) > 0,
      stock: product.stock ?? 0,
      variants: product.variants?.map(variant => ({
        ...variant,
        options: variant.options.map(option => ({
          ...option,
          type: variant.type,
          subVariants: option.subVariants?.map(subVariant => ({
            ...subVariant,
            options: subVariant.options.map(subOption => ({
              ...subOption,
              type: subVariant.type,
            }))
          }))
        }))
      }))
    };

    setQuickViewProduct(productData);
  }, []);

  const resetFilters = () => {
    setFilters({ selectedCategory: 'all', selectedSubcategory: 'all', priceBucket: 'all', sortBy: 'default' });
    setCurrentPage(1);
    router.push('/products');
  };

  return (
    <div>
      <div className="min-h-screen">
        <PageHeader
          title={pageTitle
            ? pageTitle.split(' ').slice(0, -1).join(' ') || pageTitle
            : 'All '}
          titleHighlight={pageTitle
            ? (pageTitle.includes(' ') ? pageTitle.split(' ').at(-1) : '')
            : 'Products'}
        />

        <div className="catalog-container py-8">
          {/* Filters Bar */}
          <div className="bg-white border rounded-2xl shadow-sm mb-6 p-4 lg:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold tracking-tight">Products</h2>
              </div>

              <div className="flex flex-wrap items-center gap-4 md:gap-5 w-full md:w-auto">
                {!pageTitle && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Category:</span>
                    <Select
                      value={filters.selectedCategory}
                      onValueChange={(value) => {
                        setFilters((f) => ({ ...f, selectedCategory: value, selectedSubcategory: 'all' }));
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-56" aria-label="Product category">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category._id} value={category.slug}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Price */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Price:</span>
                  <Select value={filters.priceBucket} onValueChange={handlePriceBucketChange}>
                    <SelectTrigger className="w-56 ml-6 sm:ml-0" aria-label="Price range">
                      <SelectValue placeholder="All Prices" />
                    </SelectTrigger>
                    <SelectContent>
                      {priceOptions.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Sort by:</span>
                  <Select value={filters.sortBy} onValueChange={handleSortChange}>
                    <SelectTrigger className="w-56 ml-3 sm:ml-0" aria-label="Sort products">
                      <SelectValue placeholder="Default" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="price-asc">Price: Low to High</SelectItem>
                      <SelectItem value="name-asc">Name: A to Z</SelectItem>
                      <SelectItem value="name-desc">Name: Z to A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div>
            {loading && !useInitialProducts ? (
              <div className="flex justify-center items-center h-64">
                <Loading sizeFactor={0.45} label="Loading products" />
              </div>
            ) : (
              <>
                {currentProducts.length > 0 ? (
                  <>
                    <div className="catalog-grid">
                      {currentProducts.map((product, index) => (
                        <ProductCard
                          key={product._id}
                          id={product._id.toString()}
                          name={product.name}
                          price={product.price}
                          img={product.images || '/placeholder-product.jpg'}
                          href={`/product/${product.slug}`}
                          rating={product.rating}
                          numReviews={product.numReviews}
                          discount={product.saleInfo?.discountPercent}
                          saleEndsAt={product.saleInfo?.endsAt}
                          variants={product?.variants}
                          onQuickView={() => handleQuickView(product)}
                          product={product}
                          prefetch={false}
                          // The first grid row can contain up to three LCP candidates.
                          prioritizeImage={index < 3}
                          imageSizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc(50vw - 36px), (max-width: 1455px) calc(33.33vw - 64px), 422px"
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Package className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Try adjusting your filters to find what you&apos;re looking for.
                    </p>
                    <div className="mt-6">
                      <Button
                        onClick={resetFilters}
                        variant="outline"
                        className="inline-flex items-center"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4 mr-2"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                        Clear all filters
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={useInitialProducts ? initialTotalPages : totalPages}
              onPageChange={setCurrentPage}
              getPageHref={useRoutePagination ? getPageHref : undefined}
            />
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <QuickView
          key={quickViewProduct._id}
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}
