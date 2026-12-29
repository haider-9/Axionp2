'use client';

import { useEffect, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';
import type { ProjectPreview } from '@/lib/projectListing';
import styles from '@/app/services/Services.module.css';

const sectors = ['Commercial', 'Hospitality', 'Government', 'Facades', 'Residential'] as const;
type Sector = (typeof sectors)[number];
function matchesSector(project: ProjectPreview, sector: Sector) {
  const description = [project.application, project.style, project.title].join(' ');
  if (sector === 'Facades') return /\bfa[cç]ades?\b/i.test(description);
  if (sector === 'Government')
    return /\b(government|municipal|parliament|president house|NAB academy)\b/i.test(description);
  return project.application === sector;
}

export default function DeliveredProjectsSection({
  projects,
}: {
  projects: ProjectPreview[] | null;
}) {
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<Sector>(
    () =>
      sectors.find((sector) => projects?.some((project) => matchesSector(project, sector))) ??
      'Commercial',
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || hovered || focused || expanded || !projects?.length) return;
    const available = sectors.filter((sector) =>
      projects.some((project) => matchesSector(project, sector)),
    );
    if (available.length < 2) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (motion.matches || document.hidden) return;
      setActive((current) => available[(available.indexOf(current) + 1) % available.length]);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [visible, hovered, focused, expanded, projects]);

  return (
    <section
      ref={section}
      aria-labelledby="delivered-heading"
      className={`${styles.section} bg-[var(--services-surface)]`}
    >
      <div className={styles.wrap}>
        <h2 id="delivered-heading" className={styles.heading}>
          Projects we’ve delivered
        </h2>
        <p className={styles.lead}>Pick a sector to see our work.</p>
        <Tabs.Root
          value={active}
          onValueChange={(value) => {
            setExpanded(false);
            setActive(value as Sector);
          }}
          onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
          onPointerLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => setFocused(event.currentTarget.contains(event.relatedTarget))}
          className="mt-6 sm:mt-9"
        >
          <Tabs.List
            aria-label="Project sectors"
            className="flex overflow-x-auto [scrollbar-width:none]"
          >
            {sectors.map((sector) => (
              <Tabs.Trigger
                key={sector}
                value={sector}
                className="group shrink-0 border-l border-[var(--services-line)] px-1.5 text-sm font-semibold text-[var(--services-muted)] focus-visible:-outline-offset-2 focus-visible:outline-brand data-[state=active]:text-brand sm:text-base"
              >
                <span className="flex min-h-12 items-center border-b-2 border-transparent px-3.5 group-data-[state=active]:border-brand">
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
                  <>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {(expanded ? sectorProjects : sectorProjects.slice(0, 3)).map((project) => (
                        <Link
                          key={project.slug}
                          href={`/projects/${encodeURIComponent(project.slug)}`}
                          className="group relative isolate flex aspect-[3/4] min-w-0 flex-col justify-end overflow-hidden rounded-md bg-brand text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                        >
                          {project.images?.[0] && (
                            <Image
                              src={getImageUrl(project.images[0])}
                              alt=""
                              fill
                              sizes="(min-width: 1366px) 414px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 94vw"
                              className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.025]"
                            />
                          )}
                          <div className="relative bg-gradient-to-t from-gray-950/95 via-gray-950/85 to-transparent px-4 pt-16 pb-4 [overflow-wrap:anywhere]">
                            <h3 className="line-clamp-2 text-lg font-semibold leading-tight tracking-tight">
                              {project.title}
                            </h3>
                            {(project.overview || project.style) && (
                              <p className="mt-2 line-clamp-2 text-sm leading-snug text-white/90">
                                {project.overview || project.style}
                              </p>
                            )}
                            {project.location && (
                              <p className="mt-3 border-t border-white/20 pt-3 text-sm font-semibold leading-tight">
                                {project.location}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                    {sectorProjects.length > 3 && (
                      <div className="mt-6 text-center">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setExpanded(!expanded)}
                          className="min-h-11 font-semibold text-brand hover:underline"
                        >
                          {expanded ? 'Show fewer projects' : 'View all projects in this sector'}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid aspect-[16/9] place-content-center rounded-lg bg-slate-50 px-4 text-center text-sm text-slate-600 sm:aspect-[5/2]">
                    <p>
                      {projects
                        ? 'No published projects in this sector yet.'
                        : 'Projects are currently unavailable.'}
                    </p>
                    <Link
                      href="/projects"
                      className="mt-2 font-semibold text-brand hover:underline"
                    >
                      View all projects
                    </Link>
                  </div>
                )}
              </Tabs.Content>
            );
          })}
        </Tabs.Root>
      </div>
    </section>
  );
}
