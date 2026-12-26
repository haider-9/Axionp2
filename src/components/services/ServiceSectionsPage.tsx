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