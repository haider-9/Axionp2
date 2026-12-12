'use client';

import Loading from '@/loading';
import { useEffect, useId, useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Minus, Plus, RotateCcw } from 'lucide-react';

interface RestockItem {
  id: string;
  label: string;
  stock: number;
}

interface RestockProduct {
  name: string;
  items: RestockItem[];
}

interface RestockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productSlug: string | null;
  onSuccess?: () => void;
}

const filters = [
  { value: 'all', label: 'All stock' },
  { value: 'low', label: 'Low stock' },
  { value: 'edited', label: 'Edited' },
] as const;

export default function RestockDialog({ open, onOpenChange, productSlug, onSuccess }: RestockDialogProps) {
  const [saving, setSaving] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!saving || next) onOpenChange(next); }}>
      <DialogContent
        showCloseButton={!saving}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden rounded-xl bg-slate-50 p-0 sm:max-w-[48rem]"
      >
        {productSlug ? (
          <RestockForm
            key={productSlug}
            slug={productSlug}
            saving={saving}
            setSaving={setSaving}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        ) : (
          <DialogHeader className="p-6">
            <DialogTitle>Restock inventory</DialogTitle>
            <DialogDescription>Select a product to update its stock.</DialogDescription>
          </DialogHeader>
        )}
      </DialogContent>
    </Dialog>
  );
}

