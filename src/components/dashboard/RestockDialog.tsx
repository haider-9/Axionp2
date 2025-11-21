'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Package, AlertCircle, Loader2, Plus, Minus } from 'lucide-react';

// Lightweight types for nested variant structures
interface VariantOptionLike {
  _id?: string;
  label?: string;
  value?: string;
  stock?: number | string;
  sku?: string;
  subVariants?: Array<{
    options?: VariantOptionLike[];
  }>;
  subSubVariants?: Array<{
    options?: VariantOptionLike[];
  }>;
  options?: VariantOptionLike[];
}

interface VariantLike {
  name?: string;
  options?: VariantOptionLike[];
}

interface RestockItem {
  id: string;
  label: string;
  stock: number;
}

interface RestockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productSlug: string | null;
  onSuccess?: () => void;
}

export default function RestockDialog({
  open,
  onOpenChange,
  productSlug,
  onSuccess,
}: RestockDialogProps) {
  const [loading, setLoading] = useState(false);
  const [restockItems, setRestockItems] = useState<RestockItem[]>([]);
  const [initialLoad, setInitialLoad] = useState(false);

  // Load product variants when dialog opens
  const loadProductVariants = async (slug: string) => {
    setLoading(true);
    setRestockItems([]);

    try {
      const res = await fetch(`/api/admin/products/${slug}`);
      if (!res.ok) throw new Error('Failed to fetch product details');
      const json = await res.json();
      const product = json.data;

      const items: RestockItem[] = [];

      const recurseOption = (opt: VariantOptionLike, path: string[]) => {
        // If this option has nested sub-variants
        if (opt.subVariants && Array.isArray(opt.subVariants) && opt.subVariants.length > 0) {
          opt.subVariants.forEach((sv) => {
            if (sv.options && Array.isArray(sv.options)) {
              sv.options.forEach((subOpt) =>
                recurseOption(subOpt, [...path, subOpt.label || subOpt.value || '']),
              );
            }
          });
          return;
        }

        // If this option has subSubVariants
        if (
          opt.subSubVariants &&
          Array.isArray(opt.subSubVariants) &&
          opt.subSubVariants.length > 0
        ) {
          opt.subSubVariants.forEach((ssv) => {
            if (ssv.options && Array.isArray(ssv.options)) {
              ssv.options.forEach((subOpt) =>
                recurseOption(subOpt, [...path, subOpt.label || subOpt.value || '']),
              );
            }
          });
          return;
        }

        // Leaf option
        const label = path.join(' - ').replace(/ - $/, '');
        const id = opt._id ? String(opt._id) : opt.sku || `${opt.value || opt.label}`;
        const stock = typeof opt.stock === 'number' ? opt.stock : Number(opt.stock || 0);
        items.push({ id, label, stock });
      };

      if (product.variants && Array.isArray(product.variants)) {
        product.variants.forEach((variant: VariantLike) => {
          if (variant.options && Array.isArray(variant.options)) {
            variant.options.forEach((option) => {
              recurseOption(option, [option.label || option.value || '']);
            });
          }
        });
      }

      setRestockItems(items);
    } catch (error) {
      console.error('Error loading product for restock:', error);
      toast.error('Failed to load product variants');
      setRestockItems([]);
    } finally {
      setLoading(false);
      setInitialLoad(true);
    }
  };

  // Load variants when dialog opens with a product slug
  useEffect(() => {
    if (open && productSlug && !initialLoad) {
      loadProductVariants(productSlug);
    }
  }, [open, productSlug, initialLoad]);

  // Reset state when dialog closes
  useEffect(() => {
    if (!open && initialLoad) {
      const timer = setTimeout(() => {
        setInitialLoad(false);
        setRestockItems([]);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [open, initialLoad]);

  // Save restock changes
  const handleSave = async () => {
    if (!productSlug) return;
    setLoading(true);

    try {
      const payload = { stocks: restockItems.map((it) => ({ id: it.id, stock: it.stock })) };
      const res = await fetch(`/api/admin/products/${productSlug}/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to update stocks');
      const js = await res.json();

      if (js.success) {
        toast.success('Stock levels updated successfully');
        onOpenChange(false);
        onSuccess?.();
      } else {
        throw new Error(js.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Restock save error:', error);
      toast.error('Failed to update stock levels');
    } finally {
      setLoading(false);
    }
  };

  // Update stock for a specific item
  const updateStock = (id: string, value: number) => {
    setRestockItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stock: Math.max(0, value) } : item)),
    );
  };

  // Bulk actions
  const setAllStocks = (value: number) => {
    setRestockItems((prev) => prev.map((item) => ({ ...item, stock: Math.max(0, value) })));
  };

  const incrementAll = (amount: number) => {
    setRestockItems((prev) =>
      prev.map((item) => ({ ...item, stock: Math.max(0, item.stock + amount) })),
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[95vw] sm:w-full h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Package className="w-5 h-5 text-(--color-logo)" />
            Restock Product Variants
          </DialogTitle>
          <DialogDescription>
            Update stock quantities for all product variants and options below.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-hidden">
          {loading && !initialLoad ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-(--color-logo)" />
            </div>
          ) : restockItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <AlertCircle className="w-12 h-12 mb-3 text-gray-300" />
              <p className="text-sm font-medium">No variant items found</p>
              <p className="text-xs">This product may not have variants configured</p>
            </div>
          ) : (
            <div className="flex flex-col h-full gap-4">
              {/* Bulk Actions */}
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3 border border-gray-200 flex-shrink-0">
                <Label className="text-sm font-semibold text-gray-700">Quick Actions</Label>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAllStocks(0)}
                    disabled={loading}
                    className="hover:bg-(--color-logo)"
                  >
                    Set All to 0
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAllStocks(10)}
                    disabled={loading}
                    className="hover:bg-(--color-logo)"
                  >
                    Set All to 10
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => incrementAll(5)}
                    disabled={loading}
                    className="hover:bg-(--color-logo)"
                  >
                    Add 5 to All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => incrementAll(10)}
                    disabled={loading}
                    className="hover:bg-(--color-logo)"
                  >
                    Add 10 to All
                  </Button>
                </div>
              </div>

              {/* Stock Items List */}
              <div className="flex-1 min-h-0">
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-3 pb-4">
                    {restockItems.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <Label
                            htmlFor={`stock-${item.id}`}
                            className="text-sm font-medium text-gray-900 block leading-relaxed break-words"
                            title={item.label}
                          >
                            {item.label || `Variant ${index + 1}`}
                          </Label>
                          <p className="text-xs text-gray-500 mt-1">
                            Current: {item.stock} unit{item.stock !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 justify-center sm:justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateStock(item.id, item.stock - 1)}
                            disabled={loading || item.stock <= 0}
                            className="h-8 w-8 p-0 flex-shrink-0 text-xs hover:bg-(--color-logo)"
                          >
                            <Minus/>
                          </Button>
                          <Input
                            id={`stock-${item.id}`}
                            type="number"
                            min={0}
                            value={item.stock}
                            onChange={(e) => updateStock(item.id, Number(e.target.value || 0))}
                            disabled={loading}
                            className="w-16 sm:w-20 text-center flex-shrink-0 text-sm"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateStock(item.id, item.stock + 1)}
                            disabled={loading}
                            className="h-8 w-8 p-0 flex-shrink-0 text-xs hover:bg-(--color-logo)"
                          >
                            <Plus/>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 flex-shrink-0 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading || restockItems.length === 0}
            className="bg-(--color-logo) hover:bg-(--color-logo)/90"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
