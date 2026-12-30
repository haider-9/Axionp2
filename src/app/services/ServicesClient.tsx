'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ServiceFaqSection from '@/components/services/ServiceFaqSection';
import { Button } from '@/components/ui/button';
import { Marquee, MarqueeContent, MarqueeItem } from '@/components/ui/marquee';
import ServiceCarousel from '@/components/services/ServiceCarousel';
import LightingStandardsSection from '@/components/services/LightingStandardsSection';
import DeliveredProjectsSection from '@/components/services/DeliveredProjectsSection';
import type { ProjectPreview } from '@/lib/projectListing';
import type { serviceCard } from '@/lib/servicesServer';
import cieLogo from '../../../public/services/clients/CIE.webp';
import iesLogo from '../../../public/services/clients/IES.webp';
import iecLogo from '../../../public/services/clients/IEC.webp';
import neecaLogo from '../../../public/services/clients/NEECA.webp';
import QuotationSection from './QuotationSection';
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
  },
  {
    id: 'IES',
    name: 'Illuminating Engineering Society',
    href: 'https://ies.org/',
    logo: iesLogo,
  },
  {
    id: 'IEC',
    name: 'International Electrotechnical Commission',
    href: 'https://www.iec.ch/',
    logo: iecLogo,
  },
  {
    id: 'NEECA',
    name: 'National Energy Efficiency & Conservation Authority',
    href: 'https://neeca.gov.pk/',
    logo: neecaLogo,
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
      <ServiceCarousel
        id="service-cards"
        label="Our services"
        className="mt-8 md:grid-cols-2 md:gap-x-5 md:gap-y-6 lg:grid-cols-4"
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
      </ServiceCarousel>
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
  return (
    <div className={styles.page}>
      <QuotationSection services={serviceList} placement="services" />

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
          {organizations.map(({ id, name, href, logo }) => (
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
                  sizes="(min-width: 1366px) 305px, (min-width: 768px) 23vw, 46vw"
                  className={id === 'NEECA' ? styles.neeca : undefined}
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
                className="flex flex-col border-brand/50 pt-6 odd:pr-4 even:border-l even:pl-4 max-lg:nth-[-n+2]:border-b max-lg:nth-[-n+2]:pb-6 sm:odd:pr-6 sm:even:pl-6 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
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

      <ServiceFaqSection faqs={servicesFaqs} headingId="services-faq-heading" />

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
