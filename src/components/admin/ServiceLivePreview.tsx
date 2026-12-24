'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Monitor, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ServiceSectionsPage from '@/components/services/ServiceSectionsPage';
import type { ServiceItem } from '@/lib/services';
import type { RelatedServiceProduct, RelatedServiceProject } from '@/lib/servicesServer';
import type { getServiceSettings } from '@/lib/serviceSettings';

type SharedSettings = Awaited<ReturnType<typeof getServiceSettings>>;

const previewDocument = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><div id="preview-root"></div></body></html>';

export default function ServiceLivePreview({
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
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [frameRoot, setFrameRoot] = useState<HTMLElement | null>(null);

  const initializeFrame = (frame: HTMLIFrameElement) => {
    const frameDocument = frame.contentDocument;
    const root = frameDocument?.getElementById('preview-root');
    if (!frameDocument || !root) return;

    frameDocument.body.className = document.body.className;
    for (const stylesheet of document.head.querySelectorAll('link[rel="stylesheet"], style')) {
      frameDocument.head.appendChild(stylesheet.cloneNode(true));
    }
    setFrameRoot(root);
  };

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Live preview</h3>
          <p className="text-xs text-muted-foreground">Preview updates as you edit the page.</p>
        </div>
        <div className="inline-flex rounded-md border p-1" role="group" aria-label="Preview device">
          <Button type="button" size="sm" variant={device === 'desktop' ? 'secondary' : 'ghost'} aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Monitor className="mr-2 size-4" />Desktop</Button>
          <Button type="button" size="sm" variant={device === 'phone' ? 'secondary' : 'ghost'} aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}><Smartphone className="mr-2 size-4" />Phone</Button>
        </div>
      </div>
      <div className="relative left-1/2 w-screen -translate-x-1/2 overflow-auto rounded-md bg-muted p-4">
        <div className={`mx-auto w-fit max-w-full overflow-hidden border bg-white shadow-sm ${device === 'phone' ? 'rounded-[2rem]' : 'rounded-md'}`}>
          <iframe
            key={device}
            title={`${service.name} ${device} preview`}
            srcDoc={previewDocument}
            onLoad={(event) => initializeFrame(event.currentTarget)}
            className={`block h-[75vh] min-h-[36rem] border-0 bg-white ${device === 'phone' ? 'w-[min(100%,390px)]' : 'w-[min(1600px,calc(100vw-2rem))]'}`}
          />
        </div>
      </div>
      {frameRoot && createPortal(
        <ServiceSectionsPage
          service={service}
          settings={settings}
          projects={projects}
          products={products}
          otherServices={otherServices}
        />,
        frameRoot,
      )}
    </section>
  );
}
