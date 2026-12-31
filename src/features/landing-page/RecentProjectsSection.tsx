import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProjectCard from '@/components/ProjectCard';
import { getProjectListing } from '@/lib/projectListing';
import type { ProjectPreview } from '@/lib/projectListing';

export default async function RecentProjectsSection() {
  let projects: ProjectPreview[];
  try {
    projects = (await getProjectListing()).slice(0, 3);
  } catch (error) {
    console.error('[RecentProjectsSection] Unable to load projects:', error);
    return null;
  }

  if (!projects.length) return null;

  return (
    <section aria-labelledby="recent-projects-heading" className="bg-[#f4f6fa] py-12 sm:py-16">
      <div className="mx-auto max-w-[85rem] px-5 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-500">Selected work</p>
            <h2 id="recent-projects-heading" className="text-2xl font-bold tracking-tight text-[#102642] sm:text-3xl">
              Recent lighting projects
            </h2>
          </div>
          <Link href="/projects" className="mb-1 inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#102642] hover:underline">
            View all projects <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project._id}
              href={`/projects/${encodeURIComponent(project.slug)}`}
              image={project.images?.[0] || '/404-error-page.jpg'}
              title={project.title}
              application={project.application}
              type={project.technicalSpecs?.projectType}
              style={project.style}
              location={project.location}
              date={project.date}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
