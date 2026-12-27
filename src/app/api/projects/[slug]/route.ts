import { requireStaff } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { getProjectProducts } from '@/lib/getProjectProducts';
import { parseProjectProductIds, parseProjectProductTitles } from '@/lib/projectProducts';
import { isProjectApplication, withProjectApplication } from '@/lib/projectApplications';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;
    const project = await Project.findOne({ slug });

    if (!project) {
      return NextResponse.json(
        { success: false, error: 'Project not found' },
        { status: 404 }
      );
    }

    const data = withProjectApplication(project.toObject({ flattenMaps: true }));
    const productsUsed = await getProjectProducts(data.productIds).catch((error: unknown) => {
      console.error('Error fetching products used in project:', error);
      return [];
    });

    return NextResponse.json({
      success: true,
      data: {
        ...data,
        productsUsed: productsUsed.map((product) => ({
          ...product,
          displayTitle: project.productTitles?.get(product._id),
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch project' },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const body = await request.json();
    if (!isProjectApplication(body.application)) {
      return NextResponse.json({ success: false, error: 'Select a valid application' }, { status: 400 });
    }

    const productIds = body.productIds === undefined ? undefined : parseProjectProductIds(body.productIds);
    if (productIds === null) {
      return NextResponse.json({ success: false, error: 'Invalid project product selection' }, { status: 400 });
    }

    const productTitles = body.productTitles === undefined
      ? undefined
      : parseProjectProductTitles(body.productTitles, productIds ?? []);
    if (productTitles === null) {
      return NextResponse.json({ success: false, error: 'Invalid project product titles' }, { status: 400 });
    }

    const updateData = {
      title: body.title,
      // Only update slug if a non-empty value was submitted
      ...(body.slug?.trim() && { slug: body.slug.trim() }),
      application: body.application,
      ...(productIds !== undefined && { productIds }),
      ...(productTitles !== undefined && { productTitles }),
      style: body.style,
      overview: body.overview,
      content: body.content,
      keyFeatures: body.keyFeatures,
      technicalSpecs: {
        projectType: body.technicalSpecs?.projectType || '',
        // location: body.technicalSpecs?.location || '',
        completion: body.technicalSpecs?.completion || '',
        duration: body.technicalSpecs?.duration || '',
        team: body.technicalSpecs?.team || '',
      },
      clientTestimonial: {
        text: body.clientTestimonial?.text || '',
        author: body.clientTestimonial?.author || '',
      },
      location: body.location || '',
      date: body.date,
      images: body.images || [],
      featured: body.featured || false,
      // SEO meta overrides (optional — only update if value is provided)
      ...(body.metaTitle !== undefined && { metaTitle: body.metaTitle || undefined }),
      ...(body.metaDescription !== undefined && { metaDescription: body.metaDescription || undefined }),
      // Related projects — validate array of strings, max 3
      relatedProjects: (() => {
        try {
          if (!Array.isArray(body.relatedProjects)) return [];
          return body.relatedProjects
            .filter((s: unknown) => typeof s === 'string' && s.trim())
            .slice(0, 3);
        } catch { return []; }
      })(),
    };

    const project = await Project.findOneAndUpdate(
      { slug },
      updateData,
      { new: true }
    );

    if (!project) {
      return NextResponse.json(
        { success: false, error: 'Project not found' },
        { status: 404 }
      );
    }

    // Bust ISR cache immediately so changes show without hard refresh
    revalidatePath(`/api/projects/${slug}`);
    revalidatePath(`/projects/${slug}`);
    const savedSlug = project.slug as string;
    if (savedSlug && savedSlug !== slug) {
      revalidatePath(`/api/projects/${savedSlug}`);
      revalidatePath(`/projects/${savedSlug}`);
    }
    revalidateTag('project-listing', { expire: 0 });
    revalidatePath('/projects/sitemap.xml');
    revalidatePath('/api/projects');
    revalidatePath('/projects', 'layout');

    return NextResponse.json({
      success: true,
      data: withProjectApplication(project.toObject()),
    });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update project' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const project = await Project.findOneAndDelete({ slug });

    if (!project) {
      return NextResponse.json(
        { success: false, error: 'Project not found' },
        { status: 404 }
      );
    }

    revalidateTag('project-listing', { expire: 0 });
    revalidatePath('/projects/sitemap.xml');
    revalidatePath('/api/projects');
    revalidatePath('/projects', 'layout');

    return NextResponse.json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete project' },
      { status: 500 },
    );
  }
}
