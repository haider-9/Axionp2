import { cloneElement, type ReactElement } from 'react';
import Image from 'next/image';
import { isServiceLink } from '@/lib/serviceMedia';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import StandardIcon from './StandardIcon';
import { Button } from '@/components/ui/button';
import type { ServiceItem, ServiceSection, ServiceStandard } from '@/lib/services';
import type { RelatedServiceProduct, RelatedServiceProject } from '@/lib/servicesServer';
import type { getServiceSettings } from '@/lib/serviceSettings';
import RelatedProjectsGallery from './RelatedProjectsGallery';
import ServiceFaqSection from './ServiceFaqSection';
import ProcessStepsSection from './ProcessStepsSection';

type SharedSettings = Awaited<ReturnType<typeof getServiceSettings>>;

function SectionHeading({ section, service }: { section: ServiceSection; service: ServiceItem }) {
  return (
    <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
      {section.heading || `${service.name} ${section.type}`}
    </h2>
  );
}

function safeHref(value: string) {
  return isServiceLink(value) ? value : '';
}

const whyChooseUsImage = '/pics/gallery_project.webp';

// Keep the next section against the bottom edge while the process panel is pinned.
function pairProcessSections(elements: (ReactElement | null)[]) {
  const visible = elements.filter(element => element !== null);
  const result: ReactElement[] = [];
  for (let index = 0; index < visible.length; index++) {
    const element = visible[index];
    const next = visible[index + 1];
    if (element.type === ProcessStepsSection && next && next.type !== ProcessStepsSection) {
      result.push(cloneElement(element, undefined, next));
      index++;
    } else {
      result.push(element);
    }
  }
  return result;
}

