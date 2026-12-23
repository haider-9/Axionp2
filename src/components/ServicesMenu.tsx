'use client';

import type { ServiceItem } from '@/lib/services';
import CatalogNavMenu from './CatalogNavMenu';
import NavImageCards from './NavImageCards';

const featuredServices = [
  {
    name: 'Linear Profile Lighting',
    href: '/services/linear-profile',
    image: '/services/linear-profile-lighting-installation.png',
  },
  {
    name: 'MEP Design & Material Planning',
    href: '/services/mep-design',
    image: '/services/mep-design-and-material-plan.jpg',
  },
  {
    name: 'Stretch Fabric Lighting',
    href: '/services/stretch-fabric',
    image: '/services/stretch-fabric-light-installation.png',
  },
  {
    name: 'Facade Lighting',
    href: '/services/facade-lighting',
    image: '/services/facade-light-installation.jpg',
  },
];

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
      showDropdownIcon={false}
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
