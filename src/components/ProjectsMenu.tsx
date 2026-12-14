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

export default function ProjectsMenu({ active }: { active: boolean }) {
  return (
    <CatalogNavMenu
      label="Projects"
      href="/projects"
      active={active}
      entries={entries}
      renderPreview={(entry, open, close) => <ProjectsPreview application={entry?.name} open={open} close={close} />}
    />
  );
}

function ProjectsPreview({ application, open, close }: {
  application?: ProjectApplication;
  open: boolean;
  close: () => void;
}) {
  const [projects, setProjects] = useState<ProjectPreview[] | null>(null);

  useEffect(() => {
    if (!open || projects !== null) return;

    const request = new AbortController();
    fetch('/api/projects?view=menu', { signal: request.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error('Could not load project previews');
        }
        if (!request.signal.aborted) setProjects(result.data);
      })
      .catch(() => {
        if (!request.signal.aborted) setProjects([]);
      });
    return () => request.abort();
  }, [open, projects]);

  const cards = projects?.filter((project) => !application || project.application === application).slice(0, 3);
  return (
    <>
      <h2 className="mb-3 text-sm font-semibold text-slate-900">
        {application ? `${application} projects` : 'Latest projects'}
      </h2>
      {projects === null ? (
        open && <Loading sizeFactor={0.35} label="Loading projects" />
      ) : cards?.length ? (
        <NavImageCards cards={cards} onNavigate={close} />
      ) : (
        <p className="text-sm text-slate-600">No project previews available.</p>
      )}
      <Link
        href={application ? projectApplicationPath(application) : '/projects'}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
        onClick={close}
      >
        {application ? `View all ${application.toLowerCase()} projects` : 'View all projects'}
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </>
  );
}
