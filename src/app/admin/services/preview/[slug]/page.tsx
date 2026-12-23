'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import Loading from '@/loading';
import ServiceSectionsRenderer from '@/components/services/ServiceSectionsRenderer';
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
        if (!response.ok || !result.success) throw new Error(result.error || 'Could not load preview');
        setService(result.data);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : 'Could not load preview'));
  }, [slug]);

  if (!service) return <div className="flex justify-center p-8"><Loading sizeFactor={0.4} label="Loading preview" /></div>;

  return (
    <main>
      <div className="sticky top-0 z-50 border-b bg-white px-4 py-2 text-center text-xs font-medium text-slate-600">Unpublished preview · {service.status}</div>
      <PreviewContent service={service} />
    </main>
  );
}

function PreviewContent({ service }: { service: ServiceItem }) {
  const [settings, setSettings] = useState<PreviewSettings | null>(null);
  const [projects, setProjects] = useState<{ slug: string; title: string; application?: string; location?: string; image?: string }[]>([]);
  const [products, setProducts] = useState<{ slug: string; name: string; image?: string; price?: number }[]>([]);
  useEffect(() => {
    Promise.all([
      fetch('/api/services/settings').then((response) => response.json()),
      fetch('/api/projects').then((response) => response.json()),
      fetch('/api/products?view=card&limit=48').then((response) => response.json()),
    ]).then(([settingsResult, projectsResult, productsResult]) => {
      if (settingsResult.success) setSettings(settingsResult.data);
      if (projectsResult.success) setProjects(projectsResult.data);
      if (productsResult.success) setProducts(productsResult.data.map((item: { slug: string; name: string; images?: string[]; price?: number }) => ({
        slug: item.slug,
        name: item.name,
        image: item.images?.[0],
        price: item.price,
      })));
    });
  }, []);
  if (!settings) return <div className="flex justify-center p-8"><Loading sizeFactor={0.4} label="Loading preview content" /></div>;
  return <ServiceSectionsRenderer service={service} settings={settings} projects={projects} products={products} />;
}
