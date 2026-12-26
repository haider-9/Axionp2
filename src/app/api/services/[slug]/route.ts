import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Service from '@/models/Service';
import { requireAdmin } from '@/lib/adminAuth';
import { getAllServices, getPublishedServices, normalizeService, serviceRevision } from '@/lib/servicesServer';
import { parseServicePayload, revalidateServiceRoutes } from '@/lib/servicesPayload';
import { conflict, failure, serviceConflict, writeFailure } from '@/lib/serviceWrites';
import { defaultServices } from '@/lib/services';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  const includeDrafts = new URL(request.url).searchParams.get('includeDrafts') === 'true';
  if (includeDrafts) {
    const authError = await requireAdmin();
    if (authError) return authError;
  }
  try {
    const { slug } = await params;
    const services = includeDrafts ? await getAllServices(true) : await getPublishedServices();
    const service = services.find(item => item.slug === slug);
    if (!service) return failure('Service not found', 404);
    return NextResponse.json({ success: true, data: service }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Error fetching service:', error);
    return failure('Failed to fetch service', 500);
  }
}

async function currentService(slug: string) {
  await dbConnect();
  const existing = await Service.findOne({ slug });
  if (existing?.deletedAt) return null;
  if (existing) return { existing, current: existing.toObject() };
  const original = defaultServices.find(item => item.slug === slug);
  if (!original || await Service.exists({ oldSlugs: slug })) return null;
  return { existing: null, current: { ...original, status: 'published' } };
}

export async function PUT(request: Request, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;
  try {
    const { slug } = await params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return failure('Invalid request body');
    const record = await currentService(slug);
    if (!record) return failure('Service not found', 404);
    const { existing, current } = record;
    if (body.revision !== serviceRevision(current)) return conflict();
    const data = parseServicePayload({ ...current, ...body });
    if (await serviceConflict(data, current)) return failure('Another service already uses this name or address.', 409);

    const aliases = new Set<string>(current.oldSlugs || []);
    aliases.add(slug);
    aliases.delete(data.slug);
    const fields = { ...data, oldSlugs: [...aliases] };
    const saved = existing
      ? await Service.findOneAndUpdate(
          { _id: existing._id, updatedAt: existing.updatedAt, deletedAt: null },
          { $set: fields }, { new: true, runValidators: true },
        )
      : await Service.create(fields);
    if (!saved) return conflict();
    revalidateServiceRoutes(slug, data.slug);
    return NextResponse.json({ success: true, data: normalizeService(saved.toObject()) });
  } catch (error) {
    return writeFailure(error);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;
  try {
    const { slug } = await params;
    const record = await currentService(slug);
    if (!record) return failure('Service not found', 404);
    const { existing, current } = record;
    if (request.headers.get('X-Service-Revision') !== serviceRevision(current)) return conflict();

    // Keep a marker for bundled defaults so the merge cannot publish them again.
    const original = defaultServices.find(item => item.slug === slug || current.oldSlugs?.includes(item.slug));
    if (!existing) {
      await Service.create({ slug, name: current.name, deletedAt: new Date(), status: 'draft' });
    } else {
      const filter = { _id: existing._id, updatedAt: existing.updatedAt, deletedAt: null };
      const deleted = original
        ? await Service.findOneAndUpdate(filter, { $set: { deletedAt: new Date(), status: 'draft' } })
        : await Service.findOneAndDelete(filter);
      if (!deleted) return conflict();
    }
    revalidateServiceRoutes(slug, ...(current.oldSlugs || []));
    return NextResponse.json({ success: true });
  } catch (error) {
    return writeFailure(error);
  }
}
