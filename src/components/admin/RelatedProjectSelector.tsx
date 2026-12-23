'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, CheckCircle2, ChevronDown } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';

export interface ProjectOption {
  slug: string;
  title: string;
  images?: string[];
  overview?: string;
  application?: string;
}

interface RelatedProjectSelectorProps {
  /** All available projects to pick from (already loaded by the parent page) */
  allProjects: ProjectOption[];
  /** The slug of the project being edited — excluded from options */
  currentSlug?: string;
  /** Currently selected slugs (max 3) */
  selected: string[];
  onChange: (slugs: string[]) => void;
}

const PAGE_SIZE = 9;

export default function RelatedProjectSelector({
  allProjects,
  currentSlug,
  selected,
  onChange,
}: RelatedProjectSelectorProps) {
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const options = useMemo(
    () => allProjects.filter((p) => p.slug !== currentSlug),
    [allProjects, currentSlug]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return options;
    return options.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.application?.toLowerCase().includes(q)
    );
  }, [options, search]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const toggle = (slug: string) => {
    if (selected.includes(slug)) {
      onChange(selected.filter((s) => s !== slug));
    } else {
      if (selected.length >= 3) return;
      onChange([...selected, slug]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Selected badges */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((slug) => {
            const project = options.find((p) => p.slug === slug);
            return (
              <span
                key={slug}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-tint border border-brand-border text-brand-strong rounded-full text-sm"
              >
                {project?.title ?? slug}
                <button
                  type="button"
                  onClick={() => toggle(slug)}
                  className="hover:text-brand-ink"
                  aria-label={`Remove ${project?.title ?? slug}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Counter */}
      <p className="text-xs text-gray-500">
        {selected.length}/3 selected — click a card to select or deselect
      </p>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search projects by title or application..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          className="pl-9"
        />
      </div>

      {/* Card grid */}
      {filtered.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-6">No projects found.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visible.map((project) => {
              const isSelected = selected.includes(project.slug);
              const isDisabled = !isSelected && selected.length >= 3;
              const thumb = project.images?.[0];

              return (
                <button
                  key={project.slug}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => toggle(project.slug)}
                  className={[
                    'relative text-left rounded-xl border-2 overflow-hidden transition-all',
                    isSelected
                      ? 'border-brand ring-2 ring-brand-border'
                      : isDisabled
                      ? 'border-gray-200 opacity-40 cursor-not-allowed'
                      : 'border-gray-200 hover:border-brand-border cursor-pointer',
                  ].join(' ')}
                >
                  {/* Thumbnail */}
                  <div className="relative h-28 bg-gray-100">
                    {thumb ? (
                      <Image
                        src={getImageUrl(thumb)}
                        alt={project.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200" />
                    )}
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-brand rounded-full p-0.5">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}
                    {project.application && (
                      <span className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                        {project.application}
                      </span>
                    )}
                  </div>
                  {/* Title */}
                  <div className="p-2">
                    <p className="text-xs font-medium text-gray-800 line-clamp-2 leading-snug">
                      {project.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Show more */}
          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                className="gap-1.5"
              >
                <ChevronDown className="w-4 h-4" />
                Show more ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
