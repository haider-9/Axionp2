import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Service from '@/models/Service';
import { requireAdmin } from '@/lib/adminAuth';
import { getAllServices, normalizeService } from '@/lib/servicesServer';
import { parseServicePayload, revalidateServiceRoutes } from '@/lib/servicesPayload';

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await getAllServices() });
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
