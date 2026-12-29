import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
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
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {otherServices.map((service) => {
          const image = service.cardImage || service.mainImage || service.image;
          return (
            <Link
              key={service.slug}
              href={`/services/${encodeURIComponent(service.slug)}`}
              className="group flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                {image && (
                  <Image
                    src={image}
                    alt={service.imageAlt || service.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-[1.02]"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h3 className="text-base font-semibold leading-snug text-neutral-900">
                  {service.mainHeading || service.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600">
                  {service.shortDescription}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
