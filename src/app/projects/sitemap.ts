import type { MetadataRoute } from 'next';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { makeUrl, toSitemapDate } from '@/lib/sitemap';

type ProjectSitemapDoc = {
  slug: string;
  updatedAt?: Date;
  createdAt?: Date;
};

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await dbConnect();

  const projects = await Project.find(
    {},
    { slug: 1, updatedAt: 1, createdAt: 1, _id: 0 },
  )
    .sort({ createdAt: -1 })
    .lean<ProjectSitemapDoc[]>();

  return projects
    .filter((p) => Boolean(p.slug))
    .map((project) => ({
      url: makeUrl(`/projects/${project.slug}`),
      lastModified: toSitemapDate(project.updatedAt || project.createdAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
}
