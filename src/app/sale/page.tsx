'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Search } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { ScrollArea } from '@/components/ui/scroll-area';
import Loading from '@/loading';
import ProductCard from '@/components/ProductCard';
import Image from 'next/image';
import QuickView from '@/components/QuickView';
import { toast } from 'sonner';
import { DateTimePicker } from '@/components/ui/date-time-picker';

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

// Types
type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  rating: number;
  slug: string;
  category?: { name: string; slug: string } | null;
  variants?: ProductVariant[];
  inStock?: boolean;
  stock?: number;
  numReviews: number;
  colors: string[];
  sizes: string[];
};

type SaleConfig = {
  _id: string;
  name: string;
  categorySlugs?: string[];
  productIds?: string[];
  endsAt: string;
  active: boolean;
  discountPercent?: number;
};

export default function SalePage() {
  const { user } = useAuth();
  const isAdmin = Boolean(user?.isAdmin);

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [endsAt, setEndsAt] = useState<Date | undefined>(undefined);
  const [discountPercent, setDiscountPercent] = useState<number | ''>(0);
  const [submitting, setSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState<{ id: string; name: string } | null>(null);

  const [sales, setSales] = useState<SaleConfig[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<{
    slug: string;
    _id: string;
    name: string;
    price: number;
    description: string;
    images: string[];
    category?: { name: string; slug?: string };
    inStock: boolean;
    rating: number;
    numReviews: number;
    saleInfo?: {
      discountPercent: number;
      saleName: string;
    };
    discount?: number;
  } | null>(null);

  // Transform product for QuickView with variant-based pricing
  const transformProductForQuickView = (
    product: Product & {
      variants?: ProductVariant[];
      inStock?: boolean;
      discount?: number;
      saleEndsAt?: string | Date;
    },
    applicableSale?: SaleConfig,
  ) => {
    // Calculate variant prices with sale discount if available
    const variantsWithSale =
      product.variants?.map((variant) => ({
        ...variant,
        options: variant.options.map((option) => ({
          ...option,
          originalPrice: option.priceModifier,
          salePrice: applicableSale?.discountPercent
            ? option.priceModifier * (1 - applicableSale.discountPercent / 100)
            : option.priceModifier,
        })),
      })) || [];

    return {
      slug: product.slug,
      _id: product._id,
      name: product.name,
      price: product.price,
      description: product.description,
      images: product.images || [],
      category: product.category
        ? {
            name: product.category.name,
            slug: product.category.slug,
          }
        : undefined,
      inStock: product.inStock ?? true,
      stock: product.stock,
      rating: product.rating,
      numReviews: product.numReviews || 0,
      variants: variantsWithSale,
      saleInfo: applicableSale
        ? {
            discountPercent: applicableSale.discountPercent || 0,
            endsAt: applicableSale.endsAt,
            saleName: applicableSale.name,
          }
        : undefined,
      discount: applicableSale?.discountPercent,
    };
  };

  // Load products once
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/products');
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) setAllProducts(json.data);
      } catch {}
    };
    load();
  }, []);

  // Fetch all active sales and their products
  const fetchSale = async () => {
    try {
      const res = await fetch('/api/sale?mode=all');
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setSales(json.data);

        // Collect all unique product IDs from all sales
        const allProductIds = new Set<string>();
        const allCategorySlugs = new Set<string>();

        json.data.forEach((sale: SaleConfig) => {
          sale.productIds?.forEach((id) => allProductIds.add(id));
          sale.categorySlugs?.forEach((slug) => allCategorySlugs.add(slug));
        });

        // Fetch products by IDs
        let productsList: Product[] = [];
        if (allProductIds.size > 0) {
          const ids = Array.from(allProductIds).join(',');
          const r = await fetch(`/api/products?ids=${encodeURIComponent(ids)}`);
          const j = await r.json();
          if (j.success) productsList = j.data || [];
        }

        // Fetch products by categories
        if (allCategorySlugs.size > 0) {
          const results = await Promise.all(
            Array.from(allCategorySlugs).map((slug: string) =>
              fetch(`/api/products?category=${encodeURIComponent(slug)}`).then((r) => r.json()),
            ),
          );
          const categoryProducts: Product[] = results
            .filter((r) => r?.success)
            .flatMap((r) => r.data ?? []);

          // Merge with existing products, avoiding duplicates
          const productMap = new Map(productsList.map((p) => [p._id, p]));
          categoryProducts.forEach((p) => {
            if (!productMap.has(p._id)) {
              productMap.set(p._id, p);
            }
          });
          productsList = Array.from(productMap.values());
        }

        setProducts(productsList);
      } else {
        setSales([]);
        setProducts([]);
      }
    } catch {
      setSales([]);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSale();
    const id = setInterval(fetchSale, 30 * 1000); // Refetch after 30s
    return () => clearInterval(id);
  }, []);

  // Filter products based on query
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allProducts.filter((p) => {
      return (
        p.name?.toLowerCase().includes(q) ||
        p.slug?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q)
      );
    });
  }, [query, allProducts]);

  // Reset form
  const resetForm = () => {
    setSelectedProductIds([]);
    setName('');
    setEndsAt(undefined);
    setDiscountPercent(0);
    setIsEditing(false);
    setEditingSaleId(null);
    setQuery('');
  };

  // Start editing a specific sale
  const startEdit = (saleToEdit: SaleConfig) => {
    setIsEditing(true);
    setEditingSaleId(saleToEdit._id);
    setName(saleToEdit.name);
    setSelectedProductIds(saleToEdit.productIds || []);
    setEndsAt(saleToEdit.endsAt ? new Date(saleToEdit.endsAt) : undefined);
    setDiscountPercent(saleToEdit.discountPercent || 0);
    setEditDialogOpen(true);
  };

  // Admin submit with toast
  const submitSale = async () => {
    const method = isEditing ? 'PUT' : 'POST';
    const action = isEditing ? 'update' : 'create';

    const promise = (async () => {
      setSubmitting(true);
      try {
        const body = isEditing
          ? { _id: editingSaleId, name, productIds: selectedProductIds, endsAt: endsAt?.toISOString(), discountPercent }
          : { name, productIds: selectedProductIds, endsAt: endsAt?.toISOString(), discountPercent };

        const res = await fetch('/api/sale', {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        let json: unknown = null;
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          try {
            json = await res.json();
          } catch {}
        }

        const parsed =
          json && typeof json === 'object'
            ? (json as { success?: boolean; error?: string })
            : undefined;

        if (!res.ok || (parsed && parsed.success === false)) {
          throw new Error(parsed?.error || `Failed to ${action} sale (${res.status})`);
        }

        resetForm();
        await fetchSale();
        setEditDialogOpen(false);
        return parsed;
      } finally {
        setSubmitting(false);
      }
    })();

    toast.promise(promise, {
      loading: `${isEditing ? 'Updating' : 'Creating'} sale...`,
      success: `Sale ${isEditing ? 'updated' : 'created'} successfully!`,
      error: (err) => err?.message || `Failed to ${action} sale`,
    });
  };

  // Open delete confirmation dialog
  const openDeleteDialog = (saleId: string, saleName: string) => {
    setSaleToDelete({ id: saleId, name: saleName });
    setDeleteDialogOpen(true);
  };

  // Delete sale function
  const deleteSale = async () => {
    if (!saleToDelete) return;

    const promise = (async () => {
      const res = await fetch('/api/sale', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: saleToDelete.id }),
      });

      let json: unknown = null;
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        try {
          json = await res.json();
        } catch {}
      }

      const parsed =
        json && typeof json === 'object'
          ? (json as { success?: boolean; error?: string })
          : undefined;

      if (!res.ok || (parsed && parsed.success === false)) {
        throw new Error(parsed?.error || `Failed to delete sale (${res.status})`);
      }

      await fetchSale();
      setDeleteDialogOpen(false);
      setSaleToDelete(null);
      return parsed;
    })();

    toast.promise(promise, {
      loading: 'Deleting sale...',
      success: `Sale "${saleToDelete.name}" deleted successfully!`,
      error: (err) => err?.message || 'Failed to delete sale',
    });
  };
  return (
    <section className="max-w-[85rem] mx-auto px-8 sm:px-6 py-8">
      <PageHeader title="Sale" />

      {/* Sale Banner */}
      <div className="relative w-full mb-6 rounded-xl overflow-hidden">
        {/* Desktop */}
        <div className="hidden sm:block w-full">
          <Image
            src="/sale-banner-Desktop.webp"
            alt="11.11 Mega Sale"
            width={1920}
            height={480}
            className="w-full h-auto"
            sizes="100vw"
            priority
          />
        </div>
        {/* Mobile */}
        <div className="block sm:hidden w-full">
          <Image
            src="/sale-banner-mobile.webp"
            alt="11.11 Mega Sale"
            width={800}
            height={1000}
            className="w-full h-auto"
            sizes="100vw"
            priority
          />
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        {isAdmin && (
          <div className="flex gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90 text-white"
                  onClick={() => {
                    setIsEditing(false);
                    resetForm();
                  }}
                >
                  Add New Sale
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[80vw] max-h-[80vh] w-full sm:max-w-4xl">
                <DialogHeader>
                  <DialogTitle>{isEditing ? 'Edit Sale' : 'Configure Sale'}</DialogTitle>
                </DialogHeader>

                {/* Scrollable Body */}
                <ScrollArea className="h-[70vh] pr-4">
                  <div className="space-y-6">
                    {/* Sale Name */}
                    <div>
                      <h3 className="font-semibold mb-2">Sale Name</h3>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="e.g., Summer Mega Sale"
                      />
                    </div>

                    {/* Discount and End Date in a row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold mb-2">Discount (%)</h3>
                        <input
                          type="number"
                          min={0}
                          max={95}
                          step={1}
                          value={discountPercent}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '') {
                              setDiscountPercent('');
                            } else {
                              const numValue = Number(value);
                              if (!isNaN(numValue)) {
                                setDiscountPercent(Math.max(0, Math.min(95, numValue)));
                              }
                            }
                          }}
                          className="w-full border rounded-lg px-3 py-2"
                          placeholder="e.g., 15"
                        />
                        <p className="text-xs text-gray-500 mt-1">How much off? (0–95)</p>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">Ends At</h3>
                        <DateTimePicker
                          date={endsAt}
                          onDateChange={setEndsAt}
                          placeholder="Select end date and time"
                        />
                      </div>
                    </div>

                    {/* Product Search */}
                    <div>
                      <h3 className="font-semibold mb-2">Select Products</h3>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Search products..."
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-logo)]"
                        />
                      </div>
                    </div>

                    {/* Selected Products as Cards */}
                    {selectedProductIds.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-3">
                          Selected Products ({selectedProductIds.length})
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                          {selectedProductIds.map((id) => {
                            const prod = allProducts.find((ap) => ap._id === id);
                            if (!prod) return null;
                            return (
                              <div
                                key={id}
                                className="relative border rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition group"
                              >
                                <button
                                  onClick={() =>
                                    setSelectedProductIds((prev) =>
                                      prev.filter((pid) => pid !== id),
                                    )
                                  }
                                  className="absolute top-2 right-2 z-10 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                  aria-label={`Remove ${prod.name}`}
                                >
                                  <X className="w-4 h-4" />
                                </button>
                                <Image
                                  src={prod.images?.[0] ?? '/placeholder.png'}
                                  alt={prod.name}
                                  width={200}
                                  height={200}
                                  className="w-full h-32 object-cover"
                                />
                                <div className="p-2">
                                  <p className="text-sm font-medium line-clamp-2">{prod.name}</p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    Rs. {prod.price.toFixed(2)}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Search Results as Cards */}
                    {query.trim() && (
                      <div>
                        <h3 className="font-semibold mb-3">Search Results</h3>
                        <ScrollArea className="h-[400px] w-full rounded-md border p-3">
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {filteredProducts.length > 0 ? (
                              filteredProducts.slice(0, 20).map((p) => {
                                const checked = selectedProductIds.includes(p._id);
                                return (
                                  <div
                                    key={p._id}
                                    onClick={() =>
                                      setSelectedProductIds((prev) =>
                                        checked
                                          ? prev.filter((id) => id !== p._id)
                                          : [...prev, p._id],
                                      )
                                    }
                                    className={`relative border rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition ${
                                      checked
                                        ? 'ring-2 ring-[var(--color-logo)] bg-blue-50'
                                        : 'bg-white'
                                    }`}
                                  >
                                    {checked && (
                                      <div className="absolute top-2 left-2 z-10 bg-[var(--color-logo)] text-white rounded-full p-1">
                                        <svg
                                          className="w-4 h-4"
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                        >
                                          <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                          />
                                        </svg>
                                      </div>
                                    )}
                                    <Image
                                      src={p.images?.[0] ?? '/placeholder.png'}
                                      alt={p.name}
                                      width={200}
                                      height={200}
                                      className="w-full h-32 object-cover"
                                    />
                                    <div className="p-2">
                                      <p className="text-sm font-medium line-clamp-2">{p.name}</p>
                                      <p className="text-xs text-gray-500 mt-1">
                                        Rs. {p.price.toFixed(2)}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <p className="text-gray-500 text-sm col-span-full text-center py-8">
                                No products found.
                              </p>
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <Button variant="outline" onClick={resetForm}>
                        Reset
                      </Button>
                      <Button
                        onClick={submitSale}
                        className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90 text-white"
                        disabled={
                          submitting || selectedProductIds.length === 0 || !endsAt || !name.trim()
                        }
                      >
                        {submitting ? 'Saving...' : isEditing ? 'Update Sale' : 'Save Sale'}
                      </Button>
                    </div>
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {/* Active Sales List */}
      {isAdmin && sales.length > 0 && (
        <div className="mb-6 space-y-4">
          <h3 className="text-lg font-semibold">Active Sales ({sales.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sales.map((saleItem) => (
              <div key={saleItem._id} className="border rounded-lg p-4 bg-white shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-lg">{saleItem.name}</h4>
                    <p className="text-sm text-gray-600">{saleItem.discountPercent}% OFF</p>
                  </div>
                  <Badge
                    className="bg-(--color-logo) hover:bg-(--color-logo)"
                    variant={saleItem.active ? 'default' : 'secondary'}
                  >
                    {saleItem.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  Ends: {new Date(saleItem.endsAt).toLocaleString()}
                </p>
                <p className="text-xs text-gray-600 mb-3">
                  Products: {saleItem.productIds?.length || 0} | Categories:{' '}
                  {saleItem.categorySlugs?.length || 0}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 hover:bg-[var(--color-logo)] hover:text-white"
                    onClick={() => startEdit(saleItem)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => openDeleteDialog(saleItem._id, saleItem.name)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <Loading />
        ) : products.length === 0 ? (
          <p className="text-gray-500">No Sales Available this time </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-8 sm:mt-10 max-w-[85rem] mx-auto">
            {products.map((product) => {
              // Find the best applicable sale for this product
              const applicableSales = sales.filter((sale) => {
                const matchesProduct = sale.productIds?.includes(product._id);
                const matchesCategory = sale.categorySlugs?.includes(
                  typeof product.category === 'string'
                    ? product.category
                    : product.category?.slug || '',
                );
                return matchesProduct || matchesCategory;
              });

              // Get the sale with highest discount
              const bestSale = applicableSales.reduce<SaleConfig | null>((best, current) => {
                if (!best) return current;
                const currentDiscount = current.discountPercent || 0;
                const bestDiscount = best.discountPercent || 0;
                return currentDiscount > bestDiscount ? current : best;
              }, null);

              return (
                <div key={product._id} className="relative">
                  <ProductCard
                    id={product._id}
                    name={product.name}
                    price={product.price}
                    img={product.images ?? []}
                    rating={product.rating}
                    href={`/product/${product.slug}`}
                    variants={product.variants}
                    discount={bestSale?.discountPercent}
                    saleEndsAt={bestSale?.endsAt}
                    onQuickView={() =>
                      setQuickViewProduct(
                        transformProductForQuickView(product, bestSale || undefined),
                      )
                    }
                    product={product}
                    hideActions={false}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-8">
        <Link
          href="/products"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[var(--color-logo)] text-white"
        >
          Browse All Products
        </Link>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Sale</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete the sale {saleToDelete?.name}? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setSaleToDelete(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="destructive" onClick={deleteSale}>
                Delete Sale
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Sale Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
              <DialogContent className="max-w-[80vw] max-h-[80vh] w-full sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit Sale</DialogTitle>
          </DialogHeader>

          <ScrollArea className="h-[70vh] pr-4">
            <div className="space-y-6">
              {/* Sale Name */}
              <div>
                <h3 className="font-semibold mb-2">Sale Name</h3>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="e.g., Summer Mega Sale"
                />
              </div>

              {/* Discount and End Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Discount (%)</h3>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    step={1}
                    value={discountPercent}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '') {
                        setDiscountPercent('');
                      } else {
                        const numValue = Number(value);
                        if (!isNaN(numValue)) {
                          setDiscountPercent(Math.max(0, Math.min(95, numValue)));
                        }
                      }
                    }}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="e.g., 15"
                  />
                  <p className="text-xs text-gray-500 mt-1">How much off? (0–95)</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Ends At</h3>
                  <DateTimePicker
                    date={endsAt}
                    onDateChange={setEndsAt}
                    placeholder="Select end date and time"
                  />
                </div>
              </div>

              {/* Product Search */}
              <div>
                <h3 className="font-semibold mb-2">Select Products</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-logo)]"
                  />
                </div>
              </div>

              {/* Selected Products */}
              {selectedProductIds.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">
                    Selected Products ({selectedProductIds.length})
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {selectedProductIds.map((id) => {
                      const prod = allProducts.find((ap) => ap._id === id);
                      if (!prod) return null;
                      return (
                        <div
                          key={id}
                          className="relative border rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition group"
                        >
                          <button
                            onClick={() =>
                              setSelectedProductIds((prev) => prev.filter((pid) => pid !== id))
                            }
                            className="absolute top-2 right-2 z-10 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label={`Remove ${prod.name}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <Image
                            src={prod.images?.[0] ?? '/placeholder.png'}
                            alt={prod.name}
                            width={200}
                            height={200}
                            className="w-full h-32 object-cover"
                          />
                          <div className="p-2">
                            <p className="text-sm font-medium line-clamp-2">{prod.name}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              Rs. {prod.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Search Results */}
              {query.trim() && (
                <div>
                  <h3 className="font-semibold mb-3">Search Results</h3>
                  <ScrollArea className="h-[400px] w-full rounded-md border p-3">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {filteredProducts.length > 0 ? (
                        filteredProducts.slice(0, 20).map((p) => {
                          const checked = selectedProductIds.includes(p._id);
                          return (
                            <div
                              key={p._id}
                              onClick={() =>
                                setSelectedProductIds((prev) =>
                                  checked ? prev.filter((id) => id !== p._id) : [...prev, p._id],
                                )
                              }
                              className={`relative border rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition ${
                                checked ? 'ring-2 ring-[var(--color-logo)] bg-blue-50' : 'bg-white'
                              }`}
                            >
                              {checked && (
                                <div className="absolute top-2 left-2 z-10 bg-[var(--color-logo)] text-white rounded-full p-1">
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path
                                      fillRule="evenodd"
                                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </div>
                              )}
                              <Image
                                src={p.images?.[0] ?? '/placeholder.png'}
                                alt={p.name}
                                width={200}
                                height={200}
                                className="w-full h-32 object-cover"
                              />
                              <div className="p-2">
                                <p className="text-sm font-medium line-clamp-2">{p.name}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  Rs. {p.price.toFixed(2)}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-gray-500 text-sm col-span-full text-center py-8">
                          No products found.
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end  gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  className="hover:bg-(--color-logo)"
                  onClick={() => {
                    resetForm();
                    setEditDialogOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={submitSale}
                  className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90 text-white"
                  disabled={
                    submitting || selectedProductIds.length === 0 || !endsAt || !name.trim()
                  }
                >
                  {submitting ? 'Saving...' : 'Update Sale'}
                </Button>
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* QuickView Modal */}
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </section>
  );
}
