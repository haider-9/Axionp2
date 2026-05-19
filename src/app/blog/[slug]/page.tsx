import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/blogs/${slug}`,
    {
      next: { revalidate: 3600 }, // IMPORTANT: ISR for SEO
    }
  );

  if (!res.ok) return null;

  const result = await res.json();
  return result.success ? result.data : null;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    return { title: 'Blog Not Found' };
  }

  return {
    title: `${post.title} | Axion Lighting Solutions`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      images: [post.image],
      type: 'article',
    },
    alternates: {
      canonical: `https://axionlights.com/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({
  params,
}: PageProps) {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) notFound();

  return (
    <article className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="text-3xl md:text-4xl font-bold text-center">
        {post.title}
      </h1>

      <p className="text-center text-gray-500 mt-2">
        By {post.author || 'Admin'} |{' '}
        {new Date(post.createdAt).toLocaleDateString()}
      </p>

      <div className="mt-6 flex justify-center">
        <Image
          src={post.image}
          alt={post.title}
          width={1000}
          height={500}
          className="rounded-xl w-full h-auto"
        />
      </div>

      {/* IMPORTANT: THIS IS NOW SEO VISIBLE */}
      <div
        className="prose max-w-none mt-10"
        dangerouslySetInnerHTML={{
          __html: post.content,
        }}
      />
    </article>
  );
}