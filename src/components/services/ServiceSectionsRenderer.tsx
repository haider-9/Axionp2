import { cloneElement, type ReactElement } from 'react';
import Image from 'next/image';
import { isServiceLink } from '@/lib/serviceMedia';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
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
    <h2 className="text-[1.625rem] font-semibold leading-tight tracking-tight text-neutral-900 sm:text-3xl">
      {section.heading || `${service.name} ${section.type}`}
    </h2>
  );
}

function safeHref(value: string) {
  return isServiceLink(value) ? value : '';
}

function pairProcessSections(elements: (ReactElement | null)[]) {
  const visible = elements.filter((element): element is ReactElement => element !== null);
  const result: ReactElement[] = [];

  for (let index = 0; index < visible.length; index++) {
    const current = visible[index];
    const next = visible[index + 1];
    if (current.type === ProcessStepsSection && next && next.type !== ProcessStepsSection) {
      result.push(cloneElement(current, undefined, next));
      index++;
    } else {
      result.push(current);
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
              className="relative isolate flex min-h-[20rem] items-center overflow-hidden bg-brand text-white sm:min-h-[22rem] lg:min-h-[24rem]"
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
              <div className="catalog-container relative w-full py-10 sm:py-12">
                <Heading className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                  {service.mainHeading || service.name}
                </Heading>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
                  {service.shortDescription}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button asChild variant="brand" size="lg" className="h-10 px-5 text-sm">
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
                        className="h-10 border-white/70 bg-transparent px-5 text-sm text-white hover:bg-white/10 hover:text-white"
                      >
                        <Link href={data.secondaryButtonHref}>{data.secondaryButtonText}</Link>
                      </Button>
                    )}
                </div>
              </div>
            </section>
          );
        }
        if (section.type === 'description') {
          return (
            <section key={section.id} className="catalog-container border-b border-slate-100 py-12 sm:py-14 lg:py-16">
              <SectionHeading section={section} service={service} />
              <div className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
                {data.text || service.description}
              </div>
            </section>
          );
        }
        if (section.type === 'standards') {
          return (
            <section key={section.id} className="catalog-container border-b border-slate-100 bg-white py-12 sm:py-14">
              <div className="mb-6 sm:mb-8">
                <SectionHeading section={section} service={service} />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-8">
                {standards.map((item, index) => (
                  <article key={index} className="min-w-0 [overflow-wrap:anywhere]">
                    <StandardIcon
                      name={item.icon}
                      icons={settings.icons}
                      className="size-7 sm:size-8"
                    />
                    <h3 className="mt-3 text-base font-semibold leading-snug tracking-tight text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {item.text}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          );
        }
        if (section.type === 'designGuide') {
          const guideItems = (data.items || []).filter((item) => item.title?.trim() || item.text?.trim());
          const guideSteps = guideItems.length
            ? guideItems
            : (data.points || []).filter((point) => point?.trim()).map((text) => ({ title: '', text }));
          return (
            <section key={section.id} className="catalog-container py-12 sm:py-14 lg:py-16">
              <div className="mb-6 sm:mb-8">
                <SectionHeading section={section} service={service} />
                {data.intro && (
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base">{data.intro}</p>
                )}
              </div>
              <div className={`grid items-start gap-7 lg:gap-11 ${data.image && guideSteps.length ? 'lg:grid-cols-2' : ''}`}>
                {data.image && (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100 sm:aspect-[5/4]">
                    <Image
                      src={data.image}
                      alt={data.imageAlt || ''}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                {guideSteps.length > 0 && (
                  <ol className="self-start divide-y divide-slate-200 border-y border-slate-200">
                    {guideSteps.map(({ title, text }, index) => (
                      <li key={`${section.id}-${index}`} className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 py-4">
                        <span aria-hidden="true" className="pt-0.5 text-xs font-semibold tabular-nums text-brand">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="space-y-1.5">
                          {title && <h3 className="font-semibold leading-snug text-neutral-900">{title}</h3>}
                          {text && <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">{text}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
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
              image={data.image || service.mainImage || service.image || service.cardImage}
              imageAlt={data.image ? data.imageAlt : service.imageAlt}
            />
          );
        }
        if (section.type === 'deliverables') {
          return (
            <section key={section.id} className="catalog-container border-b border-slate-100 py-12 sm:py-14 lg:py-16">
              <div className="grid items-center gap-7 lg:grid-cols-2 lg:gap-11">
                <div>
                  <SectionHeading section={section} service={service} />
                  <ul className="mt-4 space-y-3 sm:mt-5">
                    {(data.points || []).filter(Boolean).map((point, index) => (
                      <li
                        key={`${section.id}-${index}`}
                        className="flex gap-3 text-sm leading-6 text-neutral-700"
                      >
                        <span aria-hidden="true" className="mx-[5px] mt-[9px] size-1.5 shrink-0 rounded-full bg-brand" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                {data.image && (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100">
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
            <section key={section.id} className="catalog-container py-12 sm:py-14 lg:py-16">
              <div>
                <h2 className="mb-6 text-left text-[1.625rem] font-semibold tracking-tight text-neutral-900 sm:mb-8 sm:text-3xl">
                  {section.heading || `${service.name} Specifications`}
                </h2>
                <table className="w-full border-collapse border-y border-slate-300 text-left">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th scope="col" className="w-[35%] px-4 py-3 text-[11px] font-semibold text-neutral-900 sm:px-5">
                        Specification
                      </th>
                      <th scope="col" className="px-4 py-3 text-[11px] font-semibold text-neutral-900 sm:px-5">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {specificationRows.map((row, index) => (
                      <tr
                        key={`${section.id}-${index}`}
                        className={`border-b border-slate-100 last:border-b-0 ${index % 2 === 0 ? 'bg-[#f5f4f1]' : 'bg-white'}`}
                      >
                        <th scope="row" className="w-[35%] px-4 py-4 text-left text-xs font-normal text-neutral-800 sm:px-5 sm:py-[1.05rem] sm:text-sm">
                          {row.label}
                        </th>
                        <td className="px-4 py-4 text-xs leading-relaxed text-neutral-600 sm:px-5 sm:py-[1.05rem] sm:text-sm">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        }
        if (section.type === 'whyChooseUs') {
          return (
            <section key={section.id} className="catalog-container border-b border-slate-100 py-12 sm:py-14 lg:py-16">
              <SectionHeading section={section} service={service} />
              <div className="mt-6 grid gap-x-8 sm:grid-cols-2">
                {whyChooseUs.map((item, index) => (
                  <article key={`${item.title}-${index}`} className="border-t border-slate-200 py-4 sm:py-5">
                    <p className="text-xs font-semibold tabular-nums text-brand">{String(index + 1).padStart(2, '0')}</p>
                    <h3 className="mt-2 text-base font-semibold leading-snug text-neutral-900">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{item.text}</p>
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
              <figure className="rounded-md bg-brand px-6 py-10 text-center text-white sm:px-12 sm:py-12">
                <blockquote className="mx-auto max-w-6xl text-base font-semibold leading-snug sm:text-lg">
                  <p>“{data.quote}”</p>
                </blockquote>
                {data.attribution && (
                  <figcaption className="mt-4 text-sm font-medium text-white/90 sm:mt-5 sm:text-base">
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
            <section key={section.id} className="catalog-container py-12 sm:py-14 lg:py-16">
              <h2 className="text-left text-[1.625rem] font-semibold leading-tight tracking-tight text-neutral-900 sm:text-3xl">
                {section.heading || `${service.name} ${section.type}`}
              </h2>
              <div className="mt-6 grid grid-cols-2 justify-start gap-x-4 gap-y-6 sm:mt-8 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
                {photos.map((photo, index) => {
                  const fullWidth = photos.length === 3 && index === 2;
                  return (
                    <figure
                      key={`${section.id}-${index}`}
                      className={fullWidth ? 'col-span-2 lg:col-span-1' : undefined}
                    >
                      <div className={`relative w-full overflow-hidden rounded-md bg-slate-100 ${
                        fullWidth ? 'aspect-[3/2] lg:aspect-[3/4]' : 'aspect-[3/4]'
                      }`}>
                        <Image
                          src={photo.image}
                          alt={photo.alt}
                          fill
                          sizes={fullWidth
                            ? '(min-width: 1024px) 25vw, 100vw'
                            : '(min-width: 1024px) 25vw, 50vw'}
                          className="object-cover"
                        />
                      </div>
                      {photo.caption && (
                        <figcaption className="mt-2 text-xs font-semibold leading-snug text-neutral-900 sm:text-sm">
                          {photo.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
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
              <div className="catalog-container py-12 sm:py-14 lg:py-16">
                <div className="max-w-3xl">
                  <h2 className="text-[1.625rem] font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl">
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
                      className="group flex min-h-12 items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:min-h-14 sm:px-6 sm:py-3"
                    >
                      <span className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">
                        {productNames.get(product.slug)?.trim() || product.name}
                      </span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-white sm:size-8">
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
                      className="group flex min-h-12 items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:min-h-14 sm:px-6 sm:py-3"
                    >
                      <span className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">
                        {product.name}
                      </span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-white sm:size-8">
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
                    className="group inline-flex items-center gap-2 border-b border-brand pb-1 text-sm font-medium text-brand transition-colors hover:border-brand-strong hover:text-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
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
            <section key={section.id} className="bg-brand text-white">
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
            <section key={section.id} className="catalog-container py-12 sm:py-14 lg:py-16">
              <div className="grid items-center gap-7 lg:grid-cols-2 lg:gap-11">
                <div>
                  <SectionHeading section={section} service={service} />
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-neutral-600 sm:mt-4 sm:text-base">
                    {data.text}
                  </p>
                </div>
                {data.video ? (
                  <video src={data.video} controls className="w-full rounded-md" />
                ) : data.image ? (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100">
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
