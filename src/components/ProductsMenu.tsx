'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { CatalogProductCard } from '@/features/catalog/contracts';
import Loading from '@/loading';
import CatalogNavMenu from './CatalogNavMenu';
import NavImageCards from './NavImageCards';

interface Category {
  _id: string;
  name: string;
  slug: string;
  subcategories?: string[];
}

type FeaturedProduct = Pick<CatalogProductCard, '_id' | 'name' | 'slug' | 'images'>;

export default function ProductsMenu({ categories, active }: { categories: Category[]; active: boolean }) {
  const entries = categories.map((category) => ({
    ...category,
    href: `/category/${encodeURIComponent(category.slug)}`,
    hasPreview: Boolean(category.subcategories?.length),
  }));

  return (
    <CatalogNavMenu
      label="Products"
      href="/products"
      active={active}
      entries={entries}
      renderPreview={(category, open, close) => <ProductsPreview category={category} open={open} close={close} />}
    />
  );
}

function ProductsPreview({ category, open, close }: {
  category: Category | null;
  open: boolean;
  close: () => void;
}) {
  const [featured, setFeatured] = useState<FeaturedProduct[] | null>(null);

  useEffect(() => {
    if (!open || featured !== null) return;

    const request = new AbortController();
    fetch('/api/products?featured=true&view=card&limit=3', { signal: request.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error('Could not load featured products');
        }
        if (!request.signal.aborted) setFeatured(result.data);
      })
      .catch(() => {
        if (!request.signal.aborted) setFeatured([]);
      });

    return () => request.abort();
  }, [open, featured]);

  return (
    <>
      {category ? (
        <>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">{category.name}</h2>
          {Boolean(category.subcategories?.length) && (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
              {category.subcategories?.map((subcategory) => (
                <li key={subcategory}>
                  <Link
                    href={`/category/${encodeURIComponent(category.slug)}?${new URLSearchParams({
                      subcategory: subcategory.toLowerCase().replace(/\s+/g, '-'),
                    })}`}
                    className="block rounded-md py-2 text-sm text-slate-700 hover:text-brand hover:underline"
                    onClick={close}
                  >
                    {subcategory}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/category/${encodeURIComponent(category.slug)}`}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            onClick={close}
          >
            View all {category.name}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </>
      ) : (
        <>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Featured products</h2>
          {featured === null ? (
            open && <Loading sizeFactor={0.35} label="Loading featured products" />
          ) : featured.length > 0 ? (
            <NavImageCards
              cards={featured.map((product) => ({
                name: product.name,
                href: `/product/${encodeURIComponent(product.slug)}`,
                image: product.images?.[0],
              }))}
              onNavigate={close}
            />
          ) : (
            <Link href="/products" className="text-sm font-medium text-brand hover:underline" onClick={close}>
              Browse the catalog
            </Link>
          )}
        </>
      )}
    </>
  );
}
