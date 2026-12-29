'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Marquee, MarqueeContent, MarqueeItem } from '@/components/ui/marquee';
import LightingStandardsSection from '@/components/services/LightingStandardsSection';
import DeliveredProjectsSection from '@/components/services/DeliveredProjectsSection';
import type { ProjectPreview } from '@/lib/projectListing';
import type { serviceCard } from '@/lib/servicesServer';
import { formatPhoneNumber } from '@/lib/utils';
import cieLogo from '../../../public/services/clients/CIE.png';
import iesLogo from '../../../public/services/clients/IES.png';
import iecLogo from '../../../public/services/clients/IEC.png';
import neecaLogo from '../../../public/services/clients/NEECA.png';
import QuotationWizard from './QuotationWizard';
import styles from './Services.module.css';

type Card = ReturnType<typeof serviceCard>;

const sectors = [
  'Residential',
  'Commercial',
  'Hospitality',
  'Architectural',
  'Government',
  'Landscape',
  'Industrial',
];
const organizations = [
  {
    id: 'CIE',
    name: 'International Commission on Illumination',
    href: 'https://www.cie.co.at/',
    logo: cieLogo,
    style: styles.cie,
  },
  {
    id: 'IES',
    name: 'Illuminating Engineering Society',
    href: 'https://ies.org/',
    logo: iesLogo,
    style: styles.ies,
  },
  {
    id: 'IEC',
    name: 'International Electrotechnical Commission',
    href: 'https://www.iec.ch/',
    logo: iecLogo,
    style: styles.iec,
  },
  {
    id: 'NEECA',
    name: 'National Energy Efficiency & Conservation Authority',
    href: 'https://neeca.gov.pk/',
    logo: neecaLogo,
    style: styles.neeca,
  },
];
const stages = [
  {
    title: 'Design',
    description: 'We plan the layout, fixtures and wiring around your space.',
    value: '15+',
    label: 'years of experience',
  },
  {
    title: 'Supply',
    description: 'Fixtures, profiles and drivers come from one supplier.',
    value: '200+',
    label: 'products in our range',
  },
  {
    title: 'Install',
    description: 'Our in-house team fits and hands over your project.',
    value: '700+',
    label: 'projects delivered',
  },
  {
    title: 'Support',
    description: 'We stay available after handover, with a 1-year warranty.',
    value: '24/7',
    label: 'support',
  },
];

