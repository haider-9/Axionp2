import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { getSiteUrl } from '@/lib/sitemap';
import { defaultServices } from '@/lib/services';
import { findServiceByOldSlug, getAllServices, getRelatedProductsBySlugs, getRelatedProjectsBySlugs } from '@/lib/servicesServer';
import { getServiceSettings } from '@/lib/serviceSettings';
import ServiceSectionsRenderer from '@/components/services/ServiceSectionsRenderer';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return defaultServices.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const allServices = await getAllServices();
  const service = allServices.find((item) => item.slug === slug && item.status !== 'draft');

  if (!service) {
    return {
      title: 'Service Not Found | Axion Lights',
      description: 'The requested service could not be found.',
    };
  }

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/services/${service.slug}`;
  const title = service.seoTitle || `${service.name} in Pakistan | Axion Lights`;
  const description = service.metaDescription || service.shortDescription;
  const socialImage = service.socialImage || service.mainImage || service.image;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: 'website',
      url,
      siteName: 'Axion Lights Pakistan',
      images: [{ url: socialImage, width: 1200, height: 800, alt: service.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const allServices = await getAllServices();
  const service = allServices.find((item) => item.slug === slug && item.status !== 'draft');

  if (!service) {
    const renamedService = await findServiceByOldSlug(slug);
    if (renamedService && renamedService.status !== 'draft') {
      permanentRedirect(`/services/${encodeURIComponent(renamedService.slug)}`);
    }
    notFound();
  }

  const sectionProjectSlugs = (service.sections || [])
    .filter((section) => section.type === 'projects' && section.visible)
    .flatMap((section) => section.data.selectedSlugs || []);
  const relatedProjects = await getRelatedProjectsBySlugs([
    ...(service.relatedProjects || []),
    ...sectionProjectSlugs,
  ]);
  const siteUrl = getSiteUrl();
  const relatedProductSlugs = (service.sections || [])
    .filter((section) => section.type === 'relatedProducts' && section.visible)
    .flatMap((section) => section.data.selectedSlugs || []);
  const [relatedProducts, sharedSettings] = await Promise.all([
    getRelatedProductsBySlugs(relatedProductSlugs),
    getServiceSettings(),
  ]);

  if (service.sections?.length) {
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                    { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/services` },
                    { '@type': 'ListItem', position: 3, name: service.name, item: `${siteUrl}/services/${service.slug}` },
                  ],
                },
                {
                  '@type': 'Service',
                  name: service.mainHeading || service.name,
                  description: service.description || service.shortDescription,
                  serviceType: service.name,
                  provider: { '@type': 'Organization', name: 'Axion Lights Pakistan', url: siteUrl },
                  areaServed: { '@type': 'Country', name: 'Pakistan' },
                  url: `${siteUrl}/services/${service.slug}`,
                  image: service.mainImage || service.image,
                },
              ],
            }),
          }}
        />
        <ServiceSectionsRenderer service={service} settings={sharedSettings} projects={relatedProjects} products={relatedProducts} />
      </>
    );
  }
  const whatsIncluded = service.whatsIncluded?.length
    ? service.whatsIncluded
    : service.highlights;
  const deliverables = service.deliverables?.length
    ? service.deliverables
    : service.highlights;
  const targetSpaces = service.targetSpaces?.length
    ? service.targetSpaces
    : service.idealFor;
  const processSteps = service.process?.length
    ? service.process
    : [
        { title: 'Share your project', description: 'Send us your drawings, photos, or a brief of what you need.' },
        { title: 'Plan & recommend', description: 'We scope the work and recommend the right products and approach.' },
        { title: 'Deliver & hand over', description: 'Our in-house team executes and tests the finished installation.' },
      ];
  const faqs = service.faqs || [];
  const customSections = service.customSections || [];

  const serviceUrl = `${siteUrl}/services/${service.slug}`;
  const mainImage = service.mainImage || service.image;
  const absoluteImageUrl = mainImage.startsWith('http') ? mainImage : `${siteUrl}${mainImage}`;
  const number = (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '').replace(/\D/g, '');
  const inquiry = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(
        `Hi Axion, I'm interested in your ${service.name} service. Could you please share more details?`,
      )}`
    : '/contact';

  const otherServices = allServices.filter((s) => s.slug !== service.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/services` },
          { '@type': 'ListItem', position: 3, name: service.name, item: serviceUrl },
        ],
      },
      {
        '@type': 'Service',
        name: service.name,
        description: service.description,
        provider: {
          '@type': 'Organization',
          name: 'Axion Lights Pakistan',
          url: siteUrl,
        },
        areaServed: {
          '@type': 'Country',
          name: 'Pakistan',
        },
        url: serviceUrl,
        image: absoluteImageUrl,
      },
    ],
  };

  return (
    <div className="bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* Hero */}
      <section className="border-b border-brand-soft bg-brand-tint/50">
        <div className="catalog-container py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <li>
                <Link href="/" className="transition-colors hover:text-brand">
                  Home
                </Link>
              </li>
              <li aria-hidden className="text-slate-300">
                /
              </li>
              <li>
                <Link href="/services" className="transition-colors hover:text-brand">
                  Services
                </Link>
              </li>
              <li aria-hidden className="text-slate-300">
                /
              </li>
              <li aria-current="page" className="font-medium text-brand-ink">
                {service.name}
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="max-w-xl">
              <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight text-brand-ink sm:text-5xl">
                {service.name}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                {service.shortDescription}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild variant="brand" size="lg" className="h-11 px-6">
                  <Link
                    href={inquiry}
                    target={number ? '_blank' : undefined}
                    rel={number ? 'noopener noreferrer' : undefined}
                  >
                    {service.ctaLabel}
                    {number ? (
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    ) : (
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    )}
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 border-slate-300 bg-white px-6 text-slate-900 hover:border-brand hover:bg-brand-tint hover:text-brand-ink"
                >
                  <Link href="/contact">Contact us</Link>
                </Button>
              </div>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-brand-soft">
              <Image
                src={mainImage}
                alt={service.imageAlt}
                fill
                sizes="(min-width: 1360px) 680px, (min-width: 1024px) 52vw, 100vw"
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Overview + included */}
      <section className="catalog-container py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:gap-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl">
              What this service includes
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              {service.description}
            </p>

            <div className="mt-10 border-t border-slate-200 pt-6">
              <h3 className="text-lg font-semibold text-brand-ink">What’s Included</h3>
              <ul className="mt-4 space-y-3">
                {whatsIncluded.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 border-t border-slate-200 pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Target spaces
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {targetSpaces.map((item) => (
                  <li
                    key={item}
                    className="rounded-sm border border-brand-soft bg-brand-tint/60 px-3 py-1.5 text-sm text-brand-ink"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-brand-soft bg-brand-tint/40 p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-brand-ink">Deliverables</h3>
            <ul className="mt-5 divide-y divide-brand-soft">
              {deliverables.map((highlight) => (
                <li key={highlight} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <span className="text-sm leading-relaxed text-slate-700 sm:text-base">
                    {highlight}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-brand-soft pt-5 text-sm text-slate-600">
              Questions about scope?{' '}
              <Link
                href="/contact"
                className="font-medium text-brand underline underline-offset-4 hover:text-brand-strong"
              >
                Speak with our team
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Process */}
      <section
        aria-labelledby="service-process"
        className="border-y border-slate-200 bg-slate-50"
      >
        <div className="catalog-container py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2
              id="service-process"
              className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl"
            >
              How it works
            </h2>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {processSteps.map((step, index) => (
              <div key={step.title} className="border-t-2 border-brand pt-5">
                <p className="text-sm font-semibold tabular-nums text-brand">0{index + 1}</p>
                <h3 className="mt-3 text-lg font-semibold text-brand-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom CMS sections */}
      {customSections.map((section) => (
        <section key={section.heading} className="catalog-container py-14 sm:py-16">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl">
              {section.heading}
            </h2>
            <ul className="mt-6 space-y-3">
              {section.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* Related completed projects */}
      {relatedProjects.length > 0 && (
        <section
          aria-labelledby="related-projects-heading"
          className="border-y border-slate-200 bg-slate-50"
        >
          <div className="catalog-container py-16 sm:py-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="related-projects-heading"
                  className="text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl"
                >
                  Related completed projects
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Recent work delivered by our in-house team.
                </p>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-strong"
              >
                All projects
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${encodeURIComponent(project.slug)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {project.image && (
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col px-4 py-2">
                    <h3 className="mb-1 h-12 line-clamp-2 text-base font-medium leading-snug text-black transition-colors group-hover:text-brand">
                      {project.title}
                    </h3>
                    <p className="line-clamp-1 text-xs text-slate-500">
                      {project.application || project.overview}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Service-specific FAQs */}
      {faqs.length > 0 && (
        <section aria-labelledby="service-faqs-heading" className="catalog-container py-16 sm:py-20">
          <div className="max-w-3xl">
            <h2
              id="service-faqs-heading"
              className="text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl"
            >
              Frequently asked questions
            </h2>
            <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-brand-ink marker:hidden hover:text-brand">
                    {faq.question}
                    <span aria-hidden className="text-xl font-light text-slate-400 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  {faq.answer && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {faq.answer}
                    </p>
                  )}
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Other services */}
      <section aria-labelledby="other-services" className="catalog-container py-16 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="other-services"
            className="text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl"
          >
            Other services
          </h2>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-strong"
          >
            All services
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {otherServices.map((other) => (
            <Link
              key={other.slug}
              href={`/services/${other.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <Image
                  src={other.cardImage || other.image}
                  alt={other.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col px-4 py-2">
                <h3 className="mb-1 h-12 line-clamp-2 text-base font-medium leading-snug text-black transition-colors group-hover:text-brand">
                  {other.name}
                </h3>
                <p className="line-clamp-1 text-xs text-slate-500">
                  {other.shortDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-ink text-white">
        <div className="catalog-container flex flex-col items-start justify-between gap-6 py-14 sm:py-16 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Ready to plan {service.name.toLowerCase()}?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80 sm:text-base">
              Share your floor plan, photos, or site details and we’ll respond with a clear next
              step.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-11 bg-white px-6 text-brand-ink hover:bg-slate-100"
            >
              <Link
                href={inquiry}
                target={number ? '_blank' : undefined}
                rel={number ? 'noopener noreferrer' : undefined}
              >
                {service.ctaLabel}
                {number ? (
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden />
                )}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-11 border-white/30 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/services">
                <ArrowLeft className="h-4 w-4" aria-hidden />
                All services
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
