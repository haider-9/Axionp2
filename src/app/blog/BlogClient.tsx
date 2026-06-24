'use client';

import PageHeader from '@/components/PageHeader';
import BlogCard from '@/components/BlogCard';
import Pagination from '@/components/Pagination';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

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

interface BlogClientProps {
  initialBlogs: ApiBlog[];
  initialTagFilter: string | null;
}

export default function BlogClient({ initialBlogs, initialTagFilter }: BlogClientProps) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const blogsPerPage = 6;

  // Calculate pagination
  const totalPages = Math.ceil(initialBlogs.length / blogsPerPage);
  const startIndex = (currentPage - 1) * blogsPerPage;
  const endIndex = startIndex + blogsPerPage;
  const currentBlogs = initialBlogs.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearTagFilter = () => {
    router.push('/blog');
  };

  return (
    <>
      <PageHeader 
        title={initialTagFilter ? `Blogs tagged with "${initialTagFilter}"` : "Our Blogs"} 
        subtitle={initialTagFilter ? `Showing all posts tagged with #${initialTagFilter}` : "Insights, updates, and stories from the Axion team"} 
      />
      <div className="max-w-[85rem] mx-auto px-8 sm:px-6">
        {/* Tag Filter Badge */}
        {initialTagFilter && (
          <div className="mt-6 flex items-center gap-2">
            <span className="text-sm text-gray-600">Filtered by:</span>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200">
              #{initialTagFilter}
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
        
        {initialBlogs.length === 0 ? (
          <div className="mt-8 text-center text-gray-600">
            {initialTagFilter ? `No blog posts found with tag "${initialTagFilter}".` : 'No blog posts found.'}
            {initialTagFilter && (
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

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={Math.max(totalPages, 1)}
              onPageChange={goToPage}
            />
          </>
        )}
      </div>
    </>
  );
}
