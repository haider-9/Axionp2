'use client';

import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import QuickView from '@/components/QuickView';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import Loading from '@/loading';
import { Package } from 'lucide-react';
import Image from 'next/image';

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Filters {
  selectedCategory: string;
  selectedSubcategory: string;
  priceBucket: string;
  sortBy: string;
}

interface SaleData {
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

interface Product {
  _id: string;
  id: string;
  rating?: number;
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

const ProductsPage: React.FC = () => {
  const searchParams = useSearchParams();

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  console.log(totalItems)

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Filter state - initialize with URL parameters
  const [filters, setFilters] = useState<Filters>({
    selectedCategory: searchParams.get('category') || 'all',
    selectedSubcategory: searchParams.get('subcategory') || 'all',
    priceBucket: 'all',
    sortBy: 'default',
  });

  // Update filters when URL parameters change
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const subcategoryParam = searchParams.get('subcategory');
    
    if (categoryParam && categoryParam !== filters.selectedCategory) {
      setFilters(prev => ({
        ...prev,
        selectedCategory: categoryParam
      }));
    }
    
    if (subcategoryParam && subcategoryParam !== filters.selectedSubcategory) {
      setFilters(prev => ({
        ...prev,
        selectedSubcategory: subcategoryParam
      }));
    } else if (!subcategoryParam && filters.selectedSubcategory !== 'all') {
      setFilters(prev => ({
        ...prev,
        selectedSubcategory: 'all'
      }));
    }
  }, [searchParams, filters.selectedCategory, filters.selectedSubcategory]);
  // Removed console.log
  // Price buckets - memoized to prevent infinite re-renders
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

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async (): Promise<void> => {
      try {
        const response = await fetch('/api/categories');
        if (response.ok) {
          const result = await response.json();
          if (result.success && Array.isArray(result.data)) {
            setCategories(result.data);
          }
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  // Fetch sale data
  const fetchSale = async (): Promise<SaleData[]> => {
    try {
      const response = await fetch('/api/sale?mode=all');
      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          return result.data.filter((sale: SaleData) => sale.active);
        }
      }
      return [];
    } catch (error) {
      console.error('Error fetching sale:', error);
      return [];
    }
  };

  // Fetch products and apply sale data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Build API URL with filters and pagination
        const params = new URLSearchParams();
        params.append('page', currentPage.toString());
        params.append('limit', itemsPerPage.toString());

        if (filters.selectedCategory !== 'all') {
          params.append('category', filters.selectedCategory);
        }

        if (filters.selectedSubcategory !== 'all') {
          params.append('subcategory', filters.selectedSubcategory);
        }

        // Add price filter if not 'all'
        if (filters.priceBucket !== 'all') {
          const bucket = priceOptions.find((o) => o.value === filters.priceBucket);
          if (bucket) {
            params.append('minPrice', bucket.min.toString());
            if (bucket.max !== Infinity) {
              params.append('maxPrice', bucket.max.toString());
            }
          }
        }

        // Add sorting parameter
        if (filters.sortBy !== 'default') {
          params.append('sortBy', filters.sortBy);
        }

        // Fetch products and sale data in parallel
        const apiUrl = `/api/products?${params.toString()}`;

        const [productsResponse, saleData] = await Promise.all([
          fetch(apiUrl).then(async (res) => {
            const data = await res.json();
            return { response: res, data };
          }),
          fetchSale(),
        ]);

        if (productsResponse.response.ok) {
          const result = productsResponse.data;
          if (result.success && Array.isArray(result.data)) {
            // Set pagination info
            if (result.pagination) {
              setTotalPages(result.pagination.totalPages);
              setTotalItems(result.pagination.totalItems);
            }

            // Apply sale data to products if there are active sales
            if (saleData && saleData.length > 0) {
              const productsWithSale = result.data.map((product: Product) => {
                // Find all sales that apply to this product
                const applicableSales = saleData.filter(sale =>
                  sale.productIds.includes(product._id.toString()) ||
                  (sale.categorySlugs && sale.categorySlugs.includes(product.category?.slug || ''))
                );

                // If there are applicable sales, find the one with the highest discount
                if (applicableSales.length > 0) {
                  const bestSale = applicableSales.reduce((best, current) =>
                    (current.discountPercent > best.discountPercent) ? current : best
                  );

                  return {
                    ...product,
                    saleInfo: {
                      discountPercent: bestSale.discountPercent,
                      endsAt: bestSale.endsAt,
                      saleName: bestSale.name,
                    },
                  };
                }
                return product;
              });
              setProducts(productsWithSale);
            } else {
              setProducts(result.data);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentPage, filters, itemsPerPage, priceOptions]);

  // Apply client-side sorting (server-side sorting should handle most cases)
  const sortedProducts = useMemo(() => {
    const sorted = [...products];

    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => {
          // Use calculatedPrice if available, otherwise fall back to price
          const baseA = (a as Product & { calculatedPrice?: number }).calculatedPrice || a.price;
          const baseB = (b as Product & { calculatedPrice?: number }).calculatedPrice || b.price;
          const priceA = a.saleInfo ? baseA * (1 - a.saleInfo.discountPercent / 100) : baseA;
          const priceB = b.saleInfo ? baseB * (1 - b.saleInfo.discountPercent / 100) : baseB;
          return (Number(priceA) || 0) - (Number(priceB) || 0);
        });
        break;
      case 'price-desc':
        sorted.sort((a, b) => {
          // Use calculatedPrice if available, otherwise fall back to price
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
        // Default: Keep server order (newest first)
        break;
    }

    return sorted;
  }, [products, filters.sortBy]);

  // For display, we use the sorted products
  const currentProducts = useMemo(() => sortedProducts, [sortedProducts]);

  const handlePriceBucketChange = (value: string) => {
    setFilters((f) => ({ ...f, priceBucket: value }));
    setCurrentPage(1); // Reset to first page when price filter changes
  };

  const handleSortChange = (value: string) => setFilters((f) => ({ ...f, sortBy: value }));

  const handleQuickView = useCallback((product: Product) => {
    // Use existing product data instead of making API call
    const productData = {
      ...product,
      // Ensure inStock is properly set
      inStock: product.inStock !== undefined ? product.inStock : (product.stock || 0) > 0,
      // Ensure stock has a default value
      stock: product.stock !== undefined ? product.stock : 100,
      // Ensure variants have the correct structure with type property
      variants: product.variants?.map(variant => ({
        ...variant,
        options: variant.options.map(option => ({
          ...option,
          type: variant.type, // Add the type property from parent variant
          subVariants: option.subVariants?.map(subVariant => ({
            ...subVariant,
            options: subVariant.options.map(subOption => ({
              ...subOption,
              type: subVariant.type, // Add the type property from parent sub-variant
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
  };

  return (
    <div>
      <div className="min-h-screen">
        <PageHeader title="All " titleHighlight="Products" />

        {/* Hero Image */}
        <div className="w-full rounded-lg relative overflow-hidden">
          <Image
            src="/hero-section-31.jpg"
            alt="Products Hero"
            className="w-full h-auto object-cover"
            height={100}
            width={100}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters Bar */}
          <div className="bg-white border rounded-2xl shadow-sm mb-6 p-4 lg:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Left: title + counts */}
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold tracking-tight">Products</h2>
              </div>

              {/* Right: filters + action */}
              <div className="flex flex-wrap items-center gap-4 md:gap-5 w-full md:w-auto">
                {/* Category - Only show when there's NO category parameter in URL (just /products) */}
                {!searchParams.get('category') && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Category:</span>
                    <Select
                      value={filters.selectedCategory}
                      onValueChange={(value) => {
                        setFilters((f) => ({ ...f, selectedCategory: value, selectedSubcategory: 'all' }));
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-56">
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
                    <SelectTrigger className="w-56 ml-6 sm:ml-0">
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
                    <SelectTrigger className="w-56 ml-3 sm:ml-0">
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
            {/* Loading State */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <Loading />
              </div>
            ) : (
              <>
                {/* Products Grid */}
                {currentProducts.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  gap-6">
                      {currentProducts.map((product) => (
                        <ProductCard
                          key={product._id}
                          id={product._id.toString()}
                          name={product.name}
                          price={product.price}
                          img={product.images || '/placeholder-product.jpg'}
                          href={`/product/${product.slug}`}
                          rating={product.rating}
                          discount={product.saleInfo?.discountPercent}
                          saleEndsAt={product.saleInfo?.endsAt}
                          variants={product?.variants}
                          onQuickView={() => handleQuickView(product)}
                          product={product}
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
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>

      {/* Quick View Component */}
      <QuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

// Wrapper component with Suspense boundary
export default function ProductsPageWrapper() {
  return (
    <Suspense fallback={<Loading />}>
      <ProductsPage />
    </Suspense>
  );
}
