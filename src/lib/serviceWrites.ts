import { NextResponse } from 'next/server';
import { defaultServices } from '@/lib/services';
import { serviceInputError } from '@/lib/servicesPayload';
import Service from '@/models/Service';

export function failure(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status });
}

export function conflict() {
  return failure('This service changed while you were editing. Reload it before saving again.', 409);
}

export function writeFailure(error: unknown) {
  const message = serviceInputError(error);
  if (message) return failure(message);
  if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
    return failure('A service with this name or address already exists. Reload the list.', 409);
  }
  console.error('Service write failed', error);
  return failure('Could not save service changes.', 500);
}

export async function serviceConflict(data: { slug: string; name: string }, current?: {
  _id?: unknown; slug: string; oldSlugs?: string[];
}) {
  const ownSlugs = new Set([current?.slug, ...(current?.oldSlugs || [])]);
  if (defaultServices.some(item => !ownSlugs.has(item.slug) &&
      (item.slug === data.slug || item.name.toLowerCase() === data.name.toLowerCase()))) return true;
  return Boolean(await Service.exists({
    ...(current?._id ? { _id: { $ne: current._id } } : {}),
    $or: [{ slug: data.slug }, { name: data.name }, { oldSlugs: data.slug }],
  }));
}
