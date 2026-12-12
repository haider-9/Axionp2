'use client';

import { Suspense, useEffect, useState, type ComponentProps, type ReactElement } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useActiveSales } from '@/contexts/ActiveSalesContext';
import type { ProductCardPriceRange } from '@/lib/productCardPrice';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import dynamic from 'next/dynamic';

import ProductCard from '@/components/ProductCard';
import Pagination from '@/components/Pagination';
import Loading from '@/loading';

// Dynamic import for QuickView - only loads when needed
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


type SearchProduct = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  images?: string[];
  rating?: number;
  numReviews?: number;
  category?: { slug: string } | null;
  priceRange: ProductCardPriceRange;
};

type SortOption = 'newest' | 'price-low' | 'price-high' | 'name' | 'rating';

const sortParams: Record<SortOption, string> = {
  newest: 'default',
  'price-low': 'price-asc',
  'price-high': 'price-desc',
  name: 'name-asc',
  rating: 'rating',
};

const ITEMS_PER_PAGE = 12;

function SearchComponent(): ReactElement {
  const searchParams = useSearchParams();
  const initialQ = (searchParams.get('q') ?? '').slice(0, 120);

  const { sales } = useActiveSales();
  const [query, setQuery] = useState(initialQ);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] =
    useState<ComponentProps<typeof QuickView>['product']>(null);

  useEffect(() => {
    setQuery(initialQ);
  }, [initialQ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const term = query.trim();
      if (term === debouncedQuery) return;
      setDebouncedQuery(term);
      setCurrentPage(1);

      const url = new URL(window.location.href);
      if (term) url.searchParams.set('q', term);
      else url.searchParams.delete('q');
      window.history.replaceState(null, '', url);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, debouncedQuery]);

  useEffect(() => {
    const request = new AbortController();
    const params = new URLSearchParams({
      view: 'card',
      q: debouncedQuery,
      page: String(currentPage),
      limit: String(ITEMS_PER_PAGE),
      sortBy: sortParams[sortBy],
    });
    if (priceRange) {
      const [min, max] = priceRange.split('-');
      params.set('minPrice', min);
      params.set('maxPrice', max);
    }

    setLoading(true);
    setFailed(false);
    fetch(`/api/products?${params}`, { signal: request.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error('Could not search products');
        }
        if (request.signal.aborted) return;
        setProducts(result.data);
        setTotalPages(result.pagination?.totalPages ?? 0);
      })
      .catch((error) => {
        if (request.signal.aborted) return;
        console.error('Could not search products', error);
        setFailed(true);
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });

    return () => request.abort();
  }, [currentPage, debouncedQuery, priceRange, sortBy, retryCount]);

  useEffect(() => {
    if (!quickViewSlug) return;
    const request = new AbortController();
    fetch(`/api/products/${encodeURIComponent(quickViewSlug)}`, { signal: request.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success || !result.data) throw new Error('Could not load product');
        if (!request.signal.aborted) setQuickViewProduct(result.data);
      })
      .catch(() => {
        if (request.signal.aborted) return;
        setQuickViewSlug(null);
        toast.error('Could not load product. Please try again.');
      });
    return () => request.abort();
  }, [quickViewSlug]);

  const priceRanges = [
    { label: 'All Prices', value: '' },
    { label: 'Under Rs. 1,000', value: '0-1000' },
    { label: 'Rs. 1,000 - Rs. 5,000', value: '1000-5000' },
    { label: 'Rs. 5,000 - Rs. 10,000', value: '5000-10000' },
    { label: 'Over Rs. 10,000', value: '10000-999999' },
  ];

  const changePriceRange = (value: string) => {
    setPriceRange(value === 'all' ? '' : value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="catalog-container py-8">
        {/* Search Bar */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search products by name, category, color, size..."
              className="w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-logo)] transition-all"
              value={query}
              maxLength={120}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                title="Clear search"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            )}
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          {/* Price Range Filter */}
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Price:</Label>
            <Select
              value={priceRange || 'all'}
              onValueChange={changePriceRange}
            >
              <SelectTrigger className="ml-7 sm:ml-0 w-48">
                <SelectValue placeholder="All Prices" />
              </SelectTrigger>
              <SelectContent>
                {priceRanges.map((range) => (
                  <SelectItem key={range.value || 'all'} value={range.value || 'all'}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Clear Filters */}
          {priceRange && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => changePriceRange('')}
              className="text-red-600 hidden sm:block hover:text-red-700"
            >
              Clear All (1)
            </Button>
          )}

          {/* Sort */}
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Sort:</Label>
            <Select value={sortBy} onValueChange={(value) => { setSortBy(value as SortOption); setCurrentPage(1); }}>
              <SelectTrigger className="w-40 ml-8 sm:ml-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{debouncedQuery ? 'Relevance' : 'Newest'}</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-black">
              {debouncedQuery ? `Search Results for "${debouncedQuery}"` : 'All Products'}
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              {loading ? (
                'Searching...'
              ) : query !== debouncedQuery ? (
                'Typing...'
              ) : (
                <>
                  {priceRange && (
                    <span className="ml-2 text-blue-600">
                      (1 filter applied)
                    </span>
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Active Filters */}
        {priceRange && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <span className="text-sm font-medium text-gray-700 mr-2">Active filters:</span>
              <Badge variant="secondary" className="flex items-center gap-1">
                {priceRanges.find((range) => range.value === priceRange)?.label}
                <button type="button" aria-label="Clear price filter" onClick={() => changePriceRange('')}>
                  <X className="size-3" />
                </button>
              </Badge>
            </div>
          </div>
        )}

        {quickViewSlug && !quickViewProduct && (
          <p role="status" className="mb-4 text-sm text-muted-foreground">Loading product details…</p>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="catalog-grid">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-xl h-80 animate-pulse"></div>
            ))}
          </div>
        ) : failed ? (
          <div className="text-center py-12">
            <p className="mb-4">Could not load search results.</p>
            <Button variant="outline" onClick={() => setRetryCount((count) => count + 1)}>Retry</Button>
          </div>
        ) : products.length === 0 && currentPage > 1 ? (
          <div className="text-center py-12">
            <Button variant="outline" onClick={() => setCurrentPage(1)}>Back to the first page</Button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500 mb-4">
              {debouncedQuery
                ? `No results for "${debouncedQuery}"`
                : 'No products match your filters'}
            </p>
            {(debouncedQuery || priceRange) && (
              <div className="space-y-2">
                <p className="text-gray-400 text-sm">Try:</p>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Checking your spelling</li>
                  <li>• Using different keywords</li>
                  <li>• Removing some filters</li>
                </ul>
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery('');
                    changePriceRange('');
                  }}
                  className="mt-4"
                >
                  Clear all filters and search
                </Button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="catalog-grid">
              {products.map((product) => {
                const sale = sales.find((item) =>
                  item.productIds?.includes(product._id) ||
                  item.categorySlugs?.includes(product.category?.slug ?? ''),
                );
                return (
                  <ProductCard
                    key={product._id}
                    id={product._id}
                    name={product.name}
                    price={product.price}
                    img={product.images ?? []}
                    href={`/product/${product.slug}`}
                    rating={product.rating}
                    numReviews={product.numReviews}
                    priceRange={product.priceRange}
                    discount={sale?.discountPercent}
                    saleEndsAt={sale?.endsAt}
                    onQuickView={() => {
                      setQuickViewProduct(null);
                      setQuickViewSlug(product.slug);
                    }}
                  />
                );
              })}
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </section>

      {quickViewSlug && quickViewProduct && (
        <QuickView
          product={quickViewProduct}
          onClose={() => {
            setQuickViewSlug(null);
            setQuickViewProduct(null);
          }}
        />
      )}
    </div>
  );
}

export default function SearchPage(): ReactElement {
  return (
    <Suspense fallback={<Loading />}>
      <SearchComponent />
    </Suspense>
  );
}