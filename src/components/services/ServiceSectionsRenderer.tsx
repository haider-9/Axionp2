import Image from 'next/image';
import Link from 'next/link';
import {
  BadgeCheck,
  ArrowUpRight,
  Check,
  Clock3,
  Lightbulb,
  Ruler,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ServiceItem, ServiceSection, ServiceStandard } from '@/lib/services';
import type { RelatedServiceProduct, RelatedServiceProject } from '@/lib/servicesServer';
import type { getServiceSettings } from '@/lib/serviceSettings';
import RelatedProjectsGallery from './RelatedProjectsGallery';
import ServiceFaqSection from './ServiceFaqSection';

type SharedSettings = Awaited<ReturnType<typeof getServiceSettings>>;
const iconMap = {
  BadgeCheck,
  Check,
  Clock3,
  Lightbulb,
  Ruler,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wrench,
};

function SectionHeading({ section, service }: { section: ServiceSection; service: ServiceItem }) {
  return (
    <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
      {section.heading || `${service.name} ${section.type}`}
    </h2>
  );
}

function SharedIcon({ name, settings }: { name: string; settings: SharedSettings }) {
  const uploaded = settings.icons.find((icon) => icon.name === name)?.svg;
  if (uploaded) {
    return (
      <Image
        src={`data:image/svg+xml,${encodeURIComponent(uploaded)}`}
        alt=""
        width={20}
        height={20}
        unoptimized
        className="mt-0.5 size-5 shrink-0"
      />
    );
  }
  const Icon = iconMap[name as keyof typeof iconMap] || Check;
  return <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />;
}

function safeHref(value: string) {
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : '';
  } catch {
    return '';
  }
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
    service.sections?.length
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
      {sections.map((section) => {
        const data = section.data;
        if (section.type === 'hero') {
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
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </picture>
              )}
              <div className="absolute inset-0 -z-10 bg-brand-ink/65" aria-hidden="true" />
              <div className="catalog-container relative w-full py-14 sm:py-16">
                <p className="mb-6 text-sm font-semibold uppercase text-white/90 sm:text-base">
                  {service.name}
                </p>
                <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  {service.mainHeading || service.name}
                </h1>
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
                  {data.secondaryButtonText && data.secondaryButtonHref && (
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
            <section key={section.id} className="border-y bg-slate-50">
              <div className="catalog-container py-14 sm:py-16">
                <SectionHeading section={section} service={service} />
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {standards.map((item, index) => (
                    <article
                      key={`${item.title}-${index}`}
                      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <SharedIcon name={item.icon} settings={settings} />
                      <h3 className="mt-3 font-semibold text-neutral-900">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">{item.text}</p>
                    </article>
                  ))}
                </div>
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
            <section key={section.id} className="bg-slate-100/70">
              <div className="catalog-container py-14 sm:py-16">
                <SectionHeading section={section} service={service} />
                {data.intro && (
                  <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-700">
                    {data.intro}
                  </p>
                )}
                <div className="mt-7 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {processItems.map((item, index) => (
                    <article
                      key={`${section.id}-${index}`}
                      className="h-full rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                    >
                      <p className="text-2xl font-bold leading-none tabular-nums text-neutral-900">
                        {index + 1}
                      </p>
                      {item.title && (
                        <h3 className="mt-4 font-semibold leading-snug text-neutral-900">
                          {item.title}
                        </h3>
                      )}
                      {item.text && (
                        <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base">
                          {item.text}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </section>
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
          return (
            <section key={section.id} className="catalog-container py-14 sm:py-16">
              <SectionHeading section={section} service={service} />
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {whyChooseUs.map((item, index) => (
                  <article key={`${item.title}-${index}`} className="border-l-2 border-brand pl-4">
                    <h3 className="font-semibold text-neutral-900">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">{item.text}</p>
                  </article>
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
          const photos = (data.photos || []).filter((photo) => photo.image.trim()).slice(0, 2);
          for (const project of projects) {
            if (photos.length >= 2) break;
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
            : data.projectCards?.length ? [] : projects;
          const projectOverrides = new Map((data.projectOverrides || []).map((project) => [project.slug, project]));
          const selected = selectedProjects
            .map((project) => {
              const override = projectOverrides.get(project.slug);
              return override ? {
                ...project,
                title: override.title,
                overview: override.text,
                image: override.image,
                imageAlt: override.imageAlt,
              } : project;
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
          const productNames = new Map((data.productNames || []).map((product) => [product.slug, product.name]));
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
                        <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 sm:size-4" aria-hidden />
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
                      <span className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">{product.name}</span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-950 text-white sm:size-8">
                        <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-4" aria-hidden />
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
                    <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5" aria-hidden />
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
                <div className='*:text-white/80'>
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
      })}
    </div>
  );
}
