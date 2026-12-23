import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Service from '@/models/Service';
import { requireAdmin } from '@/lib/adminAuth';
import { findServiceBySlug, normalizeService } from '@/lib/servicesServer';
import { parseServicePayload, revalidateServiceRoutes } from '@/lib/servicesPayload';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;
    const service = await findServiceBySlug(decodeURIComponent(slug));
    if (!service) {
      return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: service });
  } catch (error) {
    console.error('Error fetching service:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch service' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const { slug } = await params;
    const currentSlug = decodeURIComponent(slug);
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 });
    }

    await dbConnect();
    const existing = await Service.findOne({ slug: currentSlug });
    if (!existing) {
      // Allow editing bundled defaults: promote the default into the DB on first save.
      const defaultService = (await findServiceBySlug(currentSlug));
      if (!defaultService || currentSlug !== defaultService.slug) {
        return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
      }
      const data = parseServicePayload({ ...defaultService, ...body, slug: currentSlug });
      if (!data.name) {
        return NextResponse.json({ success: false, error: 'Service name is required' }, { status: 400 });
      }
      const created = await Service.create(data);
      revalidateServiceRoutes(created.slug);
      revalidatePath(`/services/${currentSlug}`);
      return NextResponse.json({ success: true, data: normalizeService(created.toObject()) });
    }

    const data = parseServicePayload({ ...existing.toObject(), ...body });
    if (!data.name || !data.slug) {
      return NextResponse.json({ success: false, error: 'Service name is required' }, { status: 400 });
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
      return NextResponse.json(
        { success: false, error: 'Slug may only contain lowercase letters, numbers, and hyphens' },
        { status: 400 },
      );
    }

    const conflict = await Service.findOne({
      _id: { $ne: existing._id },
      $or: [{ slug: data.slug }, { name: data.name }],
    }).lean();
    if (conflict) {
      return NextResponse.json(
        { success: false, error: 'Another service already uses this name or slug' },
        { status: 409 },
      );
    }

    existing.set(data);
    await existing.save();
    revalidateServiceRoutes(currentSlug);
    revalidateServiceRoutes(data.slug);
    return NextResponse.json({ success: true, data: normalizeService(existing.toObject()) });
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json({ success: false, error: 'Failed to update service' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const { slug } = await params;
    const currentSlug = decodeURIComponent(slug);
    await dbConnect();
    const deleted = await Service.findOneAndDelete({ slug: currentSlug });
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Service not found' }, { status: 404 });
    }
    revalidateServiceRoutes(currentSlug);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete service' }, { status: 500 });
  }
}
