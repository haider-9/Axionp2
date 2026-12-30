import { getSiteUrl } from '@/lib/sitemap';
import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import ContactClient from './ContactClient';
import QuotationSection from '../services/QuotationSection';
import { getPublishedServices, serviceCard } from '@/lib/servicesServer';
import { contactFaqs } from './faqs';
import Loading from '@/loading';
import { pageMetadata } from '@/lib/pageMetadata';

export const metadata = pageMetadata({
  path: '/contact',
  title: 'Contact Axion Lights | Lighting Quotes & Islamabad Office',
  description: 'Call or WhatsApp Axion Lights for LED lighting quotes, bulk orders and installation. Find our Islamabad office in I-9/4 and check our opening hours.',
});

async function ContactQuotation() {
  const services = await getPublishedServices().catch(error => {
    console.error('Unable to load quotation images', error);
    return [];
  });
  return <QuotationSection services={services.map(serviceCard)} placement="contact" />;
}

// Main Server Component
export default async function ContactPage() {
  // Get base URL for schema
  const baseUrl = getSiteUrl();

  // Get contact details from env
  const phone = (process.env.NEXT_PUBLIC_PHONE || '').replace(/\D/g, '');
  const telephone = phone ? (phone.startsWith('0') ? `+92${phone.slice(1)}` : `+${phone}`) : undefined;
  const email = process.env.NEXT_PUBLIC_EMAIL || '';

  // Generate FAQPage schema
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: contactFaqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };

  // Generate ContactPage schema
  const contactPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Axion Lights',
    description: 'Get in touch with Axion Lights for quotes, consultations, or inquiries.',
    url: `${baseUrl}/contact`,
  };

  // Generate LocalBusiness schema
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${baseUrl}#organization`,
    name: 'Axion Lights',
    image: `${baseUrl}/Logo.png`,
    url: baseUrl,
    telephone,
    email: email || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Office 4-6 Basement Bismillah Market I-9/4',
      addressLocality: 'Islamabad',
      addressCountry: 'PK',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 33.6590544,
      longitude: 73.0645897,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '17:00',
      },
    ],
    priceRange: '$$',
    areaServed: {
      '@type': 'Country',
      name: 'Pakistan',
    },
  };

  // Generate BreadcrumbList schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Contact',
        item: `${baseUrl}/contact`,
      },
    ],
  };

  return (
    <>
      {/* JSON-LD Schema for FAQs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />

      {/* JSON-LD Schema for Contact Page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactPageSchema) }}
      />

      {/* JSON-LD Schema for Local Business */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(localBusinessSchema) }}
      />

      {/* JSON-LD Schema for Breadcrumbs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <Suspense fallback={<Loading />}>
        <ContactClient
          quotation={
            <Suspense fallback={<Loading inline />}>
              <ContactQuotation />
            </Suspense>
          }
        />
      </Suspense>
    </>
  );
}
