import { sanitizeRichTextField } from '@/lib/sanitizeRichText';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';
import { requireStaff } from '@/lib/adminAuth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  // Check admin authorization
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const blog = await Blog.findOne({ slug });

    if (!blog) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: blog.toObject(),
    });
  } catch (error) {
    console.error('Error fetching blog:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch blog post' },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  // Check admin authorization
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const formData = await request.formData();

    // Get image URL (already uploaded by frontend)
    const imageUrl = formData.get('image') as string | null;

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

    const newSlug = (formData.get('slug') as string)?.trim();

    const updateData = {
      title: formData.get('title'),
      // Only update slug if a non-empty value was submitted
      ...(newSlug && { slug: newSlug }),
      content: sanitizeRichTextField(formData.get('content')),
      description: formData.get('description'),
      excerpt: formData.get('excerpt'),
      author: formData.get('author'),
      category: formData.get('category'),
      tags: tags,
      published: formData.get('published') === 'true',
      ...(imageUrl && { image: imageUrl }), // Only update image if we have a new URL
      // SEO meta overrides (optional — store empty string as undefined to avoid overwriting with blank)
      metaTitle: formData.get('metaTitle') || undefined,
      metaDescription: formData.get('metaDescription') || undefined,
      // Related blogs — parse JSON array of slugs, validate it's an array of strings
      relatedBlogs: (() => {
        try {
          const raw = formData.get('relatedBlogs');
          if (!raw) return [];
          const parsed = JSON.parse(raw as string);
          if (!Array.isArray(parsed)) return [];
          return parsed.filter((s: unknown) => typeof s === 'string' && s.trim()).slice(0, 3);
        } catch { return []; }
      })(),
    };

    const blog = await Blog.findOneAndUpdate(
      { slug },
      updateData,
      { new: true }
    );

    if (!blog) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      );
    }

    // Bust ISR cache immediately so changes show without hard refresh
    revalidatePath(`/blog/${slug}`);          // old slug (in case it changed)
    const savedSlug = blog.slug as string;
    if (savedSlug && savedSlug !== slug) {
      revalidatePath(`/blog/${savedSlug}`);   // new slug
    }
    revalidatePath('/blog');                  // listing page

    return NextResponse.json({
      success: true,
      data: blog.toObject(),
    });
  } catch (error) {
    console.error('Error updating blog:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update blog post' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  // Check admin authorization
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const blog = await Blog.findOneAndDelete({ slug });

    if (!blog) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Blog post deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting blog:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete blog post' },
      { status: 500 },
    );
  }
}