function ServiceGrid({ services }: { services: Card[] }) {
  const [expanded, setExpanded] = useState(false);
  const [slide, setSlide] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  function moveTo(index: number) {
    const row = track.current;
    const card = row?.children[index] as HTMLElement | undefined;
    if (!row || !card) return;
    row.scrollTo({
      left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={`${styles.wrap} ${styles.section}`}
    >
      <h2 id="services-heading" className={styles.heading}>
        Our services
      </h2>
      <p className={styles.lead}>Select a service to see scope, process and where it works best.</p>
      <div
        id="service-cards"
        ref={track}
        onScroll={({ currentTarget }) => {
          const first = currentTarget.firstElementChild as HTMLElement | null;
          const second = first?.nextElementSibling as HTMLElement | null;
          if (!first || !second) return;
          const stride = second.offsetLeft - first.offsetLeft;
          if (stride > 0) {
            const nearest = Math.round(currentTarget.scrollLeft / stride);
            setSlide(Math.max(0, Math.min(services.length - 1, nearest)));
          }
        }}
        className="relative mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-6 md:overflow-visible lg:grid-cols-4"
      >
        {services.map((service, index) => (
          <Link
            key={service.slug}
            href={`/services/${encodeURIComponent(service.slug)}`}
            className={`group block w-[82%] shrink-0 snap-center rounded-md focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:w-auto ${!expanded && index >= 8 ? 'md:hidden' : ''}`}
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-brand-tint">
              <Image
                src={service.cardImage || '/Living_Room_Modern1.jpg'}
                alt={service.imageAlt || service.name}
                fill
                sizes="(min-width: 1366px) 305px, (min-width: 1024px) 23vw, (min-width: 768px) 46vw, 78vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.025]"
              />
            </div>
            <h3 className="mt-4 text-base font-semibold leading-normal tracking-tight group-hover:text-brand">
              {service.mainHeading || service.name}
            </h3>
          </Link>
        ))}
      </div>
      {services.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 md:hidden">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border disabled:opacity-40"
            disabled={slide <= 0}
            onClick={() => moveTo(slide - 1)}
            aria-label="Previous service"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm tabular-nums" aria-live="polite">
            {slide + 1} / {services.length}
          </span>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border disabled:opacity-40"
            disabled={slide >= services.length - 1}
            onClick={() => moveTo(slide + 1)}
            aria-label="Next service"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
      {services.length > 8 && (
        <div className="mt-6 hidden justify-center md:flex">
          <Button
            type="button"
            size="lg"
            className="h-12 text-base font-semibold"
            aria-expanded={expanded}
            aria-controls="service-cards"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show fewer services' : 'View all services'}
          </Button>
        </div>
      )}
    </section>
  );
}

export default function ServicesClient({
  serviceList,
  projects,
  servicesFaqs,
}: {
  serviceList: Card[];
  projects: ProjectPreview[] | null;
  servicesFaqs: { question: string; answer: string }[];
}) {
  const whatsapp =
    (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '').replace(/\D/g, '') || '923174411140';
  const photos = Object.fromEntries(
    serviceList.map((service) => [service.slug, service.cardImage]),
  );
  const hero = photos['linear-profile'] || '/services/linear-profile-lighting-installation.png';

  return (
    <div className={styles.page}>
      <section id="quote-wizard" aria-labelledby="quote-heading" className={styles.hero}>
        <div className={styles.backdrop}>
          <Image
            src={hero}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
        </div>
        <div className={styles.wrap}>
          <div className="mb-7 text-center text-white sm:mb-9">
            <h1
              id="quote-heading"
              className="text-[clamp(1.75rem,2.85vw,2.5rem)] font-semibold leading-tight tracking-tight"
            >
              Lighting design, supply and installation
            </h1>
            <p className="mt-2 text-base leading-normal sm:text-lg">
              Get a project quotation in four quick steps. Prefer to talk?{' '}
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block underline underline-offset-2"
              >
                WhatsApp {formatPhoneNumber(whatsapp)}
              </a>
            </p>
          </div>
          <QuotationWizard whatsapp={whatsapp} hero={hero} photos={photos} />
        </div>
      </section>

      <Marquee className="bg-brand py-2 text-white motion-reduce:[&_.rfm-marquee]:[animation-play-state:paused]">
        <MarqueeContent speed={45} autoFill pauseOnHover>
          {sectors.map((sector) => (
            <MarqueeItem
              key={sector}
              className="flex items-center gap-7 px-3 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              {sector}
              <span aria-hidden className="size-0.75 rounded-full bg-white" />
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>

      <ServiceGrid services={serviceList} />
      <DeliveredProjectsSection projects={projects} />

      <section
        aria-labelledby="lighting-organizations-heading"
        className={`${styles.wrap} ${styles.section}`}
      >
        <h2 id="lighting-organizations-heading" className={styles.heading}>
          Standards we follow
        </h2>
        <ul className={styles.logos}>
          {organizations.map(({ id, name, href, logo, style }) => (
            <li key={id}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={`${name} (${id})`}
                aria-label={`${name} (${id}), opens in a new tab`}
                className="focus-visible:outline-brand"
              >
                <Image
                  src={logo}
                  alt=""
                  sizes="(min-width: 768px) 265px, 42vw"
                  className={style}
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <LightingStandardsSection />

      <section
        id="why-axion"
        aria-labelledby="why-axion-heading"
        className="bg-[var(--services-surface)]"
      >
        <div className={`${styles.wrap} ${styles.section}`}>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">
            Why choose us
          </p>
          <h2
            id="why-axion-heading"
            className="mt-3 text-[clamp(1.875rem,3.1vw,2.75rem)] font-semibold leading-tight tracking-tight"
          >
            One team. Every stage of your lighting.
          </h2>
          <div className="mt-9 grid grid-cols-2 border-t-2 border-brand sm:mt-14 lg:grid-cols-4">
            {stages.map(({ title, description, value, label }, index) => (
              <article
                key={title}
                className="flex flex-col border-[var(--services-line)] pt-6 odd:pr-4 even:border-l even:pl-4 sm:odd:pr-6 sm:even:pl-6 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
              >
                <span className="text-sm font-semibold text-brand">0{index + 1}</span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
                <p className={`${styles.lead} mb-8 sm:mb-16`}>{description}</p>
                <p className="mt-auto text-[2.25rem] font-semibold leading-tight tracking-tight text-brand [font-family:var(--font-poppins)] sm:text-5xl">
                  {value}
                </p>
                <p className="mt-2 text-sm sm:text-base">{label}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="services-faq-heading"
        className={`${styles.wrap} ${styles.section}`}
      >
        <h2 id="services-faq-heading" className={styles.heading}>
          Frequently asked questions
        </h2>
        <div className="mt-8 divide-y divide-[var(--services-line)] border-y border-[var(--services-line)]">
          {servicesFaqs.map(({ question, answer }, index) => (
            <details key={question} open={index === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-base font-semibold sm:text-lg [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white sm:size-9"
                  aria-hidden
                >
                  <Plus size={16} className="group-open:hidden" />
                  <Minus size={16} className="hidden group-open:block" />
                </span>
              </summary>
              <p className="max-w-[52rem] pb-5 leading-relaxed text-[var(--services-muted)]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-brand text-white" aria-labelledby="plan-heading">
        <div
          className={`${styles.wrap} ${styles.section} flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center`}
        >
          <div>
            <h2 id="plan-heading" className={styles.heading}>
              Plan your lighting project
            </h2>
            <p className="mt-3">Share your requirements and our team will guide the next step.</p>
          </div>
          <Button
            asChild
            size="lg"
            className="h-12 bg-white text-base font-semibold text-brand hover:bg-brand-tint"
          >
            <a href="#quote-wizard">Get a project quotation</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
