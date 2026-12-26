'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardMetrics from './DashboardMetrics';
import { useActiveSales, type ActiveSale } from '@/contexts/ActiveSalesContext';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DateTimePicker } from '@/components/ui/date-time-picker';
import { Search, Tag, Edit, Trash2, Plus, CheckSquare, Square, X } from 'lucide-react';
import { toast } from 'sonner';
import Loading from '@/loading';
import ProductCard from '@/components/ProductCard';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  variants?: any[];
  category?: { name: string; slug: string } | null;
}

export default function SaleManagement() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const { sales, loading: salesLoading, refresh } = useActiveSales();
  const [loading, setLoading] = useState(true);
  const [productsAvailable, setProductsAvailable] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number | ''>(10);
  const [endsAt, setEndsAt] = useState<Date | undefined>(undefined);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/dashboard/products');
      const result = await response.json();
      if (!response.ok || !result.success || !Array.isArray(result.data)) throw new Error('Products unavailable');
      setAllProducts(result.data);
      setProductsAvailable(true);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    return allProducts
      .filter(p => p.category?.slug && !seen.has(p.category.slug) && seen.add(p.category.slug))
      .map(p => ({ name: p.category!.name, slug: p.category!.slug }));
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    let list = allProducts;
    if (categoryFilter) list = list.filter(p => p.category?.slug === categoryFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.category?.name.toLowerCase().includes(q));
    }
    return list;
  }, [allProducts, search, categoryFilter]);

  const resetForm = () => {
    setName(''); setDiscountPercent(10); setEndsAt(undefined);
    setSelectedProductIds([]); setIsEditing(false); setEditingSaleId(null);
    setSearch(''); setCategoryFilter('');
  };

  const openCreate = () => { resetForm(); setDialogOpen(true); };

  const openEdit = (sale: ActiveSale) => {
    setIsEditing(true); setEditingSaleId(sale._id); setName(sale.name);
    setDiscountPercent(sale.discountPercent || 0);
    setEndsAt(sale.endsAt ? new Date(sale.endsAt) : undefined);
    setSelectedProductIds(sale.productIds || []);
    setDialogOpen(true);
  };

  const selectAllProducts = () => setSelectedProductIds(allProducts.map(p => p._id));
  const selectAllFiltered = () => {
    const ids = filteredProducts.map(p => p._id);
    setSelectedProductIds(prev => Array.from(new Set([...prev, ...ids])));
  };
  const deselectAll = () => setSelectedProductIds([]);
  const toggleProduct = (id: string) =>
    setSelectedProductIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const selectedCount = selectedProductIds.length;

  const submitSale = async () => {
    if (!name.trim()) { toast.error('Sale name is required'); return; }
    if (!endsAt) { toast.error('End date is required'); return; }
    if (selectedCount === 0) { toast.error('Select at least one product'); return; }
    setSubmitting(true);
    const promise = (async () => {
      const body = isEditing
        ? { _id: editingSaleId, name, productIds: selectedProductIds, endsAt: endsAt.toISOString(), discountPercent }
        : { name, productIds: selectedProductIds, endsAt: endsAt.toISOString(), discountPercent };
      const res = await fetch('/api/sale', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
      await refresh(); setDialogOpen(false); resetForm(); return json;
    })();
    toast.promise(promise, {
      loading: isEditing ? 'Updating...' : 'Creating...',
      success: isEditing ? 'Sale updated!' : 'Sale created!',
      error: (err) => err?.message || 'Failed',
    });
    promise.finally(() => setSubmitting(false));
  };

  const confirmDelete = async () => {
    if (!saleToDelete) return;
    const promise = (async () => {
      const res = await fetch('/api/sale', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: saleToDelete.id }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed');
      await refresh(); setDeleteDialogOpen(false); setSaleToDelete(null); return json;
    })();
    toast.promise(promise, { loading: 'Deleting...', success: 'Deleted!', error: (e) => e?.message || 'Failed' });
  };

  const saleProductIds = new Set(sales.flatMap((sale) => sale.productIds ?? []));
  const saleCategories = new Set(sales.flatMap((sale) => sale.categorySlugs ?? []));
  const discountedCount = allProducts.filter((product) =>
    saleProductIds.has(product._id) || saleCategories.has(product.category?.slug ?? ''),
  ).length;
  const expiryCutoff = Date.now() + 3 * 86_400_000;
  const expiringCount = sales.filter((sale) => Date.parse(sale.endsAt) <= expiryCutoff).length;

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sale Management</h2>
          <p className="text-gray-600">Create and manage product sales and discounts</p>
        </div>
        <Button onClick={openCreate} className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90 w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> New Sale
        </Button>
      </div>

      {!loading && !salesLoading && (
        <DashboardMetrics metrics={[
          { label: 'Active promotions', value: sales.length, detail: 'Discounts live now', tone: 'brand' },
          { label: 'Discounted products', value: productsAvailable ? discountedCount : 'Unavailable', detail: 'Unique products across active promotions' },
          { label: 'Ending soon', value: expiringCount, detail: 'Promotions ending within 72 hours', tone: 'attention' },
        ]} />
      )}

      {/* Sales list */}
      <Card>
        <CardContent className="p-4 md:p-6">
          <h3 className="text-lg font-semibold mb-4">Active Sales <span className="text-sm font-normal text-gray-500">({sales.length})</span></h3>
          {loading || salesLoading ? <Loading sizeFactor={0.4} label="Loading sales" /> : sales.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Tag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium">No active sales</p>
              <p className="text-sm">Create your first sale to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sales.map(sale => (
                <div key={sale._id} className="border rounded-xl p-4 bg-white shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-lg">{sale.name}</h4>
                      <p className="text-2xl font-bold text-[var(--color-logo)]">{sale.discountPercent}% OFF</p>
                    </div>
                    <Badge className={sale.active ? 'bg-green-500' : 'bg-gray-400'}>{sale.active ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Ends: {new Date(sale.endsAt).toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mb-3">{sale.productIds?.length || 0} products</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(sale)}>
                      <Edit className="w-4 h-4 mr-1" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" className="flex-1" onClick={() => { setSaleToDelete({ id: sale._id, name: sale.name }); setDeleteDialogOpen(true); }}>
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="w-[96vw] max-w-[96vw] sm:max-w-[96vw] h-[92vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-5 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-xl">{isEditing ? 'Edit Sale' : 'Create New Sale'}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
            {/* Left — form */}
            <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-4 p-5 border-b lg:border-b-0 lg:border-r overflow-y-auto overflow-x-visible">
              <div className="space-y-1.5">
                <Label>Sale Name *</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. 12.12 Mega Sale" />
              </div>
              <div className="space-y-1.5">
                <Label>Discount % *</Label>
                <Input type="number" min={1} max={95} value={discountPercent}
                  onChange={e => setDiscountPercent(e.target.value === '' ? '' : Math.min(95, Math.max(0, Number(e.target.value))))}
                  placeholder="e.g. 15" />
              </div>
              <div className="space-y-1.5">
                <Label>Ends At *</Label>
                <div className="w-full">
                  <DateTimePicker date={endsAt} onDateChange={setEndsAt} placeholder="Pick end date" />
                </div>
              </div>

              {/* Selected tags */}
              <div className="border rounded-lg p-3 bg-gray-50 overflow-hidden" style={{maxHeight: '160px'}}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">{selectedCount === 0 ? 'No products selected' : `${selectedCount} selected`}</p>
                  {selectedCount > 0 && <button onClick={deselectAll} className="text-xs text-red-500 hover:underline">Clear all</button>}
                </div>
                <div className="flex flex-wrap gap-1 overflow-y-auto" style={{maxHeight: '100px'}}>
                  {selectedCount === 0 && <p className="text-xs text-gray-400 w-full text-center py-3">Select products →</p>}
                  {selectedProductIds.slice(0, 30).map(id => {
                    const p = allProducts.find(x => x._id === id);
                    if (!p) return null;
                    return (
                      <span key={id} className="inline-flex items-center gap-1 px-2 py-0.5 bg-brand-soft text-brand-strong rounded-full text-xs">
                        {p.name.length > 15 ? p.name.substring(0, 15) + '…' : p.name}
                        <button onClick={() => toggleProduct(id)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    );
                  })}
                  {selectedProductIds.length > 30 && <span className="text-xs text-gray-400">+{selectedProductIds.length - 30} more</span>}
                </div>
              </div>

              <Button onClick={submitSale} disabled={submitting || !name.trim() || !endsAt || selectedCount === 0}
                className="w-full bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90">
                {submitting ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Saving…</> : isEditing ? 'Update Sale' : 'Create Sale'}
              </Button>
            </div>

            {/* Right — product picker */}
            <div className="flex-1 flex flex-col p-5 overflow-hidden min-w-0">
              {/* Action buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-semibold text-sm">Select Products</span>
                <div className="flex gap-1.5 flex-wrap">
                  <Button type="button" size="sm" variant="outline" onClick={selectAllProducts} className="text-xs h-7 px-2 gap-1">
                    <CheckSquare className="w-3 h-3" /> All ({allProducts.length})
                  </Button>
                  {categoryFilter && (
                    <Button type="button" size="sm" variant="outline" onClick={selectAllFiltered} className="text-xs h-7 px-2 gap-1">
                      <CheckSquare className="w-3 h-3" /> Category
                    </Button>
                  )}
                  {selectedCount > 0 && (
                    <Button type="button" size="sm" variant="outline" onClick={deselectAll} className="text-xs h-7 px-2 gap-1 text-red-500 border-red-200">
                      <Square className="w-3 h-3" /> Clear
                    </Button>
                  )}
                </div>
              </div>

              {/* Search */}
              <div className="relative w-full mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-full" />
              </div>

              {/* Category filter */}
              <Select
                value={categoryFilter || '__all_categories__'}
                onValueChange={(value) => setCategoryFilter(value === '__all_categories__' ? '' : value)}
              >
                <SelectTrigger aria-label="Filter products by category" className="mb-2 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all_categories__">All categories</SelectItem>
                  {categories.map(({ slug, name }) => <SelectItem key={slug} value={slug}>{name}</SelectItem>)}
                </SelectContent>
              </Select>

              <p className="text-xs text-gray-500 mb-2">{filteredProducts.length} products · {selectedCount} selected</p>

              {/* Product grid — fills remaining height */}
              <div className="flex-1 overflow-y-auto border rounded-lg p-2">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {filteredProducts.map(p => {
                    const checked = selectedProductIds.includes(p._id);
                    return (
                      <div
                        key={p._id}
                        onClick={() => toggleProduct(p._id)}
                        className={`relative cursor-pointer rounded-xl transition-all ${
                          checked ? 'ring-2 ring-[var(--color-logo)] ring-offset-1' : ''
                        }`}
                      >
                        {checked && (
                          <div className="absolute top-2 left-2 z-20 bg-[var(--color-logo)] text-white rounded-full p-0.5 shadow">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                        <div className="pointer-events-none">
                          <ProductCard
                            id={p._id}
                            name={p.name}
                            price={p.price}
                            img={p.images?.[0] || '/logo.jpeg'}
                            href={`/product/${p.slug}`}
                            variants={p.variants as any}
                            hideActions
                            imageSizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 20vw"
                          />
                        </div>
                        <button
                          type="button"
                          aria-label={`${checked ? 'Deselect' : 'Select'} ${p.name}`}
                          aria-pressed={checked}
                          className="absolute inset-0 z-10 rounded-xl"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleProduct(p._id); }}
                        />
                      </div>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <p className="col-span-full text-center py-8 text-sm text-gray-400">No products found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Delete Sale</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Are you sure you want to delete <strong>{saleToDelete?.name}</strong>? This cannot be undone.</p>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete Sale</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
