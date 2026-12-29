import type { ServiceItem } from '@/lib/services';
import type { RelatedServiceProduct, RelatedServiceProject } from '@/lib/servicesServer';
import type { getServiceSettings } from '@/lib/serviceSettings';
import OtherServicesSection from './OtherServicesSection';
import ServiceSectionsRenderer from './ServiceSectionsRenderer';

type SharedSettings = Awaited<ReturnType<typeof getServiceSettings>>;

export default function ServiceSectionsPage({
  service,
  settings,
  projects,
  products,
  otherServices,
}: {
  service: ServiceItem;
  settings: SharedSettings;
  projects: RelatedServiceProject[];
  products: RelatedServiceProduct[];
  otherServices: ServiceItem[];
}) {
  return (
    <>
      {service.sections && !service.sections.some(section => section.visible && section.type === 'hero') && (
        <h1 className="catalog-container pt-10 text-3xl font-semibold leading-tight tracking-tight sm:pt-12 sm:text-4xl lg:text-[2.75rem]">{service.name}</h1>
      )}
      <ServiceSectionsRenderer
        service={service}
        settings={settings}
        projects={projects}
        products={products}
      />
      <OtherServicesSection services={otherServices} />
    </>
  );
}
