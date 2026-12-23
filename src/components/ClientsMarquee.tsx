'use client';

import Image from 'next/image';
import { Marquee, MarqueeContent, MarqueeItem } from '@/components/ui/marquee';

const clients = [
  { name: 'Movenpick Hotels & Resorts', logo: '/clients/movenpick.png' },
  { name: 'Marriott Hotels, Resorts & Suites', logo: '/clients/marriott.png' },
  { name: 'Junaid Jamshed (J.)', logo: '/clients/junaid-jamshed.png' },
  { name: 'DHA Islamabad–Rawalpindi', logo: '/clients/dha.png' },
  { name: 'J7', logo: '/clients/j7.png' },
  { name: 'National University of Sciences & Technology (NUST)', logo: '/clients/nust.png' },
  { name: 'National Accountability Bureau (NAB)', logo: '/clients/nab.png' },
  { name: 'Fauji Foundation Pakistan', logo: '/clients/fauji-foundation.png' },
  { name: 'ACM Group of Industries', logo: '/clients/acm.png' },
  { name: 'Mari Energies', logo: '/clients/mari-energies.png' },
  { name: 'CNEXT', logo: '/clients/cnext.png' },
  { name: "Levi's", logo: '/clients/levis.png' },
  { name: 'Bestway Cement', logo: '/clients/bestway.png' },
  { name: 'Bestway Automotive', logo: '/clients/bestway-automotive.png' },
  { name: 'Citadel 7', logo: '/clients/citadel7.png' },
];

export default function ClientsMarquee() {
  return (
    <section className="border-t border-gray-100 bg-white py-16" aria-labelledby="clients-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 id="clients-heading" className="mb-4 text-2xl font-bold text-gray-900 sm:text-3xl">
            Trusted by Leading Organizations
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-gray-600">
            We&apos;re proud to illuminate spaces for organizations and businesses across Pakistan.
          </p>
        </div>

        <Marquee className="py-4">
          <MarqueeContent speed={60}>
            {clients.map((client) => (
              <MarqueeItem key={client.logo} className="mx-2 sm:mx-4">
                <div className="flex h-[86px] w-[172px] items-center justify-center p-2 sm:h-[102px] sm:w-[204px]">
                  <Image
                    src={client.logo}
                    alt={client.name}
                    title={client.name}
                    width={204}
                    height={102}
                    className="h-full w-full object-contain"
                  />
                </div>
              </MarqueeItem>
            ))}
          </MarqueeContent>
        </Marquee>
      </div>
    </section>
  );
}
