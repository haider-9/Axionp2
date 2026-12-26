'use client';

import type { ServiceItem } from '@/lib/services';
import CatalogNavMenu from './CatalogNavMenu';
import NavImageCards from './NavImageCards';

export default function ServicesMenu({
  active,
  services,
}: {
  active: boolean;
  services: ServiceItem[];
}) {
  const featuredServices = services.slice(0, 4).map(service => ({
    name: service.name,
    href: `/services/${service.slug}`,
    image: service.cardImage || service.mainImage || service.image,
  }));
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
      renderPreview={(_entry, open, close) => (
        <>
          <p className="mb-3 text-sm font-semibold text-slate-900">Our services</p>
          {open && (
            <NavImageCards
              cards={featuredServices}
              onNavigate={close}
              imageAspectClassName="aspect-[4/5]"
              imageSizes="(min-width: 1280px) 180px, 18vw"
              gridClassName="grid-cols-4"
            />
          )}
        </>
      )}
    />
  );
}
