import 'server-only';
import { randomUUID } from 'node:crypto';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { forbidden, unauthorized } from '@/lib/adminAuth';
import { isFullAdmin, isStaff } from '@/lib/roles';
import dbConnect from '@/lib/db';
import { PendingUpload, UploadRate } from '@/models/MediaUpload';
import Service from '@/models/Service';
import { maxImageBytes, validateImage } from '@/lib/imageUpload';

function credentials() {
  const cloud_name = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) throw new Error('Cloudinary credentials missing');
  return { cloud_name, api_key, api_secret };
}

async function withinLimit(key: string, limit: number) {
  const minute = Math.floor(Date.now() / 60000);
  const counter = await UploadRate.findOneAndUpdate(
    { _id: `${key}:${minute}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((minute + 2) * 60000) } },
    { upsert: true, new: true },
  );
  return counter.count <= limit;
}

function sendMedia(bytes: Buffer, folder: string, video: boolean) {
  const options = credentials();
  return new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader.upload_stream({
      ...options, resource_type: video ? 'video' : 'image',
      folder, public_id: randomUUID(), overwrite: false, timeout: 30000,
      allowed_formats: video ? ['mp4', 'mov', 'webm', 'm4v', 'avi'] : ['jpg', 'png', 'webp', 'avif', 'gif'],
    }, (error, result) => {
      if (error || !result?.secure_url) reject(new Error('Cloudinary upload failed'));
      else resolve(result);
    }).end(bytes);
  });
}

async function discard(publicId: string) {
  const result = await cloudinary.uploader.destroy(publicId, { ...credentials(), resource_type: 'image' });
  if (!['ok', 'not found'].includes(result.result)) throw new Error('Media cleanup failed');
}

// Only IDs issued by this server can be discarded. Check references even if the
// browser missed a successful save response. Never remove shared or saved files.
export async function settleUploads(batch?: { owner: string; batch: string }) {
  await dbConnect();
  const pending = await PendingUpload.find(batch ?? {
    createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
  }).limit(batch ? 0 : 10).lean<{ _id: unknown; url: string; publicId: string }[]>();
  if (!pending.length) return;
  const paths = [
    'image', 'mainImage', 'cardImage', 'mobileImage', 'socialImage',
    'sections.data.image', 'sections.data.items.image', 'sections.data.photos.image',
    'sections.data.projectCards.image', 'sections.data.projectOverrides.image',
  ];
  const docs = await Service.find({
    $or: paths.map(path => ({ [path]: { $in: pending.map(item => item.url) } })),
  }, 'image mainImage cardImage mobileImage socialImage sections').lean();
  const referenced = new Set<string>();
  JSON.stringify(docs, (_, value) => {
    if (typeof value === 'string') referenced.add(value);
    return value;
  });
  for (const item of pending) {
    if (!referenced.has(item.url)) await discard(item.publicId);
    await PendingUpload.deleteOne({ _id: item._id });
  }
}

const invalid = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function uploadMedia(request: Request, kind: 'service' | 'image' | 'video') {
  try {
    const session = await auth();
    const user = session?.user;
    if (kind !== 'image') {
      if (!user?.id) return unauthorized();
      if (!isFullAdmin(user.role)) return forbidden();
    }
    const video = kind === 'video';
    const maxBytes = video ? 10 * 1024 * 1024 : maxImageBytes;
    if (Number(request.headers.get('content-length')) > maxBytes + 65536) {
      return invalid('Upload too large.', 413);
    }

    await dbConnect();
    const client = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for') : null;
    const identity = user?.id || `guest-${client || 'local'}`;
    if (!await withinLimit(`${kind}:${identity}`, isStaff(user?.role) ? 60 : 12)) {
      return invalid('Upload limit reached. Try again in a minute.', 429);
    }
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) return invalid('Choose a file to upload.');
    if (file.size > maxBytes) return invalid('Upload too large.', 413);
    const batch = form.get('batch');
    if (kind === 'service' && (typeof batch !== 'string' || !/^[a-f0-9-]{36}$/.test(batch))) {
      return invalid('Missing upload batch.');
    }

    let bytes: Buffer;
    if (video) {
      if (!file.type.startsWith('video/')) return invalid('Choose a video.');
      bytes = Buffer.from(await file.arrayBuffer());
    } else {
      try {
        bytes = await validateImage(file, kind === 'image');
      } catch (error) {
        return invalid(error instanceof Error ? error.message : 'Invalid image.');
      }
    }
    const folder = kind === 'service' ? 'services' : video ? 'videos' : form.get('review') ? 'reviews' : 'images';
    const result = await sendMedia(bytes, folder, video);
    if (kind === 'service') {
      try {
        await PendingUpload.create({ batch, owner: user?.id, publicId: result.public_id, url: result.secure_url });
      } catch (error) {
        await discard(result.public_id);
        throw error;
      }
    }
    return NextResponse.json({ success: true, url: result.secure_url, public_id: result.public_id });
  } catch (error) {
    console.error('Upload failed', error instanceof Error ? error.message : 'Provider unavailable');
    return invalid('Could not upload the file. Please try again.', 500);
  }
}
