'use client';

import { Suspense, useEffect, useState, useMemo, useCallback, type ReactElement } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
  }>;
  _id: string;
}

type ProductCategory = {
  _id: string;
  name: string;
  slug: string;
  productCount?: number;
};

type Product = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  description?: string;
  images: string[];
  rating?: number;
  numReviews?: number;
  category?: ProductCategory | null;
  discount?: number;
  saleEndsAt?: string;
  colors?: string[];
  sizes?: string[];
  subcategories?: string[];
  featured?: boolean;
  variants?: ProductVariant[];
  inStock?: boolean;
  stock?: number;
  saleInfo?: {
    discountPercent: number;
    endsAt: string;
    saleName: string;
  };
};

type FilterState = {
  category: string;
  subcategory: string;
  priceRange: string;
  featured: boolean;
};

type SortOption = 'newest' | 'price-low' | 'price-high' | 'name' | 'rating';

const ITEMS_PER_PAGE = 12;

function SearchComponent(): ReactElement {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';

  const [query, setQuery] = useState<string>(initialQ);
  const [loading, setLoading] = useState<boolean>(true);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showQuickView, setShowQuickView] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);


  const [filters, setFilters] = useState<FilterState>({
    category: '',
    subcategory: '',
    priceRange: '',
    featured: false,
  });

  // Real-time search with debouncing
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const [debouncedQuery, setDebouncedQuery] = useState<string>(initialQ);
  // Fetch initial data
  useEffect(() => {
    let cancelled = false;
    const fetchData = async (): Promise<void> => {
      // Only show loading on initial mount
      if (initialLoad) {
        setLoading(true);
      }

      try {
        const [productsRes, categoriesRes, saleRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
          fetch('/api/sale'),
        ]);

        const [productsJson, categoriesJson, saleJson] = await Promise.all([
          productsRes.json(),
          categoriesRes.json(),
          saleRes.ok ? saleRes.json() : Promise.resolve({ success: false }),
        ]);

        if (!cancelled) {
          let productsData = Array.isArray(productsJson.data) ? productsJson.data : [];
          const categoriesData = Array.isArray(categoriesJson.data) ? categoriesJson.data : [];

          // If there's an active sale, merge sale info into matching products
          const saleData = saleJson && saleJson.success && saleJson.data ? saleJson.data : null;
          if (
            saleData &&
            saleData.active &&
            saleData.endsAt &&
            new Date(saleData.endsAt) > new Date()
          ) {
            const salePercent = typeof saleData.discountPercent === 'number' ? saleData.discountPercent : 0;
            // Normalize product IDs to strings to avoid type mismatches
            const saleProductIds = Array.isArray(saleData.productIds) ? saleData.productIds.map(String) : [];
            const saleCategorySlugs = Array.isArray(saleData.categorySlugs) ? saleData.categorySlugs : [];

            productsData = productsData.map((p: Product) => {
              const productId = String(p._id);
              const inProductList = saleProductIds.includes(productId);
              const inCategory = !!(p.category && saleCategorySlugs.includes(p.category.slug));

              if (inProductList || inCategory) {
                return {
                  ...p,
                  discount: salePercent,
                  saleEndsAt: saleData.endsAt,
                };
              }
              return p;
            });
          }

          setProducts(productsData);
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        if (!cancelled) {
          setProducts([]);
          setCategories([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setInitialLoad(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [initialLoad]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  // Debounce effect for search query
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(query);

      // Update URL with search query
      const url = new URL(window.location.href);
      if (query.trim()) {
        url.searchParams.set('q', query.trim());
      } else {
        url.searchParams.delete('q');
      }
      window.history.replaceState({}, '', url.toString());
    }, 300); // 300ms debounce delay

    return () => clearTimeout(timeout);
  }, [query]);

  // Real-time search handler
  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
  }, []);

  // Price range options
  const priceRanges = [
    { label: 'All Prices', value: '' },
    { label: 'Under Rs. 1,000', value: '0-1000' },
    { label: 'Rs. 1,000 - Rs. 5,000', value: '1000-5000' },
    { label: 'Rs. 5,000 - Rs. 10,000', value: '5000-10000' },
    { label: 'Over Rs. 10,000', value: '10000-999999' },
  ];

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // ── Search with relevance scoring + fuzzy matching ───────────────────────
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.trim().toLowerCase();
      const searchTerms = q.split(' ').filter((term) => term.length > 0);

      // Levenshtein distance — measures how many edits to turn one string into another
      const levenshtein = (a: string, b: string): number => {
        const m = a.length, n = b.length;
        const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
          Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
        );
        for (let i = 1; i <= m; i++)
          for (let j = 1; j <= n; j++)
            dp[i][j] = a[i-1] === b[j-1]
              ? dp[i-1][j-1]
              : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
        return dp[m][n];
      };

      // Check if a term fuzzy-matches a word (allows 1 typo for words ≥5 chars, exact for shorter)
      const fuzzyMatch = (term: string, text: string): boolean => {
        if (text.includes(term)) return true;
        const words = text.split(/\s+/);
        return words.some(word => {
          if (term.length < 4) return word === term;
          const maxDist = term.length <= 5 ? 1 : 2;
          return levenshtein(term, word) <= maxDist;
        });
      };

      // Score a product for relevance
      const scoreProduct = (item: Product): number => {
        const name = item.name?.toLowerCase() || '';
        const categoryName = item.category?.name?.toLowerCase() || '';
        const subcats = (item.subcategories || []).join(' ').toLowerCase();
        const slug = item.slug?.toLowerCase() || '';

        let score = 0;

        // Exact full name match
        if (name === q) score += 100;
        // Name starts with query
        else if (name.startsWith(q)) score += 80;
        // Name contains full query
        else if (name.includes(q)) score += 60;

        // Per-term scoring
        searchTerms.forEach(term => {
          if (name.includes(term)) score += 30;
          else if (fuzzyMatch(term, name)) score += 20;
          if (categoryName.includes(term)) score += 15;
          if (subcats.includes(term)) score += 15;
          if (slug.includes(term)) score += 5;
        });

        return score;
      };

      // Filter: keep products with at least some relevance (fuzzy match on any term)
      filtered = filtered.filter((item) => {
        const name = item.name?.toLowerCase() || '';
        const categoryName = item.category?.name?.toLowerCase() || '';
        const subcats = (item.subcategories || []).join(' ').toLowerCase();
        const slug = item.slug?.toLowerCase() || '';
        const colors = (item.colors || []).join(' ').toLowerCase();
        const sizes = (item.sizes || []).join(' ').toLowerCase();
        const searchable = `${name} ${categoryName} ${subcats} ${slug} ${colors} ${sizes}`;

        return searchTerms.every(term => fuzzyMatch(term, searchable));
      });

      // Sort by relevance score (highest first)
      filtered = [...filtered].sort((a, b) => scoreProduct(b) - scoreProduct(a));
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(
        (product) => product.category && product.category.slug === filters.category,
      );
    }

    // Subcategory filter
    if (filters.subcategory) {
      filtered = filtered.filter(
        (product) => product.subcategories && product.subcategories.includes(filters.subcategory),
      );
    }

    // Price range filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter((product) => product.price >= min && product.price <= max);
    }

    // Featured filter
    if (filters.featured) {
      filtered = filtered.filter((product) => product.featured === true);
    }

    // Sort products — only apply manual sort when no search query
    // (search query already sorted by relevance above)
    if (!debouncedQuery.trim()) {
      switch (sortBy) {
        case 'price-low':
          filtered.sort((a, b) => a.price - b.price);
          break;
        case 'price-high':
          filtered.sort((a, b) => b.price - a.price);
          break;
        case 'name':
          filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'rating':
          filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
        case 'newest':
        default:
          break;
      }
    } else if (sortBy !== 'newest') {
      // User explicitly picked a sort — apply on top of relevance
      switch (sortBy) {
        case 'price-low':
          filtered.sort((a, b) => a.price - b.price);
          break;
        case 'price-high':
          filtered.sort((a, b) => b.price - a.price);
          break;
        case 'name':
          filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'rating':
          filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
      }
    }

    return filtered;
  }, [products, debouncedQuery, filters, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, filters, sortBy]);



  // Hardcoded subcategories mapping (same as in Header)
  const subcategoriesMap: Record<string, string[]> = {
    'aluminum-profile': ['LED Strips', 'Corner Profiles', 'Surface Mount', 'Recessed Profiles'],
    'fancy-lights': ['Chandeliers', 'Pendant Lights', 'Wall Sconces', 'Decorative Lamps'],
    'indoor-lighting': ['Ceiling Lights', 'Table Lamps', 'Floor Lamps', 'Recessed Lighting'],
    'office-lighting': ['Panel Lights', 'Desk Lamps', 'Track Lighting', 'Task Lighting'],
    'outdoor-lighting': ['Garden Lights', 'Pathway Lights', 'Flood Lights', 'Wall Lights'],
    'silicon-profile': ['Flexible Strips', 'Neon Flex', 'Waterproof Profiles', 'RGB Strips'],
    'solar-lighting': ['Solar Garden Lights', 'Solar Street Lights', 'Solar Flood Lights', 'Solar Path Lights'],
    'swimming-pool-fountains': ['Pool Lights', 'Underwater Lights', 'Fountain Lights', 'Color Changing Lights'],
  };

  // Filter handlers
  const clearAllFilters = () => {
    setFilters({
      category: '',
      subcategory: '',
      priceRange: '',
      featured: false,
    });
  };

  const activeFiltersCount =
    (filters.category ? 1 : 0) + (filters.subcategory ? 1 : 0) + (filters.priceRange ? 1 : 0) + (filters.featured ? 1 : 0);

  // QuickView handlers
  const handleOpenQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setShowQuickView(true);
  };

  const handleCloseQuickView = () => {
    setShowQuickView(false);
    setQuickViewProduct(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="max-w-[85rem] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Search Bar */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search products by name, category, color, size..."
              className="w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-logo)] transition-all"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
            />
            {query && (
              <button
                onClick={() => handleQueryChange('')}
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
              value={filters.priceRange}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, priceRange: value === 'all' ? '' : value }))
              }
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
          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-red-600 hidden sm:block hover:text-red-700"
            >
              Clear All ({activeFiltersCount})
            </Button>
          )}

          {/* Sort */}
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Sort:</Label>
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
              <SelectTrigger className="w-40 ml-8 sm:ml-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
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
                  {activeFiltersCount > 0 && (
                    <span className="ml-2 text-blue-600">
                      ({activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} applied)
                    </span>
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Active Filters */}
        {activeFiltersCount > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <span className="text-sm font-medium text-gray-700 mr-2">Active filters:</span>
              {filters.category && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {categories.find((c) => c.slug === filters.category)?.name}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setFilters((prev) => ({ ...prev, category: '', subcategory: '' }))}
                  />
                </Badge>
              )}
              {filters.subcategory && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {(subcategoriesMap[filters.category] || []).find(
                    (s) => s.toLowerCase().replace(/\s+/g, '-') === filters.subcategory
                  )}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setFilters((prev) => ({ ...prev, subcategory: '' }))}
                  />
                </Badge>
              )}
              {filters.priceRange && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {priceRanges.find((r) => r.value === filters.priceRange)?.label}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setFilters((prev) => ({ ...prev, priceRange: '' }))}
                  />
                </Badge>
              )}
              {filters.featured && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Featured
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setFilters((prev) => ({ ...prev, featured: false }))}
                  />
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-xl h-80 animate-pulse"></div>
            ))}
          </div>
        ) : paginatedProducts.length === 0 ? (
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
            {(debouncedQuery || activeFiltersCount > 0) && (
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
                    handleQueryChange('');
                    clearAllFilters();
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
            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  id={product._id}
                  name={product.name}
                  price={product.price}
                  img={product.images ?? []}
                  href={`/product/${product.slug}`}
                  rating={product.rating}
                  numReviews={product.numReviews}
                  discount={product.discount}
                  variants={product.variants}
                  saleEndsAt={product.saleEndsAt}
                  onQuickView={() => handleOpenQuickView(product)}
                  product={product}
                />
              ))}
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

      {/* QuickView Modal */}
      {showQuickView && quickViewProduct && (
        <QuickView
          product={{
            ...quickViewProduct,
            category: quickViewProduct.category || undefined
          } as any}
          onClose={handleCloseQuickView}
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