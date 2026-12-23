'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PROJECT_APPLICATIONS, projectApplicationPath } from '@/lib/projectApplications';
import CatalogNavMenu from './CatalogNavMenu';
import NavImageCards from './NavImageCards';

const entries = PROJECT_APPLICATIONS.map((application) => ({
  name: application,
  href: projectApplicationPath(application),
  hasPreview: false,
}));

const featuredProjects = [
  {
    name: 'Gallery Lighting',
    href: '/projects/application/commercial',
    image: '/pics/gallery_project.webp',
  },
  {
    name: 'Hospitality Lighting',
    href: '/projects/application/hospitality',
    image: '/pics/hospitality_project.webp',
  },
  {
    name: 'Retail Lighting',
    href: '/projects/application/retail',
    image: '/pics/retail_project.webp',
  },
];

export default function ProjectsMenu({ active }: { active: boolean }) {
  return (
    <CatalogNavMenu
      label="Projects"
      href="/projects"
      active={active}
      entries={entries}
      renderPreview={(_entry, open, close) => (
        <>
          <p className="mb-3 text-sm font-semibold text-slate-900">Featured projects</p>
          {open && <NavImageCards cards={featuredProjects.slice(0, 3)} onNavigate={close} />}
          <Link
            href="/projects"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            onClick={close}
          >
            View all projects
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </>
      )}
    />
  );
}
