'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Monitor, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ServiceSection } from '@/lib/services';

export default function ServiceLivePreview({
  name,
  heading,
  shortDescription,
  image,
  mobileImage,
  imageAlt,
  sections,
}: {
  name: string;
  heading: string;
  shortDescription: string;
  image: string;
  mobileImage: string;
  imageAlt: string;
  sections: ServiceSection[];
}) {
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const visibleSections = sections.filter((section) => section.visible && section.type !== 'hero');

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
      <div className="overflow-x-auto rounded-md bg-muted p-4">
        <div className={`mx-auto overflow-hidden border bg-white shadow-sm transition-[width] ${device === 'phone' ? 'w-[min(100%,390px)] rounded-[2rem]' : 'w-full rounded-md'}`}>
          <div className="border-b bg-brand-tint/50 p-5 sm:p-8">
            <div className={`grid items-center gap-5 ${device === 'desktop' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500">Home / Services / {name || 'Service'}</p>
                <h1 className="text-2xl font-semibold leading-tight text-brand-ink">{heading || name || 'Service heading'}</h1>
                <p className="text-sm leading-relaxed text-slate-600">{shortDescription || 'Short service description appears here.'}</p>
                <span className="inline-flex h-9 items-center rounded-md bg-brand px-4 text-sm font-medium text-white">Request a quote</span>
              </div>
              <div className={`relative ${device === 'phone' ? 'aspect-[3/4]' : 'aspect-[16/7]'} overflow-hidden rounded-md bg-slate-100`}>
                {(device === 'phone' ? mobileImage || image : image) && (
                  <Image
                    src={device === 'phone' ? mobileImage || image : image}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 640px) 90vw, 600px"
                    className="object-cover"
                    unoptimized
                  />
                )}
              </div>
            </div>
          </div>
          {visibleSections.map((section) => (
            <section key={section.id} className="border-b px-5 py-5 sm:px-8">
              <h2 className="text-lg font-semibold text-brand-ink">{section.heading || name || section.type}</h2>
              {section.data.intro && <p className="mt-2 text-sm text-slate-600">{section.data.intro}</p>}
              {section.data.text && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{section.data.text}</p>}
              {section.data.points?.length ? <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">{section.data.points.filter(Boolean).slice(0, 5).map((point, index) => <li key={`${section.id}-${index}`}>{point}</li>)}</ul> : null}
              {section.data.items?.length ? <div className={`mt-3 grid gap-2 ${device === 'desktop' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>{section.data.items.slice(0, 4).map((item, index) => <div key={`${section.id}-${index}`} className="rounded border p-3"><p className="text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-slate-600">{item.text}</p></div>)}</div> : null}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
