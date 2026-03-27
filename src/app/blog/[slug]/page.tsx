import BlogPostClient from './BlogPostClient';
import { Metadata } from 'next';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

// Generate metadata for the blog post
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  
  try {
    // Fetch the blog post data
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/blogs/${slug}`, {
      cache: 'no-store'
    });
    
    if (response.ok) {
      const result = await response.json();
      const post = result.success ? result.data : null;
      
      if (post) {
        return {
          title: `${post.title} | Axion Lighting Solutions`,
          description: post.description || post.excerpt || 'Read our latest blog post about lighting solutions.',
          alternates: {
            canonical: `/blog/${slug}`,
          },
          openGraph: {
            title: post.title,
            description: post.description || post.excerpt || 'Read our latest blog post about lighting solutions.',
            images: post.image ? [{ url: post.image, alt: post.title }] : [],
            type: 'article',
            publishedTime: post.createdAt,
            authors: [post.author || 'Axion Team'],
            tags: post.tags || [],
          },
          twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.description || post.excerpt || 'Read our latest blog post about lighting solutions.',
            images: post.image ? [post.image] : [],
          },
        };
      }
    }
  } catch (error) {
    console.error('Error fetching blog post for metadata:', error);
  }
  
  // Fallback metadata
  return {
    title: 'Blog Post | Axion Lighting Solutions',
    description: 'Read our latest insights about lighting solutions and design.',
  };
}

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params;

  return <BlogPostClient slug={slug} />;
}
