import { getSiteUrl } from '@/lib/sitemap';
import { sanitizeRichText } from '@/lib/sanitizeRichText';
import { cache, Suspense } from 'react';
import { unstable_cache } from 'next/cache';
import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface BlogPost {
  title: string;
  slug: string;
  content: string;
  description?: string;
  image?: string;
  author?: string;
  createdAt: string;
  metaTitle?: string;
  metaDescription?: string;
  relatedBlogs?: string[];
}

interface RelatedBlog {
  slug: string;
  title: string;
  image?: string;
  description?: string;
  author?: string;
  createdAt: string;
}

const getPost = cache(unstable_cache(async (slug: string): Promise<BlogPost | null> => {
  await dbConnect();
  const post = await Blog.findOne({ slug, published: true }).lean<BlogPost>();
  return post ? JSON.parse(JSON.stringify(post)) : null;
}, ['public-blog-post'], { revalidate: 3600 }));

const getRelatedBlogs = unstable_cache(async (slugs: string[]): Promise<RelatedBlog[]> => {
  const selected = slugs.map((slug) => slug.trim()).filter(Boolean).slice(0, 3);
  if (!selected.length) return [];

  await dbConnect();
  const blogs = await Blog.find(
    { slug: { $in: selected }, published: true },
    { slug: 1, title: 1, image: 1, description: 1, author: 1, createdAt: 1, _id: 0 },
  ).lean<RelatedBlog[]>();
  const related = selected.flatMap((slug) => blogs.filter((blog) => blog.slug === slug));
  return JSON.parse(JSON.stringify(related));
}, ['public-related-blogs'], { revalidate: 3600 });

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return { title: 'Blog Not Found' };
  }

  const metaTitle = post.metaTitle || `${post.title} | Axion Lights`;
  const metaDescription = post.metaDescription || post.description;

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      images: post.image ? [post.image] : [],
      type: 'article',
    },
    alternates: {
      canonical: `${getSiteUrl()}/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <>
      <article className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl md:text-4xl font-bold text-center">
          {post.title}
        </h1>

        <p className="text-center text-gray-500 mt-2">
          By {post.author || 'Admin'} |{' '}
          {new Date(post.createdAt).toLocaleDateString()}
        </p>

        {post.image && (
          <div className="mt-6 flex justify-center">
            <Image
              src={post.image}
              alt={post.title}
              width={1000}
              height={500}
              className="rounded-xl w-full h-auto"
            />
          </div>
        )}

        {/* SEO-visible content */}
        <div
          className="prose max-w-none mt-10"
          dangerouslySetInnerHTML={{ __html: sanitizeRichText(post.content ?? '') }}
        />
      </article>

      {post.relatedBlogs?.length ? (
        <Suspense fallback={null}>
          <RelatedArticles slugs={post.relatedBlogs} />
        </Suspense>
      ) : null}
    </>
  );
}

async function RelatedArticles({ slugs }: { slugs: string[] }) {
  const relatedBlogs = await getRelatedBlogs(slugs).catch((error: unknown) => {
    console.error('Could not load related blog posts:', error);
    return [];
  });
  if (!relatedBlogs.length) return null;

  return (
    <section className="max-w-4xl mx-auto px-6 pb-16">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Articles</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {relatedBlogs.map((blog) => (
          <Link
            key={blog.slug}
            href={`/blog/${blog.slug}`}
            className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
          >
            {/* Thumbnail */}
            <div className="relative h-44 bg-gray-100">
              {blog.image ? (
                <Image
                  src={getImageUrl(blog.image)}
                  alt={blog.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              ) : (
                <div className="w-full h-full bg-gray-200" />
              )}
            </div>

            {/* Text */}
            <div className="p-4">
              <p className="text-xs text-gray-400 mb-1">
                {new Date(blog.createdAt).toLocaleDateString()}
              </p>
              <h3 className="font-semibold text-gray-900 line-clamp-2 leading-snug mb-2">
                {blog.title}
              </h3>
              {blog.description && (
                <p className="text-sm text-gray-500 line-clamp-2">
                  {blog.description}
                </p>
              )}
              <span className="mt-3 inline-flex items-center text-sm font-medium text-black hover:underline">
                Read More
                <ArrowUpRight className="w-4 h-4 ml-1 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
