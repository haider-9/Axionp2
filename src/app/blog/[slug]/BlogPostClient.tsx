'use client';

import Image from 'next/image';
import PageHeader from '@/components/PageHeader';
import BlogCard from '@/components/BlogCard';
import { useState, useEffect } from 'react';
import { BlogPost } from '@/types';
import Loading from '@/loading';

interface BlogPostClientProps {
  slug: string;
}

export default function BlogPostClient({ slug }: BlogPostClientProps) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [latestPosts, setLatestPosts] = useState<any[]>([]);

  // Helper function to normalize tags from various formats
  const normalizeTags = (tags: any[]): Array<{ text: string; link: string | null }> => {
    if (!tags || !Array.isArray(tags)) return [];
    
    return tags.map(tag => {
      // Case 1: Already in new format {text, link}
      if (tag && typeof tag === 'object' && tag.text) {
        return {
          text: tag.text,
          link: tag.link || null
        };
      }
      
      // Case 2: Simple string (old format)
      if (typeof tag === 'string') {
        return {
          text: tag,
          link: null
        };
      }
      
      // Case 3: Empty object with only _id (skip these)
      if (tag && typeof tag === 'object' && Object.keys(tag).length === 1 && tag._id) {
        return null;
      }
      
      // Case 4: Malformed object (character array like {0: "o", 1: "u", ...})
      if (tag && typeof tag === 'object') {
        // Check if it's a character array by looking for numeric keys
        const keys = Object.keys(tag).filter(k => k !== '_id');
        
        if (keys.length === 0) {
          // Empty object, skip it
          return null;
        }
        
        const isCharArray = keys.every(k => !isNaN(Number(k)));
        
        if (isCharArray) {
          // Reconstruct string from character array
          const text = keys
            .sort((a, b) => Number(a) - Number(b))
            .map(k => tag[k])
            .join('');
          
          return {
            text: text,
            link: null
          };
        }
      }
      
      // Fallback: return null for invalid tags
      return null;
    }).filter((tag): tag is { text: string; link: string | null } => tag !== null && tag.text !== '');
  };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/blogs/${slug}`);
        if (response.ok) {
          const result = await response.json();
          const post = result.success ? result.data : null;
          
          // Debug: Log the tags to see what format they're in
          if (post?.tags) {
            console.log('Tags from API:', post.tags);
            console.log('First tag type:', typeof post.tags[0]);
            console.log('First tag value:', post.tags[0]);
          }
          
          setPost(post);
        }
      } catch (error) {
        console.error('Error fetching blog post:', error);
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPost();
    }
  }, [slug]);

  // Fetch latest 3 posts
  useEffect(() => {
    const fetchLatestPosts = async () => {
      try {
        const response = await fetch('/api/blogs');
        if (response.ok) {
          const result = await response.json();
          if (result.success && Array.isArray(result.data)) {
            // Filter out current post and get latest 3 published posts
            const latest = result.data
              .filter((blog: any) => blog.published && blog.slug !== slug)
              .slice(0, 3);
            setLatestPosts(latest);
          }
        }
      } catch (error) {
        console.error('Error fetching latest posts:', error);
      }
    };

    if (slug) {
      fetchLatestPosts();
    }
  }, [slug]);



  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading />
      </div>
    );
  }

  if (!post) {
    return <div className="p-10 text-center text-gray-500">Post not found</div>;
  }

  return (
    <>
      <PageHeader title="" />
      <div className="max-w-[85rem] mx-auto px-8 sm:px-14">
        <h1 className="sm:text-3xl text-2xl lg:text-4xl font-semibold capitalize mt-6 text-center">{post.title}</h1>
        <p className="text-center text-gray-500 py-2 text-sm sm:text-lg lg:text-base mb-4">{post.description}</p>
        <div className="flex flex-wrap items-center justify-center sm:gap-x-2.5 gap-2 text-sm text-black font-medium mb-8">
          <span> By {post.author || 'Admin'}</span>
          <span>|</span>
          <span>
            Published on{' '}
            {post.date
              ? new Date(post.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              : new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <span>|</span>
          <span className='capitalize'>Category: {post.category || 'Uncategorized'}</span>
        </div>

        {/* Hero Image Section */}
        <div className="mb-10 flex justify-center">
          <Image
            src={post.image || '/prodcut-4.jpg'}
            alt={post.title || 'Blog post'}
            width={1000}
            height={500}
            className="rounded-2xl object-cover w-full h-96 md:h-[40rem]"
          />
        </div>

        {/* Content Section */}
        <article className="blog-content prose prose-lg prose-headings:text-(--color-logo) prose-h3:text-primary text-black max-w-none prose-p:my-4 prose-p:leading-relaxed prose-headings:mt-8 prose-headings:mb-4 prose-ul:my-4 prose-ol:my-4 prose-li:my-1">
          <div
            dangerouslySetInnerHTML={{
              __html: post.content || post.description || 'No content available.',
            }}
          />
        </article>

        {/* Tags Section */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-12 mb-8">
            <h3 className="text-lg sm:text-xl font-semibold text-black mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {normalizeTags(post.tags).map((tag, index) => {
                // Render clickable link if we have a valid link
                if (tag.link && tag.link !== '#' && tag.link !== '') {
                  return (
                    <a
                      key={index}
                      href={tag.link}
                      className="inline-block px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
                    >
                      {tag.text}
                    </a>
                  );
                }
                
                // Render non-clickable badge for old format or empty links
                return (
                  <span
                    key={index}
                    className="inline-block px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full"
                  >
                    {tag.text}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Latest Posts Section */}
        {latestPosts.length > 0 && (
          <div className="mt-16 mb-12">
            <h3 className="text-2xl font-bold text-black mb-6">Latest Blogs</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestPosts.map((latestPost: any) => (
                <BlogCard
                  key={latestPost._id || latestPost.id}
                  href={`/blog/${latestPost.slug}`}
                  image={latestPost.image}
                  title={latestPost.title}
                  description={latestPost.description || latestPost.excerpt || latestPost.content}
                  date={
                    latestPost.createdAt
                      ? new Date(latestPost.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: '2-digit',
                        })
                      : undefined
                  }
                />
              ))}
            </div>
            <div className="flex justify-center mt-8">
              <a
                href="/blog"
                className="inline-block px-6 py-3 bg-[var(--color-logo)] text-white font-medium rounded-lg hover:bg-[var(--color-logo)]/90 transition-colors"
              >
                View All Blogs
              </a>
            </div>
          </div>
        )}
       
      </div>
    </>
  );
}
