'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface MenuEntry {
  name: string;
  href: string;
  hasPreview: boolean;
}

export default function CatalogNavMenu<T extends MenuEntry>({
  label, href, active, entries, renderPreview, showDropdownIcon = true,
}: {
  label: string;
  href: string;
  active: boolean;
  entries: T[];
  renderPreview: (entry: T | null, open: boolean, close: () => void) => ReactNode;
  showDropdownIcon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<T | null>(null);
  const panelId = useId();
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    setSelected(null);
    return () => clearTimeout(closeTimer.current);
  }, [pathname]);

  const close = () => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    setSelected(null);
  };

  return (
    <li
      data-catalog-nav-menu
      className="flex h-full items-center"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(closeTimer.current);
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return;
        if (event.relatedTarget instanceof Element && event.relatedTarget.closest('[data-catalog-nav-menu]')) {
          close();
          return;
        }
        if (details.current?.contains(document.activeElement)) return;
        closeTimer.current = setTimeout(close, 120);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.preventDefault();
        close();
        toggle.current?.focus();
      }}
    >
      <div
        className={cn('flex items-center', open || active ? 'font-semibold text-brand' : 'text-slate-700')}
        onPointerEnter={() => setSelected(null)}
      >
        <Link href={href} className="py-2 pl-1 hover:text-brand" onClick={close}>
          {label}
        </Link>
        <button
          ref={toggle}
          type="button"
          aria-label={`Browse ${label.toLowerCase()}`}
          aria-expanded={open}
          aria-controls={panelId}
          className={cn(
            'rounded p-1 hover:text-brand',
            !showDropdownIcon && 'sr-only focus:not-sr-only focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand',
          )}
          onClick={() => {
            clearTimeout(closeTimer.current);
            if (open) close();
            else setOpen(true);
          }}
        >
          {showDropdownIcon ? (
            <ChevronDown size={16} className={open ? 'rotate-180' : undefined} />
          ) : (
            `Open ${label.toLowerCase()} menu`
          )}
        </button>
      </div>
      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-50 border-y border-slate-200 bg-background shadow-lg"
      >
        <div className="mx-auto grid h-[min(26rem,70dvh)] max-w-[85rem] grid-cols-[minmax(11rem,1fr)_3fr] overflow-hidden px-6 py-6 lg:px-10">
          <ScrollArea
            data-lenis-prevent
            className="min-h-0 pr-5 [&_[data-slot=scroll-area-scrollbar]]:hidden [&_[data-slot=scroll-area-viewport]]:overscroll-contain"
          >
            <ul className="space-y-1">
            <li>
              <Link
                href={href}
                className="block rounded-md px-3 py-2 text-sm font-semibold hover:bg-brand-tint hover:text-brand-ink"
                onPointerEnter={() => setSelected(null)}
                onFocus={() => setSelected(null)}
                onClick={close}
              >
                All {label.toLowerCase()}
              </Link>
            </li>
            {entries.map((entry) => (
              <li key={entry.href}>
                <Link
                  href={entry.href}
                  className={cn(
                    'group flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-brand-tint hover:text-brand-ink',
                    entry.href === selected?.href && 'bg-brand-tint font-semibold text-brand-ink',
                  )}
                  onPointerEnter={() => setSelected(entry)}
                  onFocus={() => setSelected(entry)}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowRight') return;
                    event.preventDefault();
                    details.current?.querySelector<HTMLAnchorElement>('a')?.focus();
                  }}
                  onClick={close}
                >
                  {entry.name}
                  {entry.hasPreview && (
                    <ChevronRight
                      size={14}
                      className="shrink-0 opacity-0 motion-safe:-translate-x-1 motion-safe:transition-[opacity,transform] motion-safe:duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </li>
            ))}
            </ul>
          </ScrollArea>
          <div ref={details} className="min-h-0 min-w-0 pl-6 lg:pl-9">
            <ScrollArea
              data-lenis-prevent
              className="h-full [&_[data-slot=scroll-area-scrollbar]]:hidden [&_[data-slot=scroll-area-viewport]]:overscroll-contain"
            >
              {renderPreview(selected, open, close)}
            </ScrollArea>
          </div>
        </div>
      </div>
    </li>
  );
}