export default function ServiceSectionsRenderer({
  service,
  settings,
  projects,
  products,
}: {
  service: ServiceItem;
  settings: SharedSettings;
  projects: RelatedServiceProject[];
  products: RelatedServiceProduct[];
}) {
  const sections: ServiceSection[] = (
    service.sections
      ? service.sections
      : [
          { id: 'legacy-hero', type: 'hero' as const, heading: 'Hero', visible: true, data: {} },
          {
            id: 'legacy-description',
            type: 'description' as const,
            heading: 'Overview',
            visible: true,
            data: { text: service.description },
          },
          {
            id: 'legacy-standards',
            type: 'standards' as const,
            heading: `${service.name} Standards`,
            visible: true,
            data: {},
          },
          {
            id: 'legacy-process',
            type: 'process' as const,
            heading: `${service.name} Process`,
            visible: Boolean(service.process.length),
            data: {
              items: service.process.map((step) => ({ title: step.title, text: step.description })),
            },
          },
          {
            id: 'legacy-deliverables',
            type: 'deliverables' as const,
            heading: `${service.name} Deliverables`,
            visible: Boolean(service.deliverables?.length || service.highlights.length),
            data: {
              points: service.deliverables?.length ? service.deliverables : service.highlights,
            },
          },
          {
            id: 'legacy-projects',
            type: 'projects' as const,
            heading: `${service.name} Projects`,
            visible: Boolean(service.relatedProjects?.length),
            data: { selectedSlugs: service.relatedProjects || [] },
          },
          {
            id: 'legacy-faqs',
            type: 'faqs' as const,
            heading: `${service.name} FAQs`,
            visible: Boolean(service.faqs?.length),
            data: {
              items: service.faqs?.map((faq) => ({ title: faq.question, text: faq.answer })) || [],
            },
          },
          {
            id: 'legacy-cta',
            type: 'cta' as const,
            heading: `Ready to plan ${service.name.toLowerCase()}?`,
            visible: true,
            data: {},
          },
        ]
  ).filter((section) => section.visible);
  const firstHero = sections.find(section => section.type === 'hero');
  const number = (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '').replace(/\D/g, '');
  const whatsappText =
    service.whatsappMessage ||
    `Hi Axion, I'm interested in your ${service.name} service. Could you please share more details?`;
  const ctaHref = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(whatsappText)}`
    : '/contact';
  const standards: ServiceStandard[] = service.standardsOverride ?? settings.standards;
  const whyChooseUs: { title: string; text: string }[] =
    service.whyChooseUsOverride ?? settings.whyChooseUs;

  return (
    <div className="bg-white text-slate-900">
      {pairProcessSections(sections.map((section) => {
        const data = section.data;
        if (section.type === 'hero') {
          const Heading = section === firstHero ? 'h1' : 'h2';
          const heroImage = service.mainImage || service.image;
          return (
            <section
              key={section.id}
              className="relative isolate flex min-h-[38rem] items-center overflow-hidden bg-brand-ink text-white sm:min-h-[41.25rem]"
            >
              {heroImage && (
                <picture className="absolute inset-0 -z-20 block">
                  {service.mobileImage && (
                    <source media="(max-width: 639px)" srcSet={service.mobileImage} />
                  )}
                  <Image
                    src={heroImage}
                    alt={service.imageAlt || service.name}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </picture>
              )}
              <div className="absolute inset-0 -z-10 bg-black/55" aria-hidden="true" />
              <div className="catalog-container relative w-full py-14 sm:py-16">
                <p className="mb-6 text-sm font-semibold uppercase text-white/90 sm:text-base">
                  {service.name}
                </p>
                <Heading className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  {service.mainHeading || service.name}
                </Heading>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
                  {service.shortDescription}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button asChild variant="brand" size="lg" className="h-11 px-6">
                    <Link
                      href={ctaHref}
                      target={number ? '_blank' : undefined}
                      rel={number ? 'noopener noreferrer' : undefined}
                    >
                      {data.buttonText || service.ctaLabel}
                    </Link>
                  </Button>
                  {data.secondaryButtonText &&
                    data.secondaryButtonHref &&
                    safeHref(data.secondaryButtonHref) && (
                      <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-11 border-white/70 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white"
                      >
                        <Link href={data.secondaryButtonHref}>{data.secondaryButtonText}</Link>
                      </Button>
                    )}
                </div>
              </div>
              <p className="absolute right-6 top-6 max-w-[40%] text-right text-xs text-white/80 sm:right-8 sm:top-8 sm:text-sm">
                {service.imageAlt}
              </p>
            </section>
          );
        }
        if (section.type === 'description') {
          return (
            <section key={section.id} className="catalog-container py-14 sm:py-16">
              <SectionHeading section={section} service={service} />
              <div className="mt-5 max-w-4xl whitespace-pre-wrap text-base leading-relaxed text-neutral-600">
                {data.text || service.description}
              </div>
            </section>
          );
        }
        if (section.type === 'standards') {
          return (
            <section key={section.id} className="catalog-container bg-white py-10 sm:py-12">
              <div className="mb-8">
                <SectionHeading section={section} service={service} />
              </div>
              <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-12">
                {standards.map((item, index) => (
                  <article key={index} className="min-w-0  [overflow-wrap:anywhere]">
                    <StandardIcon
                      name={item.icon}
                      icons={settings.icons}
                      className="size-11 sm:size-12 xl:size-10"
                    />
                    <h3 className="mt-5 text-xl font-semibold leading-tight tracking-tight text-slate-900 xl:mt-7 ">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-slate-600 text-md">
                      {item.text}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          );
        }
        if (section.type === 'designGuide') {
          const guideItems = (data.items || []).filter((item) => item.title || item.text);
          const guidePoints = (data.points || []).filter(Boolean);
          return (
            <section key={section.id} className="catalog-container py-14 sm:py-16">
              <div className="mb-8">
                <SectionHeading section={section} service={service} />
                {data.intro && (
                  <p className="mt-2 text-base leading-relaxed text-neutral-600">{data.intro}</p>
                )}
              </div>
              <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-11">
                {data.image && (
                  <div className="relative aspect-[1.72] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-sm">
                    <Image
                      src={data.image}
                      alt={data.imageAlt || ''}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-contain"
                    />
                  </div>
                )}
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {guideItems.length > 0
                    ? guideItems.map((item, index) => (
                        <article key={`${section.id}-${index}`} className="py-4">
                          {item.title && (
                            <h3 className="font-semibold text-neutral-900">{item.title}</h3>
                          )}
                          {item.text && (
                            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 sm:text-base">
                              {item.text}
                            </p>
                          )}
                        </article>
                      ))
                    : guidePoints.map((point, index) => (
                        <p
                          key={`${section.id}-${index}`}
                          className="py-4 text-sm leading-relaxed text-neutral-700 sm:text-base"
                        >
                          {point}
                        </p>
                      ))}
                </div>
              </div>
            </section>
          );
        }
        if (section.type === 'process') {
          const processItems = (data.items || []).filter((item) => item.title || item.text);
          if (!processItems.length) return null;
          return (
            <ProcessStepsSection
              key={section.id}
              heading={section.heading || `${service.name} process`}
              intro={data.intro}
              steps={processItems}
              image={data.image}
              imageAlt={data.imageAlt}
            />
          );
        }
        if (section.type === 'deliverables') {
          return (
            <section key={section.id} className="catalog-container py-14 sm:py-16">
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <SectionHeading section={section} service={service} />
                  <ul className="mt-5 space-y-3">
                    {(data.points || []).filter(Boolean).map((point, index) => (
                      <li
                        key={`${section.id}-${index}`}
                        className="flex gap-3 text-sm leading-relaxed text-neutral-700"
                      >
                        <Check className="mt-1 size-4 shrink-0 text-brand" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                {data.image && (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-sm">
                    <Image
                      src={data.image}
                      alt={data.imageAlt || ''}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </section>
          );
        }
        if (section.type === 'specifications') {
          const specificationRows = (data.rows || []).filter((row) => row.label || row.value);
          if (!specificationRows.length) return null;
          return (
            <section key={section.id} className="catalog-container py-16 sm:py-20">
              <div className="mx-auto max-w-5xl">
                <h2 className="mb-8 text-left text-2xl font-semibold tracking-tight text-neutral-900 sm:mb-10 sm:text-3xl">
                  {section.heading || `${service.name} Specifications`}
                </h2>
                <dl className="border border-slate-200">
                  {specificationRows.map((row, index) => (
                    <div
                      key={`${section.id}-${index}`}
                      className={`grid grid-cols-1 gap-1 border-b border-slate-200 px-4 py-3.5 last:border-b-0 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-6 sm:px-5 sm:py-4 ${
                        index % 2 === 0 ? 'bg-slate-100' : 'bg-white'
                      }`}
                    >
                      <dt className="font-semibold text-neutral-900">{row.label}</dt>
                      <dd className="leading-relaxed text-neutral-600">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          );
        }
        if (section.type === 'whyChooseUs') {
          const splitIndex = Math.ceil(whyChooseUs.length / 2);
          const columns = [
            { items: whyChooseUs.slice(0, splitIndex), start: 0, position: 'order-2 lg:order-1' },
            { items: whyChooseUs.slice(splitIndex), start: splitIndex, position: 'order-3' },
          ];

          const clipId = `why-clip-${section.id}`;

          return (
            <section key={section.id} className="catalog-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-10 sm:py-16 lg:block">
              <h2 className="text-2xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-3xl lg:mt-3">
                Why choose <span className="block text-[#0573b6]">Us</span>
              </h2>

              {/* Body */}
              <div className="contents lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
                {/* Four-tile image shape */}
                <svg aria-hidden="true" className="absolute h-0 w-0">
                  <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                    <path d="M0,0.2 Q0,0 0.2,0 H0.46 Q0.485,0 0.485,0.025 V0.46 Q0.485,0.485 0.46,0.485 H0.025 Q0,0.485 0,0.46 Z" />
                    <path d="M0.54,0 H0.975 Q1,0 1,0.025 V0.46 Q1,0.485 0.975,0.485 H0.54 Q0.515,0.485 0.515,0.46 V0.025 Q0.515,0 0.54,0 Z" />
                    <path d="M0.025,0.515 H0.46 Q0.485,0.515 0.485,0.54 V0.975 Q0.485,1 0.46,1 H0.025 Q0,1 0,0.975 V0.54 Q0,0.515 0.025,0.515 Z" />
                    <path d="M0.54,0.515 H0.975 Q1,0.515 1,0.54 V0.8 Q1,1 0.8,1 H0.54 Q0.515,1 0.515,0.975 V0.54 Q0.515,0.515 0.54,0.515 Z" />
                  </clipPath>
                </svg>

                <div
                  className="relative order-1 mb-4 aspect-square w-24 sm:w-32 lg:order-2 lg:mb-0 lg:w-full"
                  style={{ clipPath: `url(#${clipId})` }}
                >
                  <Image
                    src={whyChooseUsImage}
                    alt="Architectural lighting integrated into a modern interior"
                    fill
                    sizes="(min-width: 1024px) 36vw, (min-width: 640px) 128px, 96px"
                    className="object-cover"
                  />
                </div>

                {columns.map((column) => (
                  <div
                    key={column.position}
                    className={`${column.position} contents lg:grid lg:content-start lg:gap-6`}
                  >
                    {column.items.map((item, index) => (
                      <article
                        key={`${item.title}-${column.start + index}`}
                        className="order-2 col-span-2 grid min-w-0 grid-cols-[2ch_minmax(0,1fr)] gap-x-4 border-t border-slate-200 py-4 lg:block lg:border-t-0 lg:border-b lg:pt-0 lg:pb-6 lg:last:border-0 lg:last:pb-0"
                      >
                        <p className="row-span-2 pt-0.5 text-sm tabular-nums text-brand lg:pt-0 lg:text-neutral-400">
                          {String(column.start + index + 1).padStart(2, '0')}
                        </p>
                        <h3 className="text-lg font-semibold leading-snug text-neutral-900 [overflow-wrap:anywhere] lg:mt-1.5">
                          {item.title}
                        </h3>
                        <p className="col-start-2 mt-1 text-sm leading-relaxed text-neutral-600 [overflow-wrap:anywhere] lg:mt-2">{item.text}</p>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (section.type === 'teamQuote') {
          if (!data.quote?.trim()) return null;
          return (
            <section key={section.id} className="catalog-container py-6 sm:py-8">
              <figure className="rounded-lg bg-[var(--color-logo)] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
                <blockquote className="mx-auto max-w-6xl text-lg font-semibold leading-snug sm:text-xl">
                  <p>“{data.quote}”</p>
                </blockquote>
                {data.attribution && (
                  <figcaption className="mt-6 text-base font-medium text-white/90 sm:text-lg">
                    {data.attribution}
                  </figcaption>
                )}
              </figure>
            </section>
          );
        }
        if (section.type === 'gallery') {
          const photos = (data.photos || []).filter((photo) => photo.image.trim()).slice(0, 4);
          for (const project of projects) {
            if (photos.length >= 4) break;
            if (!project.image || photos.some((photo) => photo.image === project.image)) continue;
            photos.push({ image: project.image, caption: project.title, alt: project.title });
          }
          if (!photos.length) return null;
          return (
            <section key={section.id} className="catalog-container py-16 sm:py-20">
              <h2 className="text-left text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
                {section.heading || `${service.name} ${section.type}`}
              </h2>
              <div className="mt-8 grid grid-cols-2 justify-start gap-x-6 gap-y-8 sm:mt-10 lg:grid-cols-4">
                {photos.map((photo, index) => (
                  <figure key={`${section.id}-${index}`}>
                    <div className="relative aspect-[1/2] w-full max-w-[300px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-sm">
                      <Image
                        src={photo.image}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    {photo.caption && (
                      <figcaption className="mt-3 text-base font-semibold text-neutral-900">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          );
        }
        if (section.type === 'projects') {
          const selectedProjects = data.selectedSlugs?.length
            ? projects.filter((project) => data.selectedSlugs?.includes(project.slug))
            : data.projectCards?.length
              ? []
              : projects;
          const projectOverrides = new Map(
            (data.projectOverrides || []).map((project) => [project.slug, project]),
          );
          const selected = selectedProjects
            .map((project) => {
              const override = projectOverrides.get(project.slug);
              return override
                ? {
                    ...project,
                    title: override.title?.trim() || project.title,
                    overview: override.text?.trim() || project.overview,
                    image: override.image?.trim() || project.image,
                    imageAlt: override.imageAlt?.trim() || project.imageAlt,
                  }
                : project;
            })
            .filter((project) => project.title.trim());
          const customCards = (data.projectCards || [])
            .filter((project) => project.title.trim() && safeHref(project.href))
            .map((project) => ({
              slug: project.id,
              title: project.title,
              overview: project.text,
              href: safeHref(project.href),
              image: project.image,
              imageAlt: project.imageAlt,
            }));
          const cards = [...selected, ...customCards];
          if (!cards.length) return null;
          return <RelatedProjectsGallery key={section.id} projects={cards} />;
        }
        if (section.type === 'relatedProducts') {
          const selected = products.filter((product) => data.selectedSlugs?.includes(product.slug));
          const productNames = new Map(
            (data.productNames || []).map((product) => [product.slug, product.name]),
          );
          const customProducts = (data.customProducts || [])
            .filter((product) => product.name.trim() && safeHref(product.href))
            .map((product) => ({ ...product, href: safeHref(product.href) }));
          if (!selected.length && !customProducts.length) return null;
          return (
            <section key={section.id} className="bg-white">
              <div className="catalog-container py-14 sm:py-16">
                <div className="max-w-3xl">
                  <h2 className="text-[1.65rem] font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    Lighting solutions for every space.
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 sm:mt-3 sm:text-base">
                    Explore the lighting products available for your project.
                  </p>
                </div>
                <div className="mt-6 grid gap-2 sm:mt-8 sm:grid-cols-2">
                  {selected.map((product) => (
                    <Link
                      key={product.slug}
                      href={`/product/${encodeURIComponent(product.slug)}`}
                      prefetch={false}
                      className="group flex min-h-12 items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 sm:min-h-14 sm:px-6 sm:py-3"
                    >
                      <span className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">
                        {productNames.get(product.slug)?.trim() || product.name}
                      </span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-950 text-white sm:size-8">
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 sm:size-4"
                          aria-hidden
                        />
                      </span>
                    </Link>
                  ))}
                  {customProducts.map((product) => (
                    <Link
                      key={product.id}
                      href={product.href}
                      prefetch={false}
                      className="group flex min-h-12 items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 sm:min-h-14 sm:px-6 sm:py-3"
                    >
                      <span className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">
                        {product.name}
                      </span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-950 text-white sm:size-8">
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-4"
                          aria-hidden
                        />
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-6 flex justify-start sm:mt-8 sm:justify-center">
                  <Link
                    href="/products"
                    className="group inline-flex items-center gap-2 border-b border-sky-700 pb-1 text-sm font-medium text-sky-800 transition-colors hover:border-sky-950 hover:text-sky-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                  >
                    Explore our lighting range
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
                      aria-hidden
                    />
                  </Link>
                </div>
              </div>
            </section>
          );
        }
        if (section.type === 'faqs') {
          const faqs = data.items || [];
          if (!faqs.length) return null;
          return (
            <ServiceFaqSection
              key={section.id}
              faqs={faqs.map((faq) => ({ question: faq.title, answer: faq.text }))}
            />
          );
        }
        if (section.type === 'cta') {
          return (
            <section key={section.id} className="bg-brand-ink text-white">
              <div className="catalog-container flex flex-col gap-5 py-12 sm:flex-row sm:items-center sm:justify-between">
                <div className="*:text-white/80">
                  <SectionHeading section={section} service={service} />
                  <p className="mt-2 max-w-2xl text-sm ">{data.text}</p>
                </div>
                <Button asChild className="shrink-0 bg-white text-neutral-900 hover:bg-slate-100">
                  <Link
                    href={ctaHref}
                    target={number ? '_blank' : undefined}
                    rel={number ? 'noopener noreferrer' : undefined}
                  >
                    {data.buttonText || service.ctaLabel}
                  </Link>
                </Button>
              </div>
            </section>
          );
        }
        if (section.type === 'custom') {
          return (
            <section key={section.id} className="catalog-container py-14 sm:py-16">
              <div className="grid items-center gap-8 lg:grid-cols-2">
                <div>
                  <SectionHeading section={section} service={service} />
                  <p className="mt-4 whitespace-pre-wrap leading-relaxed text-neutral-600">
                    {data.text}
                  </p>
                </div>
                {data.video ? (
                  <video src={data.video} controls className="w-full rounded-lg" />
                ) : data.image ? (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 shadow-sm">
                    <Image
                      src={data.image}
                      alt={data.imageAlt || ''}
                      fill
                      sizes="50vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </section>
          );
        }
        return null;
      }))}
    </div>
  );
}
