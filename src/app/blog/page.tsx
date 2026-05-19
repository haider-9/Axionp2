'use client'
import PageHeader from '@/components/PageHeader';
import BlogCard from '@/components/BlogCard';
import Pagination from '@/components/Pagination';
import Loading from '@/loading';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

// Metadata is set in layout.tsx or a parent server component

type ApiBlog = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  excerpt?: string;
  image?: string;
  author?: string;
  tags?: string[];
  published?: boolean;
  content?: string;
  createdAt?: string;
};

function BlogContent() {
  const searchParams = useSearchParams();
  const tagFilter = searchParams.get('tag');
  
  const [blogs, setBlogs] = useState<ApiBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const blogsPerPage = 6;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch('/api/blogs');
        if (res.ok) {
          const json = await res.json();
          if (json?.success && Array.isArray(json?.data)) {
            let filteredBlogs = json.data.filter((b: ApiBlog) => b.published);
            
            // Filter by tag if tag parameter exists
            if (tagFilter) {
             filteredBlogs = filteredBlogs.filter((blog: ApiBlog) =>
              blog.tags?.some((tag: any) => {
                const tagText =
                  typeof tag === 'string'
                    ? tag
                    : tag?.text;

                return tagText?.toLowerCase() === tagFilter.toLowerCase();
              })
            );
            }
            
            setBlogs(filteredBlogs);
          }
        }
      } catch (error) {
        console.error('Failed to fetch blogs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
    // Reset to page 1 when tag filter changes
    setCurrentPage(1);
  }, [tagFilter]);

  // Calculate pagination
  const totalPages = Math.ceil(blogs.length / blogsPerPage);
  const startIndex = (currentPage - 1) * blogsPerPage;
  const endIndex = startIndex + blogsPerPage;
  const currentBlogs = blogs.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearTagFilter = () => {
    window.location.href = '/blog';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading></Loading>
      </div>
    );
  }

  return (
    <>
      <PageHeader 
        title={tagFilter ? `Blogs tagged with "${tagFilter}"` : "Our Blogs"} 
        subtitle={tagFilter ? `Showing all posts tagged with #${tagFilter}` : "Insights, updates, and stories from the Axion team"} 
      />
      <div className="max-w-[85rem] mx-auto px-8 sm:px-6">
        {/* Tag Filter Badge */}
        {tagFilter && (
          <div className="mt-6 flex items-center gap-2">
            <span className="text-sm text-gray-600">Filtered by:</span>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200">
              #{tagFilter}
              <button
                onClick={clearTagFilter}
                className="ml-1 hover:text-blue-900 transition-colors"
                aria-label="Clear filter"
              >
                ×
              </button>
            </div>
          </div>
        )}
        
        {blogs.length === 0 ? (
          <div className="mt-8 text-center text-gray-600">
            {tagFilter ? `No blog posts found with tag "${tagFilter}".` : 'No blog posts found.'}
            {tagFilter && (
              <button
                onClick={clearTagFilter}
                className="block mx-auto mt-4 text-blue-600 hover:text-blue-800 underline"
              >
                View all blogs
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Blog Grid - Responsive */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {currentBlogs.map((post) => (
                <BlogCard
                  key={post._id}
                  href={`/blog/${post.slug}`}
                  image={post.image}
                  title={post.title}
                  description={
                    post.description ||
                    post.excerpt ||
                    (post.content ? post.content.replace(/<[^>]*>/g, '').slice(0, 160) + '...' : '')
                  }
                  date={
                    post.createdAt
                      ? new Date(post.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: '2-digit',
                        })
                      : undefined
                  }
                />
              ))}
            </div>

            {/* Pagination - Always show */}
            <Pagination
              currentPage={currentPage}
              totalPages={Math.max(totalPages, 1)} // Ensure at least 1 page
              onPageChange={goToPage}
            />
          </>
        )}
      </div>
    </>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BlogContent />
    </Suspense>
  );
}
