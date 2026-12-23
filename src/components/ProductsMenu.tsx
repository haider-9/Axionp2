'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import CatalogNavMenu from './CatalogNavMenu';
import NavImageCards from './NavImageCards';

interface Category {
  _id: string;
  name: string;
  slug: string;
  subcategories?: string[];
}

const featuredProducts = [
  {
    name: 'Architectural Linear Pendant',
    href: '/product/led-linear-hanging-bar-light-30w-architectural-recessed-pendant-ceiling-lamp',
    image: '/pics/linear_hanging_bar_light.webp',
  },
  {
    name: 'Pendant Lights',
    href: '/category/indoor-lighting?subcategory=pendant-lights',
    image: '/pics/hanging_lights.webp',
  },
  {
    name: 'COB Track Lighting',
    href: '/product/cob-led-track-light',
    image: '/pics/track_light.webp',
  },
];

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
  return (
    <>
      {category ? (
        <>
          <p className="mb-3 text-sm font-semibold text-slate-900">{category.name}</p>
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
          <p className="mb-3 text-sm font-semibold text-slate-900">Featured products</p>
          {open && <NavImageCards cards={featuredProducts} onNavigate={close} />}
        </>
      )}
    </>
  );
}
