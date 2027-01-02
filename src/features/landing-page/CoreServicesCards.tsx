'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { ServiceItem } from '@/lib/services';

type CoreService = Pick<ServiceItem, 'slug' | 'name' | 'shortDescription' | 'image' | 'imageAlt' | 'cardImage' | 'mainImage'>;

const displayNames: Record<string, string> = {
  'facade-lighting': 'Facade Lighting',
  'linear-profile': 'Linear Profile Lighting',
  'stretch-fabric': 'Stretch Fabric Ceiling',
  'mep-design': 'MEP Design and Planning',
  outdoor: 'Outdoor Lighting',
};

export default function CoreServicesCards({ services }: { services: CoreService[] }) {
  const [active, setActive] = useState(0);

  return (
    <section aria-labelledby="core-services-heading" className="mx-auto max-w-[85rem] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center lg:gap-10">
        <div className="max-w-lg">
          <p className="text-sm font-medium text-neutral-500">Design, supply and installation</p>
          <h2 id="core-services-heading" className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl lg:text-4xl">Lighting services for your project</h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">From facade and ceiling lighting to detailed planning, our team can help shape the right solution for your space.</p>
          <Link href="/services" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#081f3d] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#12345d]">View all services</Link>
        </div>

      <div className="flex h-[360px] min-w-0 gap-1.5 overflow-x-auto rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:h-[420px] sm:gap-2">
        {services.map((service, index) => {
          const isActive = active === index;
          const title = displayNames[service.slug] || service.name;
          return (
            <article
              key={service.slug}
              className={`group relative isolate min-w-0 shrink-0 overflow-hidden rounded-lg bg-[#102642] transition-[flex-basis,flex-grow] duration-500 ease-out ${
                isActive ? 'basis-[60%] grow sm:basis-[52%]' : 'basis-12 grow-0 sm:basis-14'
              }`}
            >
              <Image
                src={service.cardImage || service.mainImage || service.image || '/Living_Room_Modern1.jpg'}
                alt={service.imageAlt || title}
                fill
                sizes="(min-width: 1360px) 500px, (min-width: 1024px) 38vw, (min-width: 640px) 70vw, 100vw"
                className={`-z-10 object-cover transition-transform duration-700 ${isActive ? 'scale-100' : 'scale-110'}`}
                priority={index === 0}
              />
              <div className={`absolute inset-0 -z-10 transition-colors duration-300 ${isActive ? 'bg-gradient-to-t from-black/80 via-black/15 to-black/5' : 'bg-black/35 group-hover:bg-black/20'}`} />

              <button
                type="button"
                aria-label={`${isActive ? 'Collapse' : 'Show'} ${title}`}
                aria-expanded={isActive}
                aria-controls={`core-service-${service.slug}`}
                onClick={() => setActive(isActive ? -1 : index)}
                className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white"
              />

              {isActive ? (
                <div id={`core-service-${service.slug}`} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 text-white sm:p-6">
                  <h3 className="text-lg font-bold leading-tight sm:text-2xl">{title}</h3>
                  <p className="mt-1.5 line-clamp-2 max-w-lg text-xs leading-relaxed text-white/90 sm:text-sm">{service.shortDescription}</p>
                  <Link href={`/services/${encodeURIComponent(service.slug)}`} className="pointer-events-auto mt-2 inline-flex min-h-11 min-w-40 items-center text-xs font-semibold text-white underline underline-offset-4 hover:text-white/80 sm:mt-3 sm:text-sm">
                    Explore service <span aria-hidden="true" className="ml-1">→</span>
                  </Link>
                </div>
              ) : (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                  <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-xs font-semibold text-white drop-shadow sm:text-sm">{title}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
      </div>
    </section>
  );
}
