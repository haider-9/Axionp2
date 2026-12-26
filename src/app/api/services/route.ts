import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Service from '@/models/Service';
import { requireAdmin } from '@/lib/adminAuth';
import { getAllServices, getPublishedServices, normalizeService } from '@/lib/servicesServer';
import { parseServicePayload, revalidateServiceRoutes } from '@/lib/servicesPayload';
import { failure, serviceConflict, writeFailure } from '@/lib/serviceWrites';

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const includeDrafts = params.get('includeDrafts') === 'true';
    if (includeDrafts) {
      const authError = await requireAdmin();
      if (authError) return authError;
    }
    const services = includeDrafts ? await getAllServices(true) : await getPublishedServices();
    const data = params.get('view') === 'cards' ? services.map(service => ({
      slug: service.slug, name: service.name, mainHeading: service.mainHeading,
      imageAlt: service.imageAlt, shortDescription: service.shortDescription,
      cardImage: service.cardImage || service.mainImage || service.image,
    })) : services;
    return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Error fetching services:', error);
    return failure('Failed to fetch services', 500);
  }
}

export async function POST(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return failure('Invalid request body');
    const data = parseServicePayload(body);
    await dbConnect();
    if (await serviceConflict(data)) return failure('A service already uses this name or address.', 409);
    const created = await Service.create(data);
    revalidateServiceRoutes(created.slug);
    return NextResponse.json({ success: true, data: normalizeService(created.toObject()) }, { status: 201 });
  } catch (error) {
    return writeFailure(error);
  }
}
