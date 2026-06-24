import { Suspense } from 'react';
import { headers } from 'next/headers';
import BlogClient from './BlogClient';
import Loading from '@/loading';
import { Metadata } from 'next';
import Link from 'next/link';

interface PageProps {
  searchParams: Promise<{
    tag?: string;
    page?: string;
  }>;
}

type ApiBlog = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  excerpt?: string;
  image?: string;
  author?: string;
  tags?: Array<string | { text: string }>;
  published?: boolean;
  content?: string;
  createdAt?: string;
};

interface BlogsResponse {
  success: boolean;
  data: ApiBlog[];
}

// Fetch blogs from API (server-side)
async function getBlogs(tagFilter?: string): Promise<ApiBlog[]> {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(`${baseUrl}/api/blogs`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      return [];
    }

    const result: BlogsResponse = await res.json();

    if (!result.success || !Array.isArray(result.data)) {
      return [];
    }

    let blogs = result.data.filter((b) => b.published);

    // Filter by tag if tag parameter exists
    if (tagFilter) {
      blogs = blogs.filter((blog) =>
        blog.tags?.some((tag: string | { text: string }) => {
          const tagText = typeof tag === 'string' ? tag : tag?.text;
          return tagText?.toLowerCase() === tagFilter.toLowerCase();
        })
      );
    }

    return blogs;
  } catch (error) {
    console.error('[getBlogs] error:', error);
    return [];
  }
}

// Generate metadata for SEO
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const tag = params.tag;

  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  let title = 'Blog | Axion Lighting Solutions';
  let description = 'Read the latest insights, updates, and stories from Axion Lighting Solutions. Expert tips on lighting design, installation, and trends.';
  let keywords = 'lighting blog, LED tips, lighting design, home lighting, commercial lighting, axion blog';

  if (tag) {
    title = `Blogs tagged with "${tag}" | Axion Lighting Solutions`;
    description = `Browse all blog posts tagged with #${tag}. Expert insights on ${tag.toLowerCase()} from Axion Lighting Solutions.`;
    keywords = `${tag}, ${keywords}`;
  }

  const canonicalUrl = tag ? `${baseUrl}/blog?tag=${tag}` : `${baseUrl}/blog`;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonicalUrl,
      siteName: 'Axion Lighting Solutions',
      images: [
        {
          url: `${baseUrl}/Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Axion Lighting Solutions',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/Logo.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// Main Server Component
export default async function BlogPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const tagFilter = params.tag;

  // Fetch blogs on server
  const blogs = await getBlogs(tagFilter);

  // Get base URL for schema
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Generate Blog schema (ItemList)
  const blogListSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Axion Lighting Solutions Blog',
    description: 'Expert insights on lighting design, installation, and trends',
    url: `${baseUrl}/blog`,
    publisher: {
      '@type': 'Organization',
      name: 'Axion Lighting Solutions',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/Logo.png`,
      },
    },
    blogPost: blogs.slice(0, 10).map((blog) => ({
      '@type': 'BlogPosting',
      headline: blog.title,
      url: `${baseUrl}/blog/${blog.slug}`,
      image: blog.image || `${baseUrl}/Logo.png`,
      datePublished: blog.createdAt,
      author: {
        '@type': 'Organization',
        name: 'Axion Lighting Solutions',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Axion Lighting Solutions',
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/Logo.png`,
        },
      },
      description: blog.description || blog.excerpt || '',
    })),
  };

  // Generate BreadcrumbList schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${baseUrl}/blog`,
      },
    ],
  };

  return (
    <>
      {/* JSON-LD Schema for Blog */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListSchema) }}
      />

      {/* JSON-LD Schema for Breadcrumbs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* SEO-friendly blog links (hidden but crawlable) */}
      <div className="sr-only">
        <h1>
          {tagFilter 
            ? `Blog Posts Tagged with "${tagFilter}" - Axion Lighting Solutions`
            : 'Axion Lighting Solutions Blog - Expert Lighting Insights'
          }
        </h1>
        <p>
          Browse {blogs.length} insightful blog posts about lighting design, installation tips, and industry trends.
          {tagFilter && ` Filtered by tag: #${tagFilter}`}
        </p>
        <nav aria-label="Blog post links">
          <ul>
            {blogs.map((blog) => (
              <li key={blog._id}>
                <Link href={`/blog/${blog.slug}`}>
                  {blog.title} - {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : ''}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Suspense fallback={<Loading />}>
        <BlogClient initialBlogs={blogs} initialTagFilter={tagFilter || null} />
      </Suspense>
    </>
  );
}
