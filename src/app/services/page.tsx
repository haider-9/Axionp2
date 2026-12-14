import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { getSiteUrl } from '@/lib/sitemap';

const title = 'Lighting Services in Islamabad | Axion Lights';
const description = 'Plan your lighting project with Axion Lights in Islamabad. Ask about lighting consultation, installation, landscape lighting, and bulk orders.';
const previewImage = { url: '/landscapping.webp', width: 800, height: 1200, alt: 'Landscape lighting' };
const siteUrl = getSiteUrl();
const servicesUrl = `${siteUrl}/services`;

export const metadata: Metadata = {
  title,
  description,
  keywords: ['lighting services Islamabad', 'lighting installation Pakistan', 'lighting consultation', 'landscape lighting', 'Axion Lights'],
  alternates: { canonical: servicesUrl },
  openGraph: {
    title,
    description,
    type: 'website',
    siteName: 'Axion Lights Pakistan',
    url: servicesUrl,
    images: [previewImage],
  },
  twitter: { card: 'summary_large_image', title, description, images: [previewImage.url] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const services = [
  {
    name: 'Lighting consultation',
    description:
      'Share your floor plan, photos, or ideas. We’ll help you choose fixtures and work out where they’ll serve the space best.',
  },
  {
    name: 'Lighting installation',
    description:
      'Talk to us about installing fixtures for your home, office, or commercial project. We’ll discuss the scope and what the site needs.',
  },
  {
    name: 'Landscape lighting',
    description:
      'Plan lighting for gardens, paths, and outdoor features. We can help with fixture selection, layout, and installation.',
  },
  {
    name: 'Bulk and project orders',
    description:
      'Send us your product list or quantities to discuss availability and request a quote for your project.',
  },
];

export default function ServicesPage() {
  const number = (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '').replace(/\D/g, '');
  const inquiry = number
    ? `https://wa.me/${number}?text=${encodeURIComponent("Hi Axion, I'd like to discuss lighting services for a project.")}`
    : '/contact';

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
            { '@type': 'ListItem', position: 2, name: 'Services', item: servicesUrl },
          ],
        }) }}
      />
      <section className="border-b border-brand-soft bg-brand-tint">
        <div className="catalog-container grid items-center gap-7 py-8 sm:gap-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:py-14">
          <div className="max-w-xl">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-brand-ink sm:text-5xl lg:text-6xl">
              Lighting services for your next project
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
              Plan, source, and install lighting for homes, businesses, and outdoor spaces with
              Axion Lights in Islamabad.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild variant="brand" size="lg">
                <Link
                  href={inquiry}
                  target={number ? '_blank' : undefined}
                  rel={number ? 'noopener noreferrer' : undefined}
                >
                  Discuss your project{' '}
                  {number ? <ArrowUpRight aria-hidden /> : <ArrowRight aria-hidden />}
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/projects">View projects</Link>
              </Button>
            </div>
          </div>

          <div className="relative aspect-[5/4] overflow-hidden rounded-xl bg-brand-soft sm:aspect-[16/10] lg:aspect-[6/5]">
            <Image
              src="/landscapping.webp"
              alt="Outdoor landscape lighting"
              fill
              sizes="(min-width: 1360px) 650px, (min-width: 1024px) 50vw, 100vw"
              preload
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="services-heading"
        className="catalog-container grid items-start gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-16"
      >
        <div>
          <h2 id="services-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            How we can help
          </h2>
          <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-xl bg-muted">
            <Image
              src="/consultation.avif"
              alt=""
              fill
              sizes="(min-width: 1360px) 550px, (min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <ul className="divide-y border-y">
          {services.map(({ name, description }) => (
            <li key={name} className="py-5 first:pt-4 sm:py-6">
              <h3 className="text-lg font-semibold text-brand-ink sm:text-xl">{name}</h3>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-600 sm:text-base">
                {description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="project-inquiry" className="border-y bg-muted">
        <div className="catalog-container flex flex-wrap items-center justify-between gap-5 py-9 sm:py-11">
          <div>
            <h2 id="project-inquiry" className="text-2xl font-semibold tracking-tight">
              Tell us what you’re working on
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
              Include the type of space, its location, and any drawings or photos you have.
            </p>
          </div>
          <Button asChild variant="brand">
            <Link
              href={inquiry}
              target={number ? '_blank' : undefined}
              rel={number ? 'noopener noreferrer' : undefined}
            >
              Contact the lighting team{' '}
              {number ? <ArrowUpRight aria-hidden /> : <ArrowRight aria-hidden />}
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
