'use client';

import { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import Loading from '@/loading';
import { getImageUrl } from '@/lib/utils';
import { MAX_PROJECT_PRODUCTS, MAX_PROJECT_PRODUCT_TITLE_LENGTH, type ProjectProductPreview } from '@/lib/projectProducts';

type SearchResult = { key: string; products: ProjectProductPreview[]; pages: number; failed?: boolean };

export default function ProjectProductSelector({ selected, onChange, titles, onTitlesChange, initialProducts = [] }: {
  selected: string[];
  onChange: (ids: string[]) => void;
  titles: Record<string, string>;
  onTitlesChange: (titles: Record<string, string>) => void;
  initialProducts?: ProjectProductPreview[];
}) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const search = query.trim();
  const key = JSON.stringify([search, page, attempt]);

  useEffect(() => {
    const request = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ view: 'card', page: String(page), limit: '12', q: search });
        const response = await fetch(`/api/products?${params}`, { signal: request.signal });
        const data = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.data)) throw new Error('Product search failed');
        if (!request.signal.aborted) {
          setResult({ key, products: data.data, pages: data.pagination?.totalPages ?? 1 });
        }
      } catch {
        if (!request.signal.aborted) setResult({ key, products: [], pages: 1, failed: true });
      }
    }, search ? 250 : 0);

    return () => {
      clearTimeout(timeout);
      request.abort();
    };
  }, [key, page, search]);

  const current = result?.key === key ? result : null;
  const selectedNames = new Map(initialProducts.map((product) => [product._id, product.name]));
  const remove = (id: string) => onChange(selected.filter((value) => value !== id));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Products used in this project</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {selected.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-2" aria-label="Selected products">
            {selected.map((id) => {
              const name = picked[id] ?? selectedNames.get(id) ?? 'Unavailable product';
              const titleId = `${searchId}-title-${id}`;
              return (
                <li key={id} className="min-w-0 rounded-md border border-brand-border bg-brand-tint p-3">
                  <div className="mb-2 flex items-start justify-between gap-2 text-sm text-brand-ink">
                    <span className="wrap-anywhere font-medium">{name}</span>
                    <Button variant="ghost" size="icon" type="button" className="size-7" aria-label={`Remove ${name}`} onClick={() => remove(id)}>
                      <X aria-hidden="true" />
                    </Button>
                  </div>
                  <label htmlFor={titleId} className="mb-1 block text-xs font-medium text-brand-ink">
                    Display title (optional)<span className="sr-only"> for {name}</span>
                  </label>
                  <Input
                    id={titleId}
                    value={titles[id] ?? ''}
                    placeholder={name}
                    maxLength={MAX_PROJECT_PRODUCT_TITLE_LENGTH}
                    className="bg-white"
                    onChange={(event) => onTitlesChange({ ...titles, [id]: event.target.value })}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.preventDefault();
                    }}
                  />
                </li>
              );
            })}
          </ul>
        )}
        <div className="space-y-1.5">
          <label htmlFor={searchId} className="text-sm font-medium">Search products</label>
          <Input
            id={searchId}
            type="search"
            value={query}
            placeholder="Search by product name"
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.preventDefault();
            }}
          />
        </div>
        {selected.length >= MAX_PROJECT_PRODUCTS && (
          <p role="status" className="text-sm text-muted-foreground">You can select up to {MAX_PROJECT_PRODUCTS} products.</p>
        )}
        {!current ? (
          <Loading sizeFactor={0.28} label="Loading products" />
        ) : current.failed ? (
          <Button type="button" variant="outline" onClick={() => setAttempt((value) => value + 1)}>
            Retry loading products
          </Button>
        ) : current.products.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {current.products.map((product) => {
              const checked = selected.includes(product._id);
              const id = `${searchId}-${product._id}`;
              return (
                <li key={product._id} className="flex items-center gap-3 rounded-md border p-2.5">
                  <Checkbox
                    id={id}
                    checked={checked}
                    disabled={!checked && selected.length >= MAX_PROJECT_PRODUCTS}
                    onCheckedChange={(value) => {
                      if (value === true) {
                        setPicked((names) => ({ ...names, [product._id]: product.name }));
                        onChange([...selected, product._id]);
                      } else {
                        remove(product._id);
                      }
                    }}
                  />
                  <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm">
                    <Image
                      src={getImageUrl(product.images?.[0] ?? '')}
                      alt=""
                      width={40}
                      height={40}
                      className="size-10 shrink-0 rounded object-cover"
                    />
                    <span className="wrap-anywhere">{product.name}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No products found.</p>
        )}
        {current && !current.failed && (current.pages > 1 || page > 1) && (
          <div className="flex items-center justify-between gap-2" aria-label="Product search pagination">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-center text-sm text-muted-foreground">Page {page} of {Math.max(page, current.pages)}</span>
            <Button type="button" variant="outline" size="sm" disabled={page >= current.pages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
