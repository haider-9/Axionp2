import type { MetadataRoute } from 'next';
import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';
import { makeUrl, toSitemapDate } from '@/lib/sitemap';

type BlogSitemapDoc = {
  slug: string;
  updatedAt?: Date;
  createdAt?: Date;
};

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await dbConnect();

  const blogs = await Blog.find({ published: true }, { slug: 1, updatedAt: 1, createdAt: 1, _id: 0 })
    .sort({ createdAt: -1 })
    .lean<BlogSitemapDoc[]>();

  return blogs
    .filter((blog) => Boolean(blog.slug))
    .map((blog) => ({
      url: makeUrl(`/blog/${blog.slug}`),
      lastModified: toSitemapDate(blog.updatedAt || blog.createdAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
}
