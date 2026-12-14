import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { withProjectApplication } from '@/lib/projectApplications';

// GET /api/projects/by-slugs?slugs=slug-one,slug-two,slug-three
// Returns lightweight project data for a comma-separated list of slugs.
// Used by the project detail page to resolve related project cards server-side.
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

    // Only fetch fields needed for a card — keeps response small
    const projects = await Project.find(
      { slug: { $in: slugs } },
      { slug: 1, title: 1, overview: 1, images: 1, application: 1, category: 1, location: 1, _id: 0 }
    ).lean();

    // Return in the same order as the requested slugs
    const ordered = slugs
      .map((slug) => projects.find((p) => p.slug === slug))
      .flatMap((project) => project ? [withProjectApplication(project)] : []);

    return NextResponse.json({ success: true, data: ordered });
  } catch (error) {
    console.error('[projects/by-slugs] error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch related projects' },
      { status: 500 }
    );
  }
}