function RestockForm({ slug, saving, setSaving, onClose, onSuccess }: {
  slug: string;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const inputPrefix = useId();
  const [product, setProduct] = useState<RestockProduct | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<(typeof filters)[number]['value']>('all');
  const [bulkQuantity, setBulkQuantity] = useState('10');
  const [attempt, setAttempt] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [conflict, setConflict] = useState(false);
  const url = `/api/admin/products/${encodeURIComponent(slug)}/restock`;

  useEffect(() => {
    const request = new AbortController();
    fetch(url, { signal: request.signal, cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || 'Could not load stock.');
        if (!request.signal.aborted) setProduct(result.data);
      })
      .catch((error) => {
        if (!request.signal.aborted) setLoadError(error.message || 'Could not load stock.');
      });
    return () => request.abort();
  }, [url, attempt]);

  const items = product?.items ?? [];
  const getValue = (item: RestockItem) => draft[item.id] ?? String(item.stock);
  const quantity = (value: string) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
  const edits = items.filter((item) => quantity(getValue(item)) !== item.stock);
  const invalid = edits.some((item) => quantity(getValue(item)) === null);
  const lowCount = items.filter((item) => item.stock <= 5).length;
  const visible = filter === 'edited' ? edits : filter === 'low' ? items.filter((item) => item.stock <= 5) : items;
  const bulk = quantity(bulkQuantity);
  const delta = edits.reduce((total, item) => total + ((quantity(getValue(item)) ?? item.stock) - item.stock), 0);

  const edit = (id: string, value: string) => {
    setDraft((current) => ({ ...current, [id]: value }));
  };

  const applyBulk = (add: boolean) => {
    if (bulk === null) return;
    setDraft(Object.fromEntries(items.map((item) => [
      item.id, String(add ? Math.min(Number.MAX_SAFE_INTEGER, (quantity(getValue(item)) ?? item.stock) + bulk) : bulk),
    ])));
  };

  const reload = () => {
    setProduct(null);
    setDraft({});
    setLoadError('');
    setSaveError('');
    setConflict(false);
    setFilter('all');
    setAttempt((current) => current + 1);
  };

  const save = async () => {
    if (!edits.length || invalid || saving || conflict) return;
    setSaveError('');
    setSaving(true);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stocks: edits.map((item) => ({
            id: item.id, stock: quantity(getValue(item)), previousStock: item.stock,
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setConflict(response.status === 409);
        throw new Error(result.error || 'Could not save stock changes.');
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save stock changes.');
      return;
    } finally {
      setSaving(false);
    }
    toast.success('Stock updated');
    onClose();
    onSuccess?.();
  };

  return (
    <>
      <DialogHeader className="px-4 pt-5 pb-4 text-left sm:px-6">
        <DialogTitle className="pr-7 text-xl">Restock inventory</DialogTitle>
        <DialogDescription>{product?.name || 'Update the stock quantities for this product.'}</DialogDescription>
      </DialogHeader>

      {loadError ? (
        <div className="border-t px-4 py-8 text-sm sm:px-6" role="alert">
          <p className="mb-3">{loadError}</p>
          <Button variant="outline" onClick={reload}>Retry</Button>
        </div>
      ) : !product ? (
        <div role="status" className="flex items-center justify-center gap-2 border-t px-4 py-10 text-sm text-muted-foreground">
          <Loading inline sizeFactor={0.13} tone="inherit" decorative />
          Loading stock
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 border-y bg-white px-4 py-3 sm:px-6">
            <div role="group" aria-label="Stock filters" className="flex flex-wrap gap-1">
              {filters.map(({ value, label }) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-pressed={filter === value}
                  className={cn(filter === value && 'bg-brand-soft text-brand-ink hover:bg-brand-soft hover:text-brand-ink')}
                  onClick={() => setFilter(value)}
                >
                  {label}
                  {value === 'low' && <span className="tabular-nums">{lowCount}</span>}
                  {value === 'edited' && <span className="tabular-nums">{edits.length}</span>}
                </Button>
              ))}
            </div>
            {items.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor={`${inputPrefix}-bulk`} className="text-xs text-muted-foreground">Bulk quantity</Label>
                <Input
                  id={`${inputPrefix}-bulk`}
                  type="text"
                  inputMode="numeric"
                  value={bulkQuantity}
                  onChange={(event) => setBulkQuantity(event.target.value)}
                  className="h-8 w-17 text-center tabular-nums"
                  disabled={saving}
                />
                <Button type="button" size="sm" variant="outline" disabled={saving || bulk === null || bulk === 0} onClick={() => applyBulk(true)}>Add to all</Button>
                <Button type="button" size="sm" variant="outline" disabled={saving || bulk === null} onClick={() => applyBulk(false)}>Set all</Button>
              </div>
            )}
          </div>
          <div
            data-lenis-prevent
            role="region"
            aria-label="Stock entries"
            tabIndex={0}
            className="min-h-0 max-h-[min(52dvh,30rem)] overflow-y-auto overscroll-contain focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
          >
            <div className="divide-y px-4 sm:px-6">
              {visible.map((item, index) => {
                const name = item.label || 'Base stock';
                const value = quantity(getValue(item));
                const changed = value !== item.stock;
                const inputId = `${inputPrefix}-stock-${index}`;
                return (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                    <div className="min-w-0 flex-1 basis-42">
                      <Label htmlFor={inputId} className="block text-sm leading-snug">{name}</Label>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Current stock <span className="font-medium tabular-nums text-foreground">{item.stock.toLocaleString()}</span>
                        {item.stock <= 5 && (
                          <span className="ml-2 rounded-sm bg-amber-100 px-1.5 py-0.5 text-amber-900">
                            {item.stock <= 0 ? 'Out of stock' : 'Low stock'}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button type="button" size="icon" variant="outline" aria-label={`Decrease stock for ${name}`} disabled={saving || (value ?? item.stock) <= 0} onClick={() => edit(item.id, String(Math.max(0, (value ?? item.stock) - 1)))}>
                        <Minus aria-hidden />
                      </Button>
                      <Input
                        id={inputId}
                        aria-label={`New stock for ${name}`}
                        type="text"
                        inputMode="numeric"
                        value={getValue(item)}
                        aria-invalid={value === null}
                        onChange={(event) => edit(item.id, event.target.value)}
                        disabled={saving}
                        className={cn('w-20 text-center tabular-nums', changed && 'border-brand-border bg-brand-tint')}
                      />
                      <Button type="button" size="icon" variant="outline" aria-label={`Increase stock for ${name}`} disabled={saving || value === Number.MAX_SAFE_INTEGER} onClick={() => edit(item.id, String((value ?? item.stock) + 1))}>
                        <Plus aria-hidden />
                      </Button>
                    </div>
                  </div>
                );
              })}
              {visible.length === 0 && (
                <p className="py-7 text-center text-sm text-muted-foreground">
                  {filter === 'low' ? 'No entries have five units or fewer.' : 'No stock quantities have been edited.'}
                </p>
              )}
            </div>
          </div>
        </>
      )}

      <div className="space-y-2 border-t bg-white px-4 py-4 sm:px-6">
        {saveError && <p role="alert" className="text-sm text-red-800">{saveError}</p>}
        {invalid && <p role="alert" className="text-sm text-red-800">Enter a non-negative whole number for each edited entry.</p>}
        <DialogFooter className="items-stretch gap-y-3 sm:items-center">
          <p className="mr-auto text-sm text-muted-foreground" role="status">
            {product && (edits.length === 0 ? 'No pending changes' : (
              <><span className="font-medium text-foreground">{edits.length} edited</span>{!invalid && delta !== 0 && ` · ${delta > 0 ? '+' : '−'}${Math.abs(delta).toLocaleString()} units`}</>
            ))}
          </p>
          {conflict ? (
            <Button type="button" variant="outline" onClick={reload}><RotateCcw aria-hidden /> Reload stock</Button>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
              <Button type="button" variant="brand" onClick={save} disabled={saving || invalid || !edits.length}>
                {saving ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Saving…</> : 'Save stock'}
              </Button>
            </>
          )}
        </DialogFooter>
      </div>
    </>
  );
}
