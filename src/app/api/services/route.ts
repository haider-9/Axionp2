import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Service from '@/models/Service';
import { requireAdmin } from '@/lib/adminAuth';
import { getAllServices, normalizeService } from '@/lib/servicesServer';
import { parseServicePayload, revalidateServiceRoutes } from '@/lib/servicesPayload';
import { defaultServices } from '@/lib/services';

export async function GET(request: Request) {
  try {
    const includeDrafts = new URL(request.url).searchParams.get('includeDrafts') === 'true';
    if (includeDrafts) {
      const authError = await requireAdmin();
      if (authError) return authError;
    }
    const services = await getAllServices();
    const response = NextResponse.json({
      success: true,
      data: includeDrafts ? services : services.filter((service) => service.status !== 'draft'),
    });
    if (!includeDrafts) {
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    }
    return response;
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch services' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 });
    }

    const data = parseServicePayload(body);
    if (!data.name || !data.slug) {
      return NextResponse.json({ success: false, error: 'Service name is required' }, { status: 400 });
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
      return NextResponse.json(
        { success: false, error: 'Slug may only contain lowercase letters, numbers, and hyphens' },
        { status: 400 },
      );
    }
    if (defaultServices.some((service) => service.slug === data.slug || service.name.toLowerCase() === data.name.toLowerCase())) {
      return NextResponse.json(
        { success: false, error: 'A bundled service already uses this name or address' },
        { status: 409 },
      );
    }

    await dbConnect();
    const existing = await Service.findOne({ $or: [{ slug: data.slug }, { name: data.name }] }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A service with this name or slug already exists' },
        { status: 409 },
      );
    }

    const created = await Service.create(data);
    revalidateServiceRoutes(created.slug);
    return NextResponse.json({ success: true, data: normalizeService(created.toObject()) }, { status: 201 });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json({ success: false, error: 'Failed to create service' }, { status: 500 });
  }
}
