import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    // Get query parameters for pagination
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '1000');
    const skip = (page - 1) * limit;

    // Get total count for pagination info
    const total = await Blog.countDocuments({});
    
    // Get blogs with pagination
    const blogs = await Blog.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return NextResponse.json({
      success: true,
      data: blogs.map((blog) => blog.toObject()),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch blogs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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
      content: formData.get('content'),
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
