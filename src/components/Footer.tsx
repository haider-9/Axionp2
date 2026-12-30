import { Suspense } from 'react';
import Link from 'next/link';
import { getStorefrontCategories } from '@/features/catalog/server/storefront';
import { getPublishedServices } from '@/lib/servicesServer';
import { PROJECT_APPLICATIONS, projectApplicationPath } from '@/lib/projectApplications';
import { Phone, Mail, MapPin, Instagram, Facebook } from 'lucide-react';
import Image from 'next/image';

type FooterLink = { name: string; href: string; children?: FooterLink[] };

const supportLinks = [
  { name: 'Privacy Policy', href: '/privacy-policy' },
  { name: 'Terms & Conditions', href: '/terms-conditions' },
  { name: 'Shipping & Return Policy', href: '/shipping-policy' },
  { name: 'Dealers & Distributors', href: '/dealers' },
];

const projectLinks = PROJECT_APPLICATIONS.slice(0, 4).map(application => ({
  name: application,
  href: projectApplicationPath(application),
}));

function LinkGroup({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <nav aria-label={title} className="min-w-0 [overflow-wrap:anywhere]">
      <h3 className="mb-3 text-base font-bold sm:mb-4 sm:text-lg">{title}</h3>
      <ul className="space-y-1 sm:space-y-2">
        {links.map(link => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm hover:text-brand hover:underline sm:text-base">
              {link.name}
            </Link>
            {!!link.children?.length && (
              <ul className="my-1.5 space-y-1 border-l border-brand/30 pl-3 text-sm text-slate-600">
                {link.children.map(child => (
                  <li key={child.href}>
                    <Link href={child.href} prefetch={false} className="hover:text-brand hover:underline">
                      {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function QuickLinks({ categories, services }: {
  categories?: FooterLink[];
  services?: FooterLink[];
}) {
  return (
    <LinkGroup title="Quick Links" links={[
      { name: 'Home', href: '/' },
      { name: 'Products', href: '/products', children: categories },
      { name: 'Services', href: '/services', children: services },
      { name: 'Projects', href: '/projects', children: projectLinks },
      { name: 'Blog', href: '/blog' },
      { name: 'About Us', href: '/about' },
      { name: 'Contact', href: '/contact' },
    ]} />
  );
}

async function CatalogQuickLinks() {
  const [categories, services] = await Promise.all([
    getStorefrontCategories(),
    getPublishedServices().catch(error => {
      console.error('Unable to load footer services', error);
      return [];
    }),
  ]);

  return (
    <QuickLinks
      categories={categories.slice(0, 4).map(category => ({
        name: category.name,
        href: `/category/${encodeURIComponent(category.slug)}`,
      }))}
      services={services.slice(0, 4).map(service => ({
        name: service.name,
        href: `/services/${encodeURIComponent(service.slug)}`,
      }))}
    />
  );
}

const Footer = () => {
  const phone = process.env.NEXT_PUBLIC_PHONE || '';
  const email = process.env.NEXT_PUBLIC_EMAIL || '';

  return (
    <footer className="text-black mt-10 bg-white">
      {/* Main Footer Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8 ">
        <div className="max-w-7xl mx-auto">
          <div className="grid w-full grid-cols-1 gap-6 text-start sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
            {/* Column 1: Brand Information */}
            <div className="col-span-full flex items-center justify-between gap-4 lg:col-span-1 lg:flex-col lg:items-start lg:justify-start lg:gap-6">
              <div className="size-20 sm:size-24 lg:size-28 overflow-hidden flex items-center justify-start">
                <Link href={'/'} aria-label="Axion Lights home">
                  <Image
                    src={'/Logo.svg'}
                    alt="Axion Lights"
                    width={100}
                    height={100}
                    className="object-cover object-center "
                  />
                </Link>
              </div>

              {/* Social Media Icons */}
              <div className="flex space-x-3 sm:space-x-4 justify-start">
                <a
                  href="https://www.instagram.com/axionlights_"
                  aria-label="Axion Lights on Instagram"
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Instagram className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
                <a
                  href="https://www.facebook.com/share/14cF6qpnA6u/"
                  aria-label="Axion Lights on Facebook"
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Facebook className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
              </div>
            </div>

            <Suspense fallback={<QuickLinks />}>
              <CatalogQuickLinks />
            </Suspense>
            <LinkGroup title="Support" links={supportLinks} />

            <div className="min-w-0 [overflow-wrap:anywhere]">
              <h3 className="mb-3 text-base font-bold sm:mb-4 sm:text-lg">Contact Us</h3>
              <div className="space-y-2 sm:space-y-3 w-full">
                <a
                  href={`tel:+${phone}`}
                  className="flex items-center space-x-2 sm:space-x-3"
                >
                  <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-secondary)] flex-shrink-0" />
                  <span className="text-sm sm:text-base">+{phone}</span>
                </a>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center space-x-2 sm:space-x-3"
                >
                  <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-secondary)] flex-shrink-0" />
                  <span className="text-sm sm:text-base">{email}</span>
                </a>
                <a
                  href={`https://maps.app.goo.gl/17smj8fbhC46KKyw7`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start space-x-2 sm:space-x-3"
                >
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-secondary)] mt-1 flex-shrink-0" />
                  <span className=" text-sm sm:text-base">
                    Office 4-6 Basement Bismillah Market I-9/4 Islamabad Pakistan
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 mt-6 sm:mt-8">
          <div className="w-full py-4 sm:py-6">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-row justify-between items-center gap-2 sm:gap-8 text-center sm:text-left">
                <p> {new Date().getFullYear()} &copy; Axion All Rights Reserved.</p>
                <p className="text-xs sm:text-sm flex items-center gap-1">
                  Powered By
                  <span>
                    <a href="https://www.synctom.com" target="_blank" className="text-(--color-logo) font-semibold underline">
                      Synctom
                    </a>
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
