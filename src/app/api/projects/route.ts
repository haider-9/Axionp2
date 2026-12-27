import { requireStaff } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { parseProjectProductIds, parseProjectProductTitles } from '@/lib/projectProducts';
import { isProjectApplication, withProjectApplication, type ProjectApplication } from '@/lib/projectApplications';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    if (request.nextUrl.searchParams.get('view') === 'list') {
      const projects = await Project.find({}, {
        slug: 1, title: 1, application: 1, category: 1, style: 1, location: 1, date: 1,
        overview: 1, images: { $slice: 1 },
      }).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ success: true, data: projects.map((project) => withProjectApplication(project)) });
    }
    if (request.nextUrl.searchParams.get('view') === 'menu') {
      const projects = await Project.find({}, { slug: 1, title: 1, images: { $slice: 1 }, application: 1, category: 1 })
        .sort({ createdAt: -1, _id: -1 })
        .lean<{ slug: string; title: string; images?: string[]; application?: string; category?: string }[]>();

      const counts = new Map<ProjectApplication, number>();
      const cards = projects.flatMap((project) => {
        const { application } = withProjectApplication(project);
        if (!application) return [];
        const count = counts.get(application) ?? 0;
        if (count >= 3) return [];
        counts.set(application, count + 1);
        return [{
          name: project.title,
          href: `/projects/${encodeURIComponent(project.slug)}`,
          image: project.images?.[0],
          application,
        }];
      });

      return NextResponse.json({ success: true, data: cards });
    }

    const projects = await Project.find({}).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: projects.map((project) => withProjectApplication(project.toObject())),
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch projects' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireStaff();
  if (authError) return authError;

  try {
    await dbConnect();
    const body = await request.json();
    if (!isProjectApplication(body.application)) {
      return NextResponse.json({ success: false, error: 'Select a valid application' }, { status: 400 });
    }

    // Generate slug from title if not provided
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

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

    const projectData = {
      title: body.title,
      slug: slug,
      application: body.application,
      ...(productIds !== undefined && { productIds }),
      ...(productTitles !== undefined && { productTitles }),
      style: body.style,
      overview: body.overview,
      content: body.content || '',
      keyFeatures: body.keyFeatures || '',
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
      featured: body.featured || false,
      images: body.images || [],
      // SEO meta overrides (optional)
      ...(body.metaTitle && { metaTitle: body.metaTitle }),
      ...(body.metaDescription && { metaDescription: body.metaDescription }),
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

    const project = await Project.create(projectData);

    // Bust ISR cache on listing page immediately
    revalidateTag('project-listing', { expire: 0 });
    revalidatePath('/projects/sitemap.xml');
    revalidatePath('/api/projects');
    revalidatePath('/projects', 'layout');

    return NextResponse.json({
      success: true,
      data: withProjectApplication(project.toObject()),
    });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create project' },
      { status: 500 },
    );
  }
}
