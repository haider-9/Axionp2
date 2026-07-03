import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import BlogCard from '@/components/BlogCard';

interface BlogPost {
  _id: string;
  content: string;
  title: string;
  slug: string;
  description?: string;
  excerpt: string;
  image: string;
  author: string;
  tags: string[];
  published: boolean;
  createdAt: string;
}

async function getBlogs() {
  try {
    // Use existing NEXT_PUBLIC_BASE_URL or NEXT_PUBLIC_SITE_URL from .env
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL 
      || process.env.NEXT_PUBLIC_SITE_URL
      || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null)
      || 'http://localhost:3000';
    
    console.log('[BlogSection SSR] Fetching from:', baseUrl);
    
    const response = await fetch(`${baseUrl}/api/blogs`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    
    console.log('[BlogSection SSR] Blogs API response status:', response.status);
    
    const result = await response.json();
    
    console.log('[BlogSection SSR] Blogs API result:', { 
      success: result.success, 
      count: result.data?.length || 0 
    });

    if (result.success && result.data) {
      // Filter only published blogs and take first 3
      const publishedBlogs = result.data
        .filter((blog: BlogPost) => blog.published)
        .slice(0, 3);
      return publishedBlogs;
    }
    return [];
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return [];
  }
}

const BlogSection = async () => {
  const blogPosts = await getBlogs();

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-center justify-center mb-8 sm:mb-12 lg:mb-16">
          <div className="text-center mb-4 sm:mb-0">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-main-text)] mb-2 sm:mb-4">
              From our Blog
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-secondary-text)]">
              Insights, tips, and inspiration for lighting up your world.
            </p>
          </div>
        </div>

        {/* Blog Posts Grid */}
        {blogPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">No Blog Posts Yet</h3>
              <p className="text-gray-600 mb-6">
                Get started by adding your first blog post to share insights and tips.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12">
            {blogPosts.map((post: BlogPost) => (
              <BlogCard
                key={post._id}
                href={`/blog/${post.slug}`}
                description={post.content}
                image={post.image}
                title={post.title}
              />
            ))}
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center">
          <Link
            href="/blog"
            className="inline-flex items-center bg-[var(--color-logo)] text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium shadow-md transition-colors group text-sm sm:text-base"
          >
            Read More Articles
            <span className="ml-2 inline-block transform transition-transform duration-300 group-hover:translate-x-2">
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
