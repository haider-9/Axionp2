import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { getSiteUrl } from '@/lib/sitemap';
import { findServiceByOldSlug, getPublishedServices, getRelatedProductsBySlugs, getRelatedProjectsBySlugs } from '@/lib/servicesServer';
import { getServiceSettings } from '@/lib/serviceSettings';
import ServiceSectionsPage from '@/components/services/ServiceSectionsPage';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  // Generate on demand, including renamed services, using the current publication state.
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const allServices = await getPublishedServices();
  const service = allServices.find((item) => item.slug === slug && item.status !== 'draft');

  if (!service) {
    return {
      title: 'Service Not Found | Axion Lights',
      description: 'The requested service could not be found.',
    };
  }

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/services/${service.slug}`;
  const title = service.seoTitle || `${service.name} in Pakistan | Axion Lights`;
  const description = service.metaDescription || service.shortDescription;
  const socialImage = service.socialImage || service.mainImage || service.image;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: 'website',
      url,
      siteName: 'Axion Lights Pakistan',
      images: [{ url: socialImage, width: 1200, height: 800, alt: service.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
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

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const allServices = await getPublishedServices();
  const service = allServices.find((item) => item.slug === slug && item.status !== 'draft');

  if (!service) {
    const renamedService = await findServiceByOldSlug(slug);
    if (renamedService && renamedService.status !== 'draft') {
      permanentRedirect(`/services/${encodeURIComponent(renamedService.slug)}`);
    }
    notFound();
  }

  const otherServices = allServices.filter((item) => item.slug !== service.slug && item.status !== 'draft');
  const sectionProjectSlugs = (service.sections || [])
    .filter((section) => section.type === 'projects' && section.visible)
    .flatMap((section) => section.data.selectedSlugs || []);
  const relatedProjectSlugs = [...(service.relatedProjects || []), ...sectionProjectSlugs];
  const relatedProductSlugs = (service.sections || [])
    .filter((section) => section.type === 'relatedProducts' && section.visible)
    .flatMap((section) => section.data.selectedSlugs || []);
  const [relatedProjects, relatedProducts, sharedSettings] = await Promise.all([
    getRelatedProjectsBySlugs(relatedProjectSlugs),
    getRelatedProductsBySlugs(relatedProductSlugs),
    getServiceSettings(),
  ]);
  const siteUrl = getSiteUrl();

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/services` },
          { '@type': 'ListItem', position: 3, name: service.name, item: `${siteUrl}/services/${service.slug}` },
        ],
      },
      {
        '@type': 'Service',
        name: service.mainHeading || service.name,
        description: service.description || service.shortDescription,
        serviceType: service.name,
        provider: { '@type': 'Organization', name: 'Axion Lights Pakistan', url: siteUrl },
        areaServed: { '@type': 'Country', name: 'Pakistan' },
        url: `${siteUrl}/services/${service.slug}`,
        image: service.mainImage || service.image,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceSchema) }}
      />
      <ServiceSectionsPage
        service={service}
        settings={sharedSettings}
        projects={relatedProjects}
        products={relatedProducts}
        otherServices={otherServices}
      />
    </>
  );
}
