'use client';

import Link from 'next/link';
import { PROJECT_APPLICATIONS, projectApplicationPath, type ProjectApplication } from '@/lib/projectApplications';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProjectCard from '@/components/ProjectCard';
import Pagination from '@/components/Pagination';
import type { ProjectPreview } from '@/lib/projectListing';

interface ProjectsClientProps {
  projects: ProjectPreview[];
  activeApplication?: ProjectApplication;
  subtitle?: string;
  currentPage: number;
  totalPages: number;
  basePath: string;
}

export default function ProjectsClient({
  projects, activeApplication, subtitle, currentPage, totalPages, basePath,
}: ProjectsClientProps) {
  const router = useRouter();
  const { user } = useAuth();

  const filters = [
    { name: 'All', application: undefined, href: '/projects' },
    ...PROJECT_APPLICATIONS.map((application) => ({
      name: application, application, href: projectApplicationPath(application),
    })),
  ];

  const pageHref = (page: number) => page === 1 ? basePath : `${basePath}?page=${page}`;

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title={activeApplication ? `${activeApplication} Lighting Projects` : 'Our'}
        titleHighlight={activeApplication ? undefined : 'Projects'}
        subtitle={subtitle ?? 'Showcasing our finest lighting installations and creative solutions.'}
        breadcrumbs={activeApplication ? [
          { name: 'Home', href: '/' },
          { name: 'Projects', href: '/projects' },
          { name: activeApplication },
        ] : undefined}
      />

      <div className="max-w-[85rem] mx-auto px-8 sm:px-6 py-8">
        {/* Filters and Add Button */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div className="flex flex-wrap gap-3">
            {filters.map((filter) => (
              <Button
                key={filter.href}
                asChild
                variant={activeApplication === filter.application ? 'brand' : 'outline'}
                className={cn(
                  'rounded-lg text-sm shadow-sm',
                  activeApplication !== filter.application && 'text-black hover:bg-brand-tint hover:text-brand-ink',
                )}
              >
                <Link href={filter.href} aria-current={activeApplication === filter.application ? 'page' : undefined}>
                  {filter.name}
                </Link>
              </Button>
            ))}
          </div>
          {user?.role === 'admin' && (
            <Button
              onClick={() => router.push('/projects/new')}
              className="bg-(--color-logo) hover:bg-(--color-logo)/90 text-white"
            >
              Add Project
            </Button>
          )}
        </div>

        {/* Projects Grid */}
        {projects.length > 0 ? (
          <section aria-labelledby="project-results-heading" className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <h2 id="project-results-heading" className="sr-only">Project results</h2>
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                href={`/projects/${encodeURIComponent(project.slug)}`}
                type={project.technicalSpecs?.projectType}
                image={project.images?.[0] || '/404-error-page.jpg'}
                title={project.title}
                application={project.application}
                style={project.style}
                location={project.location}
                date={project.date}
              />
            ))}
          </section>
        ) : (
          <div className="text-center py-12">
            <div className="w-12 h-12 mx-auto text-gray-300 mb-4">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h2 className="text-gray-500">No projects found</h2>
            <p className="text-sm text-gray-400 mt-1">
              Try adjusting your filters or add some projects
            </p>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-10">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            getPageHref={pageHref}
            onPageChange={(page) => router.push(pageHref(page))}
          />
        </div>
      </div>
    </div>
  );
}
