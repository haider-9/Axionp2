'use client';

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
      showDropdownIcon={false}
      renderPreview={(_entry, open, close) => (
        <>
          <p className="mb-3 text-sm font-semibold text-slate-900">Featured projects</p>
          {open && <NavImageCards cards={featuredProjects.slice(0, 3)} onNavigate={close} />}
        </>
      )}
    />
  );
}
