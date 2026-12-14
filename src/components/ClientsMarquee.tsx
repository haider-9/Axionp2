'use client';

import Image from 'next/image';
import { Marquee, MarqueeContent, MarqueeItem } from '@/components/ui/marquee';
import { cn } from '@/lib/utils';

const catalogueClients = [
  { name: 'Mövenpick Hotels & Resorts', file: 'movenpick' },
  { name: 'Marriott Hotels, Resorts & Suites', file: 'marriott' },
  { name: 'Junaid Jamshed (J.)', file: 'junaid-jamshed' },
  { name: 'DHA Islamabad–Rawalpindi', file: 'dha-islamabad-rawalpindi' },
  { name: 'J7', file: 'j7' },
  { name: 'National University of Sciences & Technology (NUST)', file: 'nust' },
  { name: 'National Accountability Bureau (NAB)', file: 'nab' },
  { name: 'Fauji Foundation Pakistan', file: 'fauji-foundation' },
  { name: 'ACM Group of Industries', file: 'acm-group' },
  { name: 'Mari Energies', file: 'mari-energies' },
  { name: 'CNEXT', file: 'cnext' },
  { name: 'Levi’s', file: 'levis' },
  { name: 'Bestway Cement', file: 'bestway' },
  { name: 'Blue-and-green B emblem', file: 'blue-green-emblem' },
  { name: 'Citadel 7', file: 'citadel-7' },
];

const clients: { name: string; logo: string; catalogue?: boolean }[] = [
  ...catalogueClients.map(({ name, file }) => ({
    name,
    logo: `/clients/catalogue-2026/${file}.webp`,
    catalogue: true,
  })),
  { name: 'Pranzo Hotel', logo: '/clients/Pranzo Hotel.png' },
  { name: 'Islamabad Lights', logo: '/clients/Islamabad Lights.png' },
  { name: 'Ultronics Lights', logo: '/clients/Ultronics Lights.jpg' },
  { name: 'Evetech Solutions', logo: '/clients/New folder/evetech-solutions.png' },
  { name: 'Motorway City', logo: '/clients/New folder/motorway-city.png' },
  { name: 'Powerline Technologies (PLTi)', logo: '/clients/PLTi.jpg' },
  { name: 'SecretSky Cafe', logo: '/clients/New folder/secretsky-cafe.png' },
  { name: 'FNZ Trading', logo: '/clients/New folder/fnz-trading.png' },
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
                <div className={cn(
                  'flex h-24 w-40 items-center justify-center rounded-lg px-3 py-2 sm:h-[105px] sm:w-[180px]',
                  client.catalogue && 'bg-[#ecf1f7]',
                )}>
                  <Image
                    src={client.logo}
                    alt={client.name}
                    title={client.name}
                    width={180}
                    height={105}
                    className="h-full w-full object-contain"
                    unoptimized={client.catalogue}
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
