'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ServiceItem } from '@/lib/services';
import CatalogNavMenu from './CatalogNavMenu';

export default function ServicesMenu({
  active,
  services,
}: {
  active: boolean;
  services: ServiceItem[];
}) {
  const entries = services.map((service) => ({
    name: service.name,
    href: `/services/${service.slug}`,
    hasPreview: false,
  }));

  return (
    <CatalogNavMenu
      label="Services"
      href="/services"
      active={active}
      entries={entries}
      renderPreview={() => <ServicesPreview services={services} />}
    />
  );
}

function ServicesPreview({ services }: { services: ServiceItem[] }) {
  return (
    <>
      <p className="mb-3 text-sm font-semibold text-slate-900">What we do</p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
        {services.slice(0, 12).map((service) => (
          <li key={service.slug}>
            <Link
              href={`/services/${service.slug}`}
              className="block rounded-md py-2 text-sm text-slate-700 hover:text-brand hover:underline"
            >
              {service.name}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/services"
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
      >
        View all services
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </>
  );
}
