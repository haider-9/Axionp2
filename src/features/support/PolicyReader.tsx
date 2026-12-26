'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { ScrollArea } from '@/components/ui/scroll-area';

type SectionLink = { id: string; title: string };

export default function PolicyReader({ title, sections, children }: {
  title: string;
  sections: SectionLink[];
  children: ReactNode;
}) {
  const reader = useRef<HTMLDivElement>(null);
  const destination = useRef<string | null>(null);
  const [active, setActive] = useState(sections[0]?.id);

  const list = useRef<HTMLUListElement>(null);
  const [markerY, setMarkerY] = useState<number | null>(null);

  useLayoutEffect(() => {
    const links = list.current;
    const selected = links?.querySelector<HTMLElement>('a[aria-current="location"]');
    if (!links || !selected) return;
    function align() {
      if (selected) setMarkerY(selected.offsetTop + (selected.offsetHeight - 24) / 2);
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(links);
    return () => observer.disconnect();
  }, [active]);

  function scrollToSection(id: string, smooth: boolean) {
    const panel = reader.current;
    const target = document.getElementById(id);
    if (!panel || !target || !panel.contains(target)) return;
    destination.current = id;
    setActive(id);
    panel.scrollTo({
      top: target.offsetTop,
      behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
    });
  }

  useEffect(() => {
    function restoreSection() {
      scrollToSection(window.location.hash.slice(1) || sections[0]?.id, false);
    }
    restoreSection();
    window.addEventListener('hashchange', restoreSection);
    return () => window.removeEventListener('hashchange', restoreSection);
  }, [sections]);

  function selectSection(id: string, smooth: boolean) {
    if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
    scrollToSection(id, smooth);
  }

  function trackSection() {
    const panel = reader.current;
    if (!panel || destination.current) return;
    const visible = Array.from(panel.querySelectorAll<HTMLElement>('article > section[id]'))
      .filter(section => section.offsetTop <= panel.scrollTop + 2).at(-1);
    const atEnd = panel.scrollTop > 0 && panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;
    const currentId = atEnd ? sections.at(-1)?.id : visible?.id;
    if (currentId) setActive(currentId);
  }

  return (
    <div className="catalog-container grid h-dvh grid-rows-[auto_minmax(0,1fr)] gap-4 py-4 sm:py-6 lg:grid-cols-[minmax(0,14rem)_minmax(0,48rem)] lg:grid-rows-[minmax(0,1fr)] lg:gap-16 lg:py-10">
      <nav aria-label="On this page" className="flex min-h-0 flex-col border-b pb-3 lg:border-b-0 lg:border-r lg:pr-6">
        <label htmlFor="policy-section" className="mb-2 block text-sm font-semibold">On this page</label>
        <select id="policy-section" value={active} onChange={event => selectSection(event.target.value, true)}
          className="w-full rounded-md border bg-background px-3 py-2 text-base lg:hidden">
          {sections.map(section => <option key={section.id} value={section.id}>{section.title}</option>)}
        </select>
        <ScrollArea hideScrollbar className="hidden min-h-0 lg:block" data-lenis-prevent>
          <div className="relative">
            <span aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 h-6 w-0.5 rounded-full bg-brand motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{ visibility: markerY === null ? 'hidden' : 'visible', transform: `translateY(${markerY ?? 0}px)` }}
            />
            <ul ref={list} className="space-y-1">
              {sections.map(section => (
                <li key={section.id}>
                  <a href={'#' + section.id} aria-current={active === section.id ? 'location' : undefined}
                    onClick={event => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      event.stopPropagation();
                      selectSection(section.id, event.detail > 0);
                    }}
                    className="flex min-h-9 items-center rounded-sm px-3 py-1 text-sm leading-snug text-slate-600 hover:bg-brand-tint focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand aria-[current=location]:bg-brand-tint aria-[current=location]:text-brand-strong">
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </ScrollArea>
      </nav>
      <ScrollArea hideScrollbar className="min-h-0 min-w-0" data-lenis-prevent
        viewportProps={{
          ref: reader, tabIndex: 0, role: 'region', 'aria-label': title, onScroll: trackSection,
          onWheel: () => { destination.current = null; },
          onPointerDown: () => { destination.current = null; },
          onKeyDown: () => { destination.current = null; },
        }}>
        <article className="relative min-w-0 divide-y divide-border pr-3 lg:pr-6">{children}</article>
      </ScrollArea>
    </div>
  );
}
