import type { MetadataRoute } from 'next';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { makeUrl, toSitemapDate } from '@/lib/sitemap';
import { projectApplicationPath, withProjectApplication } from '@/lib/projectApplications';

type ProjectSitemapDoc = {
  slug: string;
  category?: string;
  application?: string;
  updatedAt?: Date;
  createdAt?: Date;
};

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await dbConnect();

  const projects = await Project.find(
    {},
    { slug: 1, application: 1, category: 1, updatedAt: 1, createdAt: 1, _id: 0 },
  )
    .sort({ createdAt: -1 })
    .lean<ProjectSitemapDoc[]>();

  const published = projects.filter(project => project.slug);
  const projectEntries: MetadataRoute.Sitemap = published
    .map((project) => ({
      url: makeUrl(`/projects/${encodeURIComponent(project.slug)}`),
      lastModified: toSitemapDate(project.updatedAt || project.createdAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  const applicationPaths = new Set(published.flatMap((project) => {
    const { application } = withProjectApplication(project);
    return application ? [projectApplicationPath(application)] : [];
  }));
  const applicationEntries = [...applicationPaths].map((path) => ({ url: makeUrl(path) }));

  return [...projectEntries, ...applicationEntries];
}
