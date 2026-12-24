import type { ServiceItem } from '@/lib/services';
import type { RelatedServiceProduct, RelatedServiceProject } from '@/lib/servicesServer';
import type { getServiceSettings } from '@/lib/serviceSettings';
import ServiceFaqSection from './ServiceFaqSection';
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
  const hasVisibleFaqSection = service.sections?.some(
    (section) => section.type === 'faqs' && section.visible,
  );
  const faqs = service.faqs || [];

  return (
    <>
      <ServiceSectionsRenderer
        service={service}
        settings={settings}
        projects={projects}
        products={products}
      />
      {!hasVisibleFaqSection && faqs.length > 0 && <ServiceFaqSection faqs={faqs} />}
      <OtherServicesSection services={otherServices} />
    </>
  );
}