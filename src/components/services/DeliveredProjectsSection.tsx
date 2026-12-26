'use client';

import { useEffect, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';
import type { Project } from '@/types/project';

const sectors = ['Commercial', 'Hospitality', 'Government', 'Facades', 'Residential'] as const;
type Sector = (typeof sectors)[number];
type ProjectPreview = Pick<
  Project,
  'slug' | 'title' | 'application' | 'style' | 'overview' | 'location' | 'images'
>;

function matchesSector(project: ProjectPreview, sector: Sector) {
  const description = [project.application, project.style, project.title].join(' ');
  if (sector === 'Facades') return /\bfa[cç]ades?\b/i.test(description);
  if (sector === 'Government')
    return /\b(government|municipal|parliament|president house|NAB academy)\b/i.test(description);
  return project.application === sector;
}

export default function DeliveredProjectsSection() {
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [projects, setProjects] = useState<ProjectPreview[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<Sector>('Commercial');
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadProjects() {
      try {
        const response = await fetch('/api/projects?view=list', { signal: controller.signal });
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!Array.isArray(result.data)) throw new Error();
        setProjects(result.data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void loadProjects();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!visible || hovered || focused || !projects?.length) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (motion.matches || document.hidden) return;
      setActive((current) => sectors[(sectors.indexOf(current) + 1) % sectors.length]);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [visible, hovered, focused, projects]);

  return (
    <section
      ref={section}
      aria-labelledby="delivered-heading"
      className="catalog-container py-16 sm:py-20"
    >
      <h2
        id="delivered-heading"
        className="text-center text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl"
      >
        Projects we’ve delivered
      </h2>
      <p className="mt-2 text-center text-neutral-600">Pick a sector to see our work.</p>
      <Tabs.Root
        value={active}
        onValueChange={(value) => setActive(value as Sector)}
        onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => setFocused(event.currentTarget.contains(event.relatedTarget))}
        className="mt-6"
      >
        <Tabs.List aria-label="Project sectors" className="flex flex-wrap justify-center gap-y-1">
          {sectors.map((sector) => (
            <Tabs.Trigger
              key={sector}
              value={sector}
              className="group border-slate-100 px-3 text-sm font-semibold text-slate-500 first:border-l-0 focus-visible:outline-brand data-[state=active]:text-slate-950 sm:border-l sm:px-5 sm:text-base"
            >
              <span className="flex min-h-11 items-center border-b-2 border-transparent group-data-[state=active]:border-brand">
                {sector}
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {sectors.map((sector) => {
          const sectorProjects = projects?.filter((item) => matchesSector(item, sector));
          return (
            <Tabs.Content key={sector} value={sector} className="mt-6">
              {sectorProjects?.length ? (
                <div className="mx-auto grid max-w-[360px] grid-cols-1 gap-4 sm:max-w-[736px] sm:grid-cols-2 lg:max-w-[1112px] lg:grid-cols-3">
                  {sectorProjects.map((project) => (
                    <Link
                      key={project.slug}
                      href={`/projects/${encodeURIComponent(project.slug)}`}
                      className="relative isolate flex aspect-[18/25] min-w-0 flex-col justify-end overflow-hidden rounded-[1.25rem] bg-brand-ink text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                    >
                      {project.images?.[0] && (
                        <Image
                          src={getImageUrl(project.images[0])}
                          alt=""
                          fill
                          sizes="(max-width: 392px) calc(100vw - 2rem), 360px"
                          className="object-cover"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_35%,rgba(5,12,24,0.15)_48%,rgba(5,12,24,0.90)_70%,#050c18_100%)]"
                      />
                      <div className="relative p-4 [overflow-wrap:anywhere]">
                        <h3 className="line-clamp-2 text-lg font-bold leading-tight tracking-tight">
                          {project.title}
                        </h3>
                        {(project.overview || project.style) && (
                          <p className="mt-2 line-clamp-2 text-sm leading-snug text-white/90">
                            {project.overview || project.style}
                          </p>
                        )}
                        {project.location && (
                          <p className="mt-4 border-t border-white/35 pt-2 text-sm font-semibold leading-tight">
                            {project.location}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="grid aspect-[16/9] place-content-center rounded-lg bg-slate-50 px-4 text-center text-sm text-slate-600 sm:aspect-[5/2]">
                  <p>
                    {failed
                      ? 'Projects are currently unavailable.'
                      : projects
                        ? 'No published projects in this sector yet.'
                        : 'Loading projects…'}
                  </p>
                  {(failed || projects) && (
                    <Link
                      href="/projects"
                      className="mt-2 font-semibold text-brand hover:underline"
                    >
                      View all projects
                    </Link>
                  )}
                </div>
              )}
            </Tabs.Content>
          );
        })}
      </Tabs.Root>
    </section>
  );
}
