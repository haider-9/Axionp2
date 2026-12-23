import Image from 'next/image';
import Link from 'next/link';
import { BadgeCheck, Check, Clock3, Lightbulb, Ruler, ShieldCheck, Sparkles, UsersRound, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ServiceItem, ServiceSection, ServiceStandard } from '@/lib/services';
import type { RelatedServiceProduct, RelatedServiceProject } from '@/lib/servicesServer';
import type { getServiceSettings } from '@/lib/serviceSettings';

type SharedSettings = Awaited<ReturnType<typeof getServiceSettings>>;
const iconMap = { BadgeCheck, Check, Clock3, Lightbulb, Ruler, ShieldCheck, Sparkles, UsersRound, Wrench };

function SectionHeading({ section, service }: { section: ServiceSection; service: ServiceItem }) {
  return <h2 className="text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl">{section.heading || `${service.name} ${section.type}`}</h2>;
}

function SharedIcon({ name, settings }: { name: string; settings: SharedSettings }) {
  const uploaded = settings.icons.find((icon) => icon.name === name)?.svg;
  if (uploaded) {
    return <Image src={`data:image/svg+xml,${encodeURIComponent(uploaded)}`} alt="" width={20} height={20} unoptimized className="mt-0.5 size-5 shrink-0" />;
  }
  const Icon = iconMap[name as keyof typeof iconMap] || Check;
  return <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />;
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
  const sections: ServiceSection[] = (service.sections?.length ? service.sections : [
    { id: 'legacy-hero', type: 'hero' as const, heading: 'Hero', visible: true, data: {} },
    { id: 'legacy-description', type: 'description' as const, heading: 'Overview', visible: true, data: { text: service.description } },
    { id: 'legacy-standards', type: 'standards' as const, heading: `${service.name} Standards`, visible: true, data: {} },
    { id: 'legacy-process', type: 'process' as const, heading: `${service.name} Process`, visible: Boolean(service.process.length), data: { items: service.process.map((step) => ({ title: step.title, text: step.description })) } },
    { id: 'legacy-deliverables', type: 'deliverables' as const, heading: `${service.name} Deliverables`, visible: Boolean(service.deliverables?.length || service.highlights.length), data: { points: service.deliverables?.length ? service.deliverables : service.highlights } },
    { id: 'legacy-projects', type: 'projects' as const, heading: `${service.name} Projects`, visible: Boolean(service.relatedProjects?.length), data: { selectedSlugs: service.relatedProjects || [] } },
    { id: 'legacy-faqs', type: 'faqs' as const, heading: `${service.name} FAQs`, visible: Boolean(service.faqs?.length), data: { items: service.faqs?.map((faq) => ({ title: faq.question, text: faq.answer })) || [] } },
    { id: 'legacy-cta', type: 'cta' as const, heading: `Ready to plan ${service.name.toLowerCase()}?`, visible: true, data: {} },
  ]).filter((section) => section.visible);
  const number = (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '').replace(/\D/g, '');
  const whatsappText = service.whatsappMessage || `Hi Axion, I'm interested in your ${service.name} service. Could you please share more details?`;
  const ctaHref = number ? `https://wa.me/${number}?text=${encodeURIComponent(whatsappText)}` : '/contact';
  const standards: ServiceStandard[] = service.standardsOverride ?? settings.standards;
  const whyChooseUs: { title: string; text: string }[] = service.whyChooseUsOverride ?? settings.whyChooseUs;

  return (
    <div className="bg-white text-slate-900">
      {sections.map((section) => {
        const data = section.data;
        if (section.type === 'hero') {
          const heroImage = service.mainImage || service.image;
          return (
            <section key={section.id} className="border-b border-brand-soft bg-brand-tint/50">
              <div className="catalog-container py-8 sm:py-12">
                <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate-500"><Link href="/">Home</Link><span className="mx-2">/</span><Link href="/services">Services</Link><span className="mx-2">/</span><span aria-current="page" className="font-medium text-brand-ink">{service.name}</span></nav>
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                  <div className="max-w-xl">
                    <h1 className="text-4xl font-semibold leading-tight text-brand-ink sm:text-5xl">{service.mainHeading || service.name}</h1>
                    <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">{service.shortDescription}</p>
                    <Button asChild variant="brand" size="lg" className="mt-7 h-11 px-6"><Link href={ctaHref} target={number ? '_blank' : undefined} rel={number ? 'noopener noreferrer' : undefined}>{data.buttonText || service.ctaLabel}</Link></Button>
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-brand-soft">
                    {heroImage ? <Image src={heroImage} alt={service.imageAlt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-slate-500">Main photo preview</div>}
                  </div>
                </div>
              </div>
            </section>
          );
        }
        if (section.type === 'description') {
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-5 max-w-4xl whitespace-pre-wrap text-base leading-relaxed text-slate-600">{data.text || service.description}</div></section>;
        }
        if (section.type === 'standards') {
          return <section key={section.id} className="border-y bg-slate-50"><div className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{standards.map((item, index) => <article key={`${item.title}-${index}`} className="rounded-lg border bg-white p-5"><SharedIcon name={item.icon} settings={settings} /><h3 className="mt-3 font-semibold text-brand-ink">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p></article>)}</div></div></section>;
        }
        if (section.type === 'designGuide') {
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><div className="grid items-center gap-8 lg:grid-cols-2"><div><SectionHeading section={section} service={service} />{data.intro && <p className="mt-4 leading-relaxed text-slate-600">{data.intro}</p>}<ul className="mt-5 space-y-3">{(data.points || []).filter(Boolean).map((point, index) => <li key={`${section.id}-${index}`} className="flex gap-3 text-sm leading-relaxed text-slate-700"><Check className="mt-1 size-4 shrink-0 text-brand" />{point}</li>)}</ul></div>{data.image && <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100"><Image src={data.image} alt={data.imageAlt || ''} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>}</div></section>;
        }
        if (section.type === 'process') {
          return <section key={section.id} className="border-y bg-slate-50"><div className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{(data.items || []).map((item, index) => <article key={`${section.id}-${index}`} className="border-t-2 border-brand pt-4"><p className="text-sm font-semibold tabular-nums text-brand">{String(index + 1).padStart(2, '0')}</p><h3 className="mt-2 font-semibold text-brand-ink">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p></article>)}</div></div></section>;
        }
        if (section.type === 'deliverables') {
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><div className="grid gap-8 lg:grid-cols-2"><div><SectionHeading section={section} service={service} /><ul className="mt-5 space-y-3">{(data.points || []).filter(Boolean).map((point, index) => <li key={`${section.id}-${index}`} className="flex gap-3 text-sm leading-relaxed text-slate-700"><Check className="mt-1 size-4 shrink-0 text-brand" />{point}</li>)}</ul></div>{data.image && <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100"><Image src={data.image} alt={data.imageAlt || ''} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>}</div></section>;
        }
        if (section.type === 'specifications') {
          return <section key={section.id} className="border-y bg-slate-50"><div className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><dl className="mt-6 grid max-w-4xl gap-x-8 sm:grid-cols-2">{(data.rows || []).filter((row) => row.label || row.value).map((row, index) => <div key={`${section.id}-${index}`} className="grid grid-cols-2 gap-3 border-b py-3"><dt className="font-medium text-slate-600">{row.label}</dt><dd className="text-slate-900">{row.value}</dd></div>)}</dl></div></section>;
        }
        if (section.type === 'whyChooseUs') {
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-7 grid gap-4 sm:grid-cols-2">{whyChooseUs.map((item, index) => <article key={`${item.title}-${index}`} className="border-l-2 border-brand pl-4"><h3 className="font-semibold text-brand-ink">{item.title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p></article>)}</div></section>;
        }
        if (section.type === 'gallery') {
          const photos = (data.photos || []).filter((photo) => photo.image.trim());
          if (!photos.length) return null;
          return <section key={section.id} className="border-y bg-slate-50"><div className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map((photo, index) => <figure key={`${section.id}-${index}`}><div className="relative aspect-[4/3] overflow-hidden rounded-md bg-slate-200"><Image src={photo.image} alt={photo.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /></div>{photo.caption && <figcaption className="mt-2 text-sm text-slate-600">{photo.caption}</figcaption>}</figure>)}</div></div></section>;
        }
        if (section.type === 'projects') {
          const selected = data.selectedSlugs?.length ? projects.filter((project) => data.selectedSlugs?.includes(project.slug)) : projects;
          if (!selected.length) return null;
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{selected.map((project) => <Link key={project.slug} href={`/projects/${encodeURIComponent(project.slug)}`} className="overflow-hidden rounded-lg border bg-white"><div className="relative aspect-[4/3] bg-slate-100">{project.image && <Image src={project.image} alt={project.title} fill sizes="33vw" className="object-cover" />}</div><div className="p-4"><h3 className="font-semibold">{project.title}</h3><p className="mt-1 text-sm text-slate-500">{project.application || project.location}</p></div></Link>)}</div></section>;
        }
        if (section.type === 'relatedProducts') {
          const selected = products.filter((product) => data.selectedSlugs?.includes(product.slug));
          if (!selected.length) return null;
          return <section key={section.id} className="border-y bg-slate-50"><div className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{selected.map((product) => <Link key={product.slug} href={`/product/${encodeURIComponent(product.slug)}`} className="overflow-hidden rounded-lg border bg-white"><div className="relative aspect-square bg-slate-100">{product.image && <Image src={product.image} alt={product.name} fill sizes="25vw" className="object-cover" />}</div><div className="p-3"><h3 className="line-clamp-2 font-medium">{product.name}</h3>{product.price !== undefined && <p className="mt-1 text-sm text-slate-600">Rs. {product.price.toLocaleString()}</p>}</div></Link>)}</div></div></section>;
        }
        if (section.type === 'faqs') {
          const faqs = data.items || [];
          if (!faqs.length) return null;
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><SectionHeading section={section} service={service} /><div className="mt-6 max-w-3xl divide-y border-y">{faqs.map((faq, index) => <details key={`${section.id}-${index}`} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-brand-ink">{faq.title}<span aria-hidden className="text-xl text-slate-400 group-open:rotate-45">+</span></summary><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{faq.text}</p></details>)}</div></section>;
        }
        if (section.type === 'cta') {
          return <section key={section.id} className="bg-brand-ink text-white"><div className="catalog-container flex flex-col gap-5 py-12 sm:flex-row sm:items-center sm:justify-between"><div><SectionHeading section={section} service={service} /><p className="mt-2 max-w-2xl text-sm text-white/80">{data.text}</p></div><Button asChild className="shrink-0 bg-white text-brand-ink hover:bg-slate-100"><Link href={ctaHref} target={number ? '_blank' : undefined} rel={number ? 'noopener noreferrer' : undefined}>{data.buttonText || service.ctaLabel}</Link></Button></div></section>;
        }
        if (section.type === 'custom') {
          return <section key={section.id} className="catalog-container py-14 sm:py-16"><div className="grid items-center gap-8 lg:grid-cols-2"><div><SectionHeading section={section} service={service} /><p className="mt-4 whitespace-pre-wrap leading-relaxed text-slate-600">{data.text}</p></div>{data.video ? <video src={data.video} controls className="w-full rounded-lg" /> : data.image ? <div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src={data.image} alt={data.imageAlt || ''} fill sizes="50vw" className="object-cover" /></div> : null}</div></section>;
        }
        return null;
      })}
    </div>
  );
}
