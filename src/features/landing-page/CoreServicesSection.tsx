import { defaultServices, type ServiceItem } from '@/lib/services';
import { getPublishedServices } from '@/lib/servicesServer';
import CoreServicesCards from './CoreServicesCards';

const featuredSlugs = ['facade-lighting', 'linear-profile', 'stretch-fabric', 'mep-design', 'outdoor'];
const bundledOutdoor: Pick<ServiceItem, 'slug' | 'name' | 'shortDescription' | 'image' | 'imageAlt'> = {
  slug: 'outdoor',
  name: 'Outdoor Lighting',
  shortDescription: 'Lighting for gardens, pathways, terraces, and outdoor spaces.',
  image: '/collection-3.jpg',
  imageAlt: 'Outdoor lighting along a garden pathway',
};

export default async function CoreServicesSection() {
  let published: ServiceItem[];
  try {
    published = await getPublishedServices();
  } catch (error) {
    console.error('[CoreServicesSection] Unable to load published services; using bundled cards:', error);
    published = defaultServices;
  }

  const bySlug = new Map(published.map((service) => [service.slug, service]));
  const services = featuredSlugs.flatMap((slug) => {
    const service = bySlug.get(slug);
    if (service) return [service];
    return slug === 'outdoor' ? [bundledOutdoor] : [];
  });
  return <CoreServicesCards services={services} />;
}
