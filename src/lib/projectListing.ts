import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { withProjectApplication } from '@/lib/projectApplications';
import type { Project as ProjectItem } from '@/types/project';

export type ProjectPreview = Pick<ProjectItem,
  '_id' | 'slug' | 'title' | 'application' | 'style' | 'location' | 'date' | 'overview' | 'images' | 'technicalSpecs'
>;

// Share one projected query between metadata, the portfolio and the services page.
// Let database failures propagate so a transient error cannot mark a whole sector noindex.
export const getProjectListing = cache(unstable_cache(async (): Promise<ProjectPreview[]> => {
  await dbConnect();
  const docs = await Project.find({}, {
    slug: 1, title: 1, application: 1, category: 1, style: 1, location: 1, date: 1,
    overview: 1, images: { $slice: 1 }, 'technicalSpecs.projectType': 1,
  }).sort({ createdAt: -1, _id: -1 }).lean<(ProjectPreview & { category?: string })[]>();

  return docs.filter(doc => doc.slug).map(doc =>
    withProjectApplication({ ...doc, _id: String(doc._id) }),
  );
}, ['project-listing'], { revalidate: 300, tags: ['project-listing'] }));
