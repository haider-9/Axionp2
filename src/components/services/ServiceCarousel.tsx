'use client';

import { Children, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ServiceCarousel({ id, label, className, children }: {
  id: string;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const count = Children.count(children);
  const [slide, setSlide] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  function moveTo(index: number) {
    const row = track.current;
    const card = row?.children[index] as HTMLElement | undefined;
    if (!row || !card) return;
    row.scrollTo({
      left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  return (
    <>
      <div
        id={id}
        role="region"
        aria-label={label}
        ref={track}
        onScroll={({ currentTarget }) => {
          const first = currentTarget.firstElementChild as HTMLElement | null;
          const second = first?.nextElementSibling as HTMLElement | null;
          if (!first || !second) return;
          const stride = second.offsetLeft - first.offsetLeft;
          if (stride > 0) {
            const nearest = Math.round(currentTarget.scrollLeft / stride);
            setSlide(Math.max(0, Math.min(count - 1, nearest)));
          }
        }}
        className={`relative flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:overflow-visible ${className}`}
      >
        {children}
      </div>
      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 md:hidden">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border disabled:opacity-40"
            disabled={slide <= 0}
            onClick={() => moveTo(slide - 1)}
            aria-controls={id}
            aria-label="Previous service"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm tabular-nums" aria-live="polite">
            {slide + 1} / {count}
          </span>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border disabled:opacity-40"
            disabled={slide >= count - 1}
            onClick={() => moveTo(slide + 1)}
            aria-controls={id}
            aria-label="Next service"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </>
  );
}
