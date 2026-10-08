import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';

// GET /api/blogs/by-slugs?slugs=slug-one,slug-two,slug-three
// Returns lightweight blog data for a comma-separated list of slugs.
// Used by the blog detail page to resolve related blog cards server-side.
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get('slugs') || '';

    // Sanitise: split, trim, remove empties, max 3
    const slugs = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);

    if (slugs.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    await dbConnect();

    // Only fetch the fields needed for a card — keeps response small
    const blogs = await Blog.find(
      { slug: { $in: slugs }, published: true },
      { slug: 1, title: 1, description: 1, image: 1, createdAt: 1, author: 1, _id: 0 }
    ).lean();

    // Return in the same order as the requested slugs
    const ordered = slugs
      .map((slug) => blogs.find((b) => b.slug === slug))
      .filter(Boolean);

    return NextResponse.json({ success: true, data: ordered });
  } catch (error) {
    console.error('[by-slugs] error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch related blogs' },
      { status: 500 }
    );
  }
}
