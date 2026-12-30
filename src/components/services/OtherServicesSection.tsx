import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ServiceCarousel from './ServiceCarousel';
import type { ServiceItem } from '@/lib/services';

export default function OtherServicesSection({ services }: { services: ServiceItem[] }) {
  const otherServices = services.filter((service) => service.status !== 'draft');
  if (!otherServices.length) return null;

  return (
    <section aria-labelledby="other-services" className="catalog-container py-12 sm:py-14 lg:py-16">
      <h2 id="other-services" className="text-left text-[1.625rem] font-semibold leading-tight tracking-tight text-neutral-900 sm:text-3xl">
        Other services
      </h2>
      <div className="mt-3 flex justify-start">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-strong"
        >
          All services
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <ServiceCarousel
        id="other-service-cards"
        label="Other services"
        className="mt-6 md:mt-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3"
      >
        {otherServices.map((service) => (
          <Link
            key={service.slug}
            href={`/services/${encodeURIComponent(service.slug)}`}
            className="group flex w-[82%] shrink-0 snap-center flex-col overflow-hidden rounded-md bg-white transition-shadow duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:w-auto md:border md:border-slate-200 md:hover:shadow-md"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-brand-tint md:aspect-[4/3] md:rounded-none md:bg-slate-200">
              <Image
                src={service.cardImage || service.mainImage || service.image || '/Living_Room_Modern1.jpg'}
                alt={service.imageAlt || service.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 46vw, 78vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.025]"
              />
            </div>
            <div className="flex flex-1 flex-col pt-4 md:p-5">
              <h3 className="text-base font-semibold leading-normal tracking-tight text-neutral-900 group-hover:text-brand md:leading-snug md:tracking-normal">
                {service.mainHeading || service.name}
              </h3>
              <p className="mt-2 hidden text-sm leading-relaxed text-neutral-600 md:line-clamp-2">
                {service.shortDescription}
              </p>
            </div>
          </Link>
        ))}
      </ServiceCarousel>
    </section>
  );
}
