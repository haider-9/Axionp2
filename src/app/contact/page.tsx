import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import ContactClient from './ContactClient';
import Loading from '@/loading';
import { Metadata } from 'next';

// Generate metadata for SEO
export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  const title = 'Contact Axion Lights | Islamabad Lighting Store & Quotes';
  const description = 'Contact Axion Lights in I-9/4, Islamabad. Call or WhatsApp for LED lighting quotes, bulk orders, installation and expert consultation.';
  const keywords = 'contact Axion Lights, lighting shop Islamabad, LED lights I-9 Islamabad, Bismillah Market lighting, bulk lighting order Pakistan, lighting consultation Islamabad';
  const ogTitle = 'Contact Axion Lights | Get a Free Quote';
  const ogDescription = 'Visit us in Islamabad or message us on WhatsApp for quotes, bulk orders and installation.';

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: `${baseUrl}/contact`,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: 'website',
      url: `${baseUrl}/contact`,
      siteName: 'Axion Lights Pakistan',
      images: [
        {
          url: `${baseUrl}/Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Axion Lights Pakistan',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [`${baseUrl}/Logo.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// Main Server Component
export default async function ContactPage() {
  // Get base URL for schema
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Get contact details from env
  const phone = process.env.NEXT_PUBLIC_PHONE || '';
  const email = process.env.NEXT_PUBLIC_EMAIL || '';

  // Generate FAQPage schema
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How soon can you reply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'We prioritize quick responses and typically reply within 24 hours during business days (Monday-Saturday).',
        },
      },
      {
        '@type': 'Question',
        name: 'Do you ship internationally?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, we provide worldwide shipping with full tracking capabilities. International delivery times typically range from 5-10 business days.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do you offer free installation?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, we provide complimentary professional installation for orders exceeding $5,000. For smaller orders, we offer installation at competitive rates.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can you design custom frames?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Absolutely! Our expert designers can create custom frames tailored to your specific requirements. We offer comprehensive design consultations to ensure your vision comes to life.',
        },
      },
    ],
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
    telephone: phone?.startsWith('0') ? `+92${phone.slice(1)}` : `+${phone}`,
    email: email,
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

      {/* SEO-friendly hidden content */}
      <div className="sr-only">
        <h1>Contact Axion Lights - Get Expert Lighting Consultation</h1>
        <p>
          Contact Axion Lights for lighting quotes, consultations, or inquiries. 
          We respond within 24 hours. Located in Islamabad, Pakistan.
        </p>
        <address>
          Office 4-6 Basement Bismillah Market I-9/4 Islamabad
          <br />
          Phone: {phone?.startsWith('0') ? `+92${phone.slice(1)}` : `+${phone}`}
          <br />
          Email: {email}
          <br />
          Hours: Monday - Saturday: 9:00 AM to 5:00 PM
        </address>
      </div>

      <Suspense fallback={<Loading />}>
        <ContactClient />
      </Suspense>
    </>
  );
}
