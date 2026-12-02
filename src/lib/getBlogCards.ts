import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';

export interface BlogCard {
  _id: string;
  slug: string;
  title: string;
  image?: string;
  description?: string;
  createdAt: string;
  author?: string;
}

/**
 * Fetches only 3 published blog cards for the homepage.
 * Queries DB directly — no HTTP round-trip, no content field, minimal payload.
 */
export async function getBlogCards(limit = 3): Promise<BlogCard[]> {
  try {
    await dbConnect();

    const blogs = await Blog.find(
      { published: true },
      { slug: 1, title: 1, image: 1, description: 1, createdAt: 1, author: 1 }
    )
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return blogs.map((b) => ({
      _id: String(b._id),
      slug: b.slug as string,
      title: b.title as string,
      image: b.image as string | undefined,
      description: b.description as string | undefined,
      createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : String(b.createdAt),
      author: b.author as string | undefined,
    }));
  } catch (error) {
    console.error('[getBlogCards] error:', error);
    return [];
  }
}
