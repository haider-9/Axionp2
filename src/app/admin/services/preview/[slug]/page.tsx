'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import Loading from '@/loading';
import ServiceSectionsPage from '@/components/services/ServiceSectionsPage';
import type { ServiceItem } from '@/lib/services';

type PreviewSettings = {
  standards: { icon: string; title: string; text: string }[];
  whyChooseUs: { title: string; text: string }[];
  icons: { name: string; svg: string }[];
};

export default function ServicePreviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    fetch(`/api/services/${encodeURIComponent(slug)}?includeDrafts=true`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success)
          throw new Error(result.error || 'Could not load preview');
        setService(result.data);
      })
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : 'Could not load preview'),
      );
  }, [slug]);

  if (!service)
    return (
      <div className="flex justify-center p-8">
        <Loading sizeFactor={0.4} label="Loading preview" />
      </div>
    );

  return (
    <main className="relative left-1/2 w-screen -translate-x-1/2">
      <div className="sticky top-0 z-50 border-b bg-white px-4 py-2 text-center text-xs font-medium text-slate-600">
        Unpublished preview · {service.status}
      </div>
      <PreviewContent service={service} />
    </main>
  );
}

function PreviewContent({ service }: { service: ServiceItem }) {
  const [settings, setSettings] = useState<PreviewSettings | null>(null);
  const [projects, setProjects] = useState<
    { slug: string; title: string; application?: string; location?: string; image?: string }[]
  >([]);
  const [products, setProducts] = useState<
    { slug: string; name: string; image?: string; price?: number }[]
  >([]);
  const [otherServices, setOtherServices] = useState<ServiceItem[]>([]);
  useEffect(() => {
    const selectedProductSlugs = [
      ...new Set(
        (service.sections || [])
          .filter((section) => section.type === 'relatedProducts')
          .flatMap((section) => section.data.selectedSlugs || []),
      ),
    ];
    const productParams = new URLSearchParams({ slugs: selectedProductSlugs.join(',') });
    Promise.all([
      fetch('/api/services/settings').then((response) => response.json()),
      fetch('/api/projects').then((response) => response.json()),
      fetch(`/api/products/by-slugs?${productParams}`).then((response) => response.json()),
      fetch('/api/services?includeDrafts=true').then((response) => response.json()),
    ]).then(([settingsResult, projectsResult, productsResult, servicesResult]) => {
      if (settingsResult.success) setSettings(settingsResult.data);
      if (projectsResult.success)
        setProjects(
          projectsResult.data.map(
            (item: {
              slug: string;
              title: string;
              overview?: string;
              application?: string;
              location?: string;
              images?: string[];
            }) => ({
              slug: item.slug,
              title: item.title,
              overview: item.overview,
              application: item.application,
              location: item.location,
              image: item.images?.[0],
            }),
          ),
        );
      if (productsResult.success)
        setProducts(
          productsResult.data.map(
            (item: { slug: string; name: string; image?: string; price?: number }) => ({
              slug: item.slug,
              name: item.name,
              image: item.image,
              price: item.price,
            }),
          ),
        );
      if (servicesResult.success)
        setOtherServices(
          servicesResult.data.filter(
            (item: ServiceItem) => item.slug !== service.slug && item.status !== 'draft',
          ),
        );
    });
  }, [service.slug, service.sections]);
  if (!settings)
    return (
      <div className="flex justify-center p-8">
        <Loading sizeFactor={0.4} label="Loading preview content" />
      </div>
    );
  return (
    <ServiceSectionsPage
      service={service}
      settings={settings}
      projects={projects}
      products={products}
      otherServices={otherServices}
    />
  );
}
