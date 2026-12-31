import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getStorefrontCategories } from '@/features/catalog/server/storefront';
import { getPublishedServices } from '@/lib/servicesServer';
import { PROJECT_APPLICATIONS, projectApplicationPath } from '@/lib/projectApplications';
import { Phone, Mail, MapPin, Instagram, Facebook, MessageCircle } from 'lucide-react';

type FooterLink = { name: string; href: string };

function FooterColumn({ title, links, allLink }: {
  title: string;
  links: FooterLink[];
  allLink?: FooterLink;
}) {
  return (
    <nav aria-label={title} className="min-w-0">
      <h3 className="mb-4 text-base font-bold text-white">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-slate-300 transition-colors hover:text-white">{link.name}</Link>
          </li>
        ))}
      </ul>
      {allLink && <Link href={allLink.href} className="mt-4 inline-flex text-sm font-semibold text-white hover:underline">{allLink.name} →</Link>}
    </nav>
  );
}

async function FooterLinks() {
  const [categories, services] = await Promise.all([
    getStorefrontCategories(),
    getPublishedServices().catch((error) => {
      console.error('Unable to load footer services', error);
      return [];
    }),
  ]);

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 sm:gap-x-8">
      <FooterColumn title="Services" links={services.map((service) => ({ name: service.name, href: `/services/${encodeURIComponent(service.slug)}` }))} allLink={{ name: 'All services', href: '/services' }} />
      <FooterColumn title="Products" links={categories.map((category) => ({ name: category.name, href: `/category/${encodeURIComponent(category.slug)}` }))} allLink={{ name: 'All products', href: '/products' }} />
      <FooterColumn title="Project Applications" links={PROJECT_APPLICATIONS.map((application) => ({ name: application, href: projectApplicationPath(application) }))} allLink={{ name: 'All projects', href: '/projects' }} />
      <FooterColumn title="Company" links={[
        { name: 'About Us', href: '/about' },
        { name: 'Blog', href: '/blog' },
        { name: 'Contact', href: '/contact' },
        { name: 'Bulk Orders', href: '/bulk-orders' },
        { name: 'Dealers and Distributors', href: '/dealers' },
      ]} />
    </div>
  );
}

export default function Footer() {
  const phone = process.env.NEXT_PUBLIC_PHONE || '';
  const email = process.env.NEXT_PUBLIC_EMAIL || '';
  const phoneDigits = phone.replace(/\D/g, '');

  return (
    <footer className="mt-10 bg-[#081f3d] text-white">
      <div className="w-full px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 border-b border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between sm:py-8">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Ready to plan your lighting project?</h2>
          <Link href="/contact#quote-wizard" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100">Get a Project Quotation</Link>
        </div>

        <div className="grid gap-9 py-8 sm:py-9 lg:grid-cols-[1.2fr_3.8fr] lg:gap-10">
          <div className="max-w-xs">
            <Link href="/" aria-label="Axion Lights home" className="relative block h-[86px] w-32 overflow-hidden">
              <Image src="/Logo.svg" alt="Axion Lights" width={140} height={140} className="absolute left-1/2 top-1/2 h-[140px] w-[140px] max-w-none -translate-x-1/2 -translate-y-1/2 object-contain brightness-0 invert" />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">Lighting design, supply and installation from one team, for homes, businesses and public spaces.</p>
            <div className="mt-4 flex gap-2.5">
              <a href="https://www.instagram.com/axionlights_" aria-label="Axion Lights on Instagram" className="grid size-11 place-items-center rounded-full border border-white/10 text-white transition-colors hover:bg-white/10"><Instagram size={20} /></a>
              <a href="https://www.facebook.com/share/14cF6qpnA6u/" aria-label="Axion Lights on Facebook" className="grid size-11 place-items-center rounded-full border border-white/10 text-white transition-colors hover:bg-white/10"><Facebook size={20} /></a>
              {phoneDigits && <a href={`https://wa.me/${phoneDigits}`} aria-label="Contact Axion Lights on WhatsApp" className="grid size-11 place-items-center rounded-full border border-white/10 text-white transition-colors hover:bg-white/10"><MessageCircle size={20} /></a>}
            </div>
          </div>
          <Suspense fallback={<div className="grid grid-cols-2 gap-8 sm:grid-cols-4" aria-hidden="true" />}>
            <FooterLinks />
          </Suspense>
        </div>

        <div className="grid gap-4 border-y border-white/10 py-5 sm:grid-cols-[0.8fr_1.1fr_1.7fr] sm:gap-6">
          <a href={`tel:+${phoneDigits}`} className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#12345d] text-white"><Phone size={19} /></span>
            <span><span className="block text-xs text-slate-400">Call us</span><span className="text-sm font-semibold">+{phone}</span></span>
          </a>
          <a href={`mailto:${email}`} className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#12345d] text-white"><Mail size={19} /></span>
            <span><span className="block text-xs text-slate-400">Email us</span><span className="text-sm font-semibold">{email}</span></span>
          </a>
          <a href="https://maps.app.goo.gl/17smj8fbhC46KKyw7" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#12345d] text-white"><MapPin size={19} /></span>
            <span><span className="block text-xs text-slate-400">Visit us</span><span className="text-sm font-semibold">Office 4-6 Basement, Bismillah Market, I-9/4 Islamabad</span></span>
          </a>
        </div>

        <div className="flex flex-col gap-3 py-4 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Axion. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms-conditions" className="hover:text-white">Terms and Conditions</Link>
            <Link href="/shipping-policy" className="hover:text-white">Shipping and Returns</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
