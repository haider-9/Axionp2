'use client';

import { useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { RelatedServiceProject } from '@/lib/servicesServer';
import styles from './RelatedProjectsGallery.module.css';

type RelatedProjectsGalleryProps = {
  projects: RelatedServiceProject[];
};

export default function RelatedProjectsGallery({ projects }: RelatedProjectsGalleryProps) {
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const desktopColumns = projects
    .map((_, index) => `${index === activeProjectIndex ? 2.45 : 1}fr`)
    .join(' ');
  const desktopMinWidth = `${(projects.length + 1.45) * 150 + Math.max(projects.length - 1, 0) * 8}px`;

  const updateActiveProject = () => {
    const carousel = carouselRef.current;
    const cards = carousel?.querySelectorAll<HTMLElement>('[data-project-card]');
    if (!carousel || !cards?.length) return;

    const carouselCenter = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const cardCenter = card.getBoundingClientRect().left + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - carouselCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActiveProjectIndex(nearestIndex);
  };

  const scrollToProject = (index: number) => {
    const carousel = carouselRef.current;
    const card = carousel?.querySelectorAll<HTMLElement>('[data-project-card]')[index];
    if (!carousel || !card) return;
    carousel.scrollTo({ left: card.offsetLeft - carousel.offsetLeft, behavior: 'smooth' });
    setActiveProjectIndex(index);
  };

  return (
    <section
      aria-labelledby="related-projects-heading"
    >
      <div className="catalog-container py-12 sm:py-14 lg:py-16">
        <div>
          <h2
            id="related-projects-heading"
            className="text-[1.625rem] font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl"
          >
            <span className="sm:hidden">Lighting Projects That Inspire</span>
            <span className="hidden sm:inline">Projects that shape the experience</span>
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
            <span className="sm:hidden">Explore some of our architectural lighting installations.</span>
            <span className="hidden sm:inline">A selection of architectural lighting projects.</span>
          </p>
        </div>

        <div
          ref={carouselRef}
          onScroll={updateActiveProject}
          className={`${styles.carouselViewport} mt-5 pb-2 sm:mt-7`}
          aria-label="Featured lighting projects"
        >
          <div
            className={`${styles.track} ${styles.desktopTrack} h-[270px] gap-3 transition-[grid-template-columns] duration-500 ease-in-out sm:h-[min(380px,58vh)] sm:min-h-[320px] sm:gap-2`}
            style={{
              '--desktop-columns': desktopColumns,
              '--desktop-min-width': desktopMinWidth,
            } as CSSProperties}
          >
            {projects.map((project, index) => {
              const isActive = index === activeProjectIndex;

              return (
                <Link
                  key={project.slug}
                  href={project.href || `/projects/${encodeURIComponent(project.slug)}`}
                  data-project-card
                  data-expanded={isActive}
                  onMouseEnter={() => setActiveProjectIndex(index)}
                  onFocus={() => setActiveProjectIndex(index)}
                  aria-label={`${project.title}${isActive ? ', expanded' : ''}`}
                  className={`${styles.card} ${styles.desktopCard} group relative isolate flex min-w-0 overflow-hidden rounded-lg bg-brand text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2`}
                >
                  {project.image && (
                    <Image
                      src={project.image}
                      alt={project.imageAlt || ''}
                      fill
                      sizes={isActive ? '33vw' : '14vw'}
                      className="-z-20 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className={styles.detailsShade} aria-hidden="true" />
                  <div className="mt-auto w-full p-3 pr-12 sm:p-4 sm:pr-4">
                    <h3 className={`${styles.projectTitle} line-clamp-2 font-semibold leading-snug ${isActive ? 'text-sm sm:text-lg' : 'text-xs sm:text-sm'}`}>
                      {project.title}
                    </h3>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                      aria-hidden={!isActive}
                    >
                      <div className="overflow-hidden">
                        {(project.application || project.location) && (
                          <p className="mt-2 hidden border-l-2 border-brand-border pl-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-soft sm:block sm:text-xs">
                            {project.application || project.location}
                          </p>
                        )}
                        {project.overview && (
                          <p className="mt-1 line-clamp-1 text-[11px] leading-snug text-white/85 sm:line-clamp-2 sm:text-sm sm:leading-relaxed">
                            {project.overview}
                          </p>
                        )}
                        <span className="mt-2 hidden items-center gap-1 text-xs font-semibold text-brand-soft sm:inline-flex sm:text-sm">
                          View project
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5" aria-hidden />
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 flex size-7 items-center justify-center rounded-full border border-white/80 bg-black/25 text-white sm:hidden">
                    <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5" aria-hidden />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {projects.length > 1 && (
          <div className={`${styles.mobilePagination} mt-3 flex items-center justify-center gap-2`} aria-label="Choose a project">
            {projects.map((project, index) => (
              <button
                key={project.slug}
                type="button"
                onClick={() => scrollToProject(index)}
                aria-label={`Show project ${index + 1}: ${project.title}`}
                aria-current={activeProjectIndex === index ? 'true' : undefined}
                className={`size-2 rounded-full transition-colors ${activeProjectIndex === index ? 'bg-brand' : 'bg-slate-300'}`}
              />
            ))}
          </div>
        )}

        <div className="mt-6 flex justify-center sm:mt-7">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 border-b border-brand pb-1 text-sm font-semibold text-brand transition-colors hover:border-brand-strong hover:text-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Explore All Projects
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
