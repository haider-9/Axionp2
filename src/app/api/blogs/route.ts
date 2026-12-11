import { sanitizeRichTextField } from '@/lib/sanitizeRichText';
import { requireStaff } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const staffView = searchParams.get('scope') === 'staff';
    if (staffView) {
      const authError = await requireStaff();
      if (authError) return authError;
    }

    await dbConnect();
    const filter = staffView ? {} : { published: true };
    const page = parseInt(searchParams.get('page') || '1');
    const limitParam = searchParams.get('limit');
    const fields = searchParams.get('fields'); // 'card' = exclude content

    // Default limit 20 — callers that need everything pass limit=all
    const limit = limitParam === 'all' ? 0 : parseInt(limitParam || '20');
    const skip = (page - 1) * (limit || 1);

    // Field projection — 'card' excludes heavy content field
    const projection = fields === 'card'
      ? { content: 0 }  // exclude content only
      : {};              // return everything

    const [blogs, count] = await Promise.all([
      Blog.find(filter, projection)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      limit || skip ? Blog.countDocuments(filter) : undefined,
    ]);
    const total = count ?? blogs.length;

    return NextResponse.json({
      success: true,
      data: blogs,
      pagination: {
        page,
        limit: limit || total,
        total,
        pages: limit ? Math.ceil(total / limit) : 1,
        hasNext: limit ? page < Math.ceil(total / limit) : false,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch blogs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const formData = await request.formData();

    // Parse tags - support both old and new format
    const tagsRaw = formData.getAll('tags');
    let tags = [];

    if (tagsRaw.length === 1 && typeof tagsRaw[0] === 'string') {
      try {
        // New format: JSON string
        tags = JSON.parse(tagsRaw[0]);
      } catch {
        // Old format: single string
        tags = [tagsRaw[0]];
      }
    } else {
      // Old format: multiple strings
      tags = tagsRaw;
    }

    const blogData = {
      title: formData.get('title'),
      slug: formData.get('slug'),
      content: sanitizeRichTextField(formData.get('content')),
      description: formData.get('description'),
      excerpt: formData.get('excerpt'),
      author: formData.get('author'),
      tags: tags,
      published: formData.get('published') === 'true',
      image: formData.get('image'),
      // SEO meta overrides (optional)
      metaTitle: formData.get('metaTitle') || undefined,
      metaDescription: formData.get('metaDescription') || undefined,
      // Related blogs — parse JSON array of slugs, validate it's an array of strings
      relatedBlogs: (() => {
        try {
          const raw = formData.get('relatedBlogs');
          if (!raw) return [];
          const parsed = JSON.parse(raw as string);
          if (!Array.isArray(parsed)) return [];
          // Sanitise: keep only non-empty strings, max 3
          return parsed.filter((s: unknown) => typeof s === 'string' && s.trim()).slice(0, 3);
        } catch { return []; }
      })(),
    };

    const blog = await Blog.create(blogData);

    // Bust the blog listing cache so the new post appears immediately
    revalidatePath('/blog');

    return NextResponse.json({
      success: true,
      data: blog.toObject(),
    });
  } catch (error) {
    console.error('Error creating blog:', error);
    return NextResponse.json({ success: false, error: 'Failed to create blog' }, { status: 500 });
  }
}
