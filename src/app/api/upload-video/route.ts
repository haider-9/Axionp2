import { requireAdmin } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!file.type.startsWith('video/')) {
      return NextResponse.json({ error: 'Only video files are allowed' }, { status: 400 });
    }

    // 10MB limit for videos
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Video size must be less than 10MB' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');
    const dataUri = `data:${file.type};base64,${base64}`;

    const safeFileBase = (file.name || 'video')
      .split(/[/\\]/)
      .pop()
      ?.replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase()
      .substring(0, 20);

    if (!safeFileBase) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

    const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        file: dataUri,
        upload_preset: uploadPreset,
        timestamp: Math.round(Date.now() / 1000).toString(),
      }),
    });

    const uploaded = await cloudinaryRes.json();

    if (!cloudinaryRes.ok) {
      console.error('Cloudinary video upload error:', {
        status: cloudinaryRes.status,
        statusText: cloudinaryRes.statusText,
        error: uploaded,
        fileSize: file.size,
        fileType: file.type,
      });
      return NextResponse.json(
        { error: uploaded.error?.message || `Cloudinary video upload failed (${cloudinaryRes.status})` },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      url: uploaded.secure_url,
      public_id: uploaded.public_id,
    });
  } catch (error) {
    console.error('Video upload error:', error);
    return NextResponse.json({ error: 'Failed to upload video' }, { status: 500 });
  }
}

// Next.js app router does not use page-level config; keep handler lean.
