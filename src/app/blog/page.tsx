import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import BlogClient from './BlogClient';
import Loading from '@/loading';
import { Metadata } from 'next';
import Link from 'next/link';
import type { ApiBlog } from '@/types/blog';

interface PageProps {
  searchParams: Promise<{
    tag?: string;
    page?: string;
  }>;
}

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

    // Use fields=card to exclude content, limit=all to get all for tag filtering
    const res = await fetch(`${baseUrl}/api/blogs?fields=card&limit=all`, {
      next: { revalidate: 3600 },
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

  let title = 'Lighting Blog Pakistan | Ideas & Buying Guides | Axion';
  let description = 'Lighting tips, false ceiling ideas and buying guides for Pakistani homes. Learn how to choose a bedroom, living room and stretch ceiling lights with Axion.';
  let keywords = 'lighting blog Pakistan, false ceiling lights ideas, bedroom ceiling lights Pakistan, living room lighting guide, Barrisol stretch ceiling, home lighting tips Pakistan';
  let ogTitle = 'Axion Lighting Blog | Tips, Trends & Buying Guides';
  let ogDescription = 'Practical lighting ideas and buying guides for Pakistani homes and offices.';

  if (tag) {
    title = `Blogs tagged with "${tag}" | Axion Lights`;
    description = `Browse all blog posts tagged with #${tag}. Expert insights on ${tag.toLowerCase()} from Axion Lights Pakistan.`;
    keywords = `${tag}, ${keywords}`;
    ogTitle = `#${tag} | Axion Lighting Blog`;
    ogDescription = `Browse all blog posts tagged with #${tag}.`;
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
      title: ogTitle,
      description: ogDescription,
      type: 'website',
      url: canonicalUrl,
      siteName: 'Axion Lights Pakistan',
      images: [
        {
          url: `${baseUrl}/Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Axion Lights Pakistan',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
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
    name: 'Axion Lights Blog',
    description: 'Expert insights on lighting design, installation, and trends',
    url: `${baseUrl}/blog`,
    publisher: {
      '@type': 'Organization',
      name: 'Axion Lights',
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
        name: 'Axion Lights',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Axion Lights',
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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogListSchema) }}
      />

      {/* JSON-LD Schema for Breadcrumbs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      {/* SEO-friendly blog links (hidden but crawlable) */}
      <div className="sr-only">
        <h1>
          {tagFilter 
            ? `Blog Posts Tagged with "${tagFilter}" - Axion Lights`
            : 'Axion Lights Blog - Expert Lighting Insights'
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
