import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import StructuredData from '@/components/StructuredData';
import { breadcrumbList, faqNodes, imageUrl, pageMetadata } from '@/lib/pageMetadata';
import { isIndexableService, type ServiceItem } from '@/lib/services';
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

const publishedServices = cache(getPublishedServices);

const resolveService = cache(async (slug: string) => {
  const services = await publishedServices();
  const service = services.find(item => item.slug === slug);
  if (service) return service;
  const renamed = await findServiceByOldSlug(slug);
  if (renamed) permanentRedirect(`/services/${encodeURIComponent(renamed.slug)}`);
  notFound();
});

function serviceDescription(service: ServiceItem) {
  return service.metaDescription?.trim() || service.shortDescription.trim() ||
    `Explore ${service.name} from Axion Lights in Pakistan. Discuss your space, project stage and lighting requirements with our team and request a quote.`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = await resolveService((await params).slug);
  return pageMetadata({
    path: `/services/${encodeURIComponent(service.slug)}`,
    title: service.seoTitle?.trim() || `${service.name} in Pakistan | Axion Lights`,
    description: serviceDescription(service),
    image: service.socialImage || service.mainImage || service.image || service.cardImage,
    imageAlt: service.imageAlt || service.name,
    index: isIndexableService(service),
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const service = await resolveService((await params).slug);
  const otherServices = (await publishedServices()).filter(item => item.slug !== service.slug);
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

  const path = `/services/${encodeURIComponent(service.slug)}`;
  const image = service.mainImage || service.image || service.cardImage || service.socialImage;
  const serviceSchema = {
    '@type': 'Service',
    name: service.name,
    description: service.description || serviceDescription(service),
    serviceType: service.name,
    provider: { '@id': `${siteUrl}#organization` },
    areaServed: { '@type': 'Country', name: 'Pakistan' },
    url: `${siteUrl}${path}`,
    image: image ? imageUrl(image) : undefined,
  };
  const faqs = service.sections
    ? service.sections.filter(section => section.visible && section.type === 'faqs')
        .flatMap(section => (section.data.items || []).map(item => ({
          question: item.title, answer: item.text,
        })))
    : service.faqs || [];

  return (
    <>
      <StructuredData nodes={[
        breadcrumbList({ name: 'Services', path: '/services' }, { name: service.name, path }),
        serviceSchema,
        ...faqNodes(faqs),
      ]} />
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
