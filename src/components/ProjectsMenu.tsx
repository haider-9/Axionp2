'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PROJECT_APPLICATIONS, projectApplicationPath, type ProjectApplication } from '@/lib/projectApplications';
import Loading from '@/loading';
import CatalogNavMenu from './CatalogNavMenu';
import NavImageCards from './NavImageCards';

type ProjectPreview = { name: string; href: string; image?: string; application?: ProjectApplication };

const entries = PROJECT_APPLICATIONS.map((application) => ({
  name: application,
  href: projectApplicationPath(application),
  hasPreview: true,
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

// One collective request for every projects dropdown preview.
let menuProjectsRequest: Promise<ProjectPreview[]> | null = null;

function getMenuProjects(): Promise<ProjectPreview[]> {
  if (!menuProjectsRequest) {
    menuProjectsRequest = fetch('/api/projects?view=menu')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error('Could not load project previews');
        }
        return result.data as ProjectPreview[];
      })
      .catch(() => {
        menuProjectsRequest = null;
        return [] as ProjectPreview[];
      });
  }
  return menuProjectsRequest;
}

export default function ProjectsMenu({ active }: { active: boolean }) {
  const [projects, setProjects] = useState<ProjectPreview[] | null>(null);

  useEffect(() => {
    if (!active || projects !== null) return;
    let cancelled = false;
    void getMenuProjects().then((data) => {
      if (!cancelled) setProjects(data);
    });
    return () => {
      cancelled = true;
    };
  }, [active, projects]);

  return (
    <CatalogNavMenu
      label="Projects"
      href="/projects"
      active={active}
      entries={entries}
      renderPreview={(entry, open, close) => (
        <ProjectsPreview
          application={entry?.name}
          projects={projects}
          loading={active && projects === null}
          open={open}
          close={close}
        />
      )}
    />
  );
}

function ProjectsPreview({ application, projects, loading, open, close }: {
  application?: ProjectApplication;
  projects: ProjectPreview[] | null;
  loading: boolean;
  open: boolean;
  close: () => void;
}) {
  if (!application) {
    return (
      <>
        <p className="mb-3 text-sm font-semibold text-slate-900">Featured projects</p>
        {open && <NavImageCards cards={featuredProjects} onNavigate={close} />}
        <Link
          href="/projects"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
          onClick={close}
        >
          View all projects
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </>
    );
  }

  const cards = projects?.filter((project) => project.application === application).slice(0, 3);
  return (
    <>
      <p className="mb-3 text-sm font-semibold text-slate-900">{application} projects</p>
      {loading ? (
        open && <Loading sizeFactor={0.35} label="Loading projects" />
      ) : cards?.length ? (
        <NavImageCards cards={cards} onNavigate={close} />
      ) : (
        <p className="text-sm text-slate-600">No project previews available.</p>
      )}
      <Link
        href={projectApplicationPath(application)}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
        onClick={close}
      >
        View all {application.toLowerCase()} projects
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </>
  );
}
