import { breadcrumbList, pageMetadata } from '@/lib/pageMetadata';
import StructuredData from '@/components/StructuredData';
import { makeUrl } from '@/lib/sitemap';
import BulkOrders from '@/components/BulkOrders';
import DealerCard from '@/components/DealerCard';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DealerRequestForm from '@/features/support/DealerRequestForm';
import { SupportHero } from '@/features/support/SupportPage';

export const metadata = pageMetadata({
  path: '/dealers',
  title: 'Lighting Dealers & Distributors in Pakistan | Axion Lights',
  description: 'Find Axion Lights dealers in Lahore, Islamabad and Karachi. Browse the dealer directory or contact our team to become a lighting distributor in Pakistan.',
});

const locations = [
  { city: 'Lahore', dealers: [{ name: 'Fanar', image: '/distributors/fanar.png' }] },
  {
    city: 'Islamabad',
    dealers: [{ name: 'Islamabad Lights', image: '/distributors/islamabad-lights.png' }],
  },
  {
    city: 'Karachi',
    dealers: [
      { name: 'Massivelight', image: '/distributors/massivelight.png' },
      { name: 'Roshnilights', image: '/distributors/roshnilights.png' },
    ],
  },
];

export default function DealersPage() {
  const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, '');

  return (
    <div>
      <StructuredData nodes={[
        breadcrumbList({ name: 'Dealers & distributors', path: '/dealers' }),
        {
          '@type': 'CollectionPage', name: 'Axion Lights dealer directory', url: makeUrl('/dealers'),
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: locations.flatMap(({ city, dealers }) =>
              dealers.map(dealer => ({ name: dealer.name, city })),
            ).map(({ name, city }, index) => ({
              '@type': 'ListItem', position: index + 1,
              item: {
                '@type': 'Store', name,
                address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: 'PK' },
              },
            })),
          },
        },
      ]} />
      <SupportHero
        title="Dealers & distributors"
        description="Find an Axion Lights dealer in Lahore, Islamabad, or Karachi."
      >
        <Button asChild variant="brand" className="mt-6">
          <a href="#dealer-inquiry">
            Become a dealer <ArrowRight aria-hidden />
          </a>
        </Button>
      </SupportHero>

      <div className="catalog-container grid items-start gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        <section aria-labelledby="dealer-directory">
          <h2 id="dealer-directory" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Dealer directory
          </h2>
          <div className="mt-5 divide-y border-y">
            {locations.map(({ city, dealers }) => (
              <div key={city} className="grid gap-3 py-5 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-950">
                  <MapPin className="size-4 text-brand" aria-hidden /> {city}
                </h3>
                <ul className="grid gap-3">
                  {dealers.map(({ name, image }) => (
                    <li key={name}>
                      <DealerCard name={name} imageSrc={image} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <BulkOrders />

        <section
          id="dealer-inquiry"
          aria-labelledby="dealer-inquiry-title"
          className="scroll-mt-8 rounded-xl border bg-muted p-5 sm:p-7"
        >
          <h2 id="dealer-inquiry-title" className="text-2xl font-semibold tracking-tight">
            Become a dealer
          </h2>
          <p className="mb-5 mt-2 text-sm leading-relaxed text-muted-foreground">
            Share your details and send your inquiry to Axion on WhatsApp.
          </p>
          {whatsappNumber ? (
            <DealerRequestForm whatsappNumber={whatsappNumber} />
          ) : (
            <Button asChild variant="brand">
              <Link href="/contact">Contact Axion</Link>
            </Button>
          )}
        </section>
      </div>
    </div>
  );
}
