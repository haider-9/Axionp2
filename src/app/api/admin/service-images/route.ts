import { after, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { forbidden, isFullAdmin, unauthorized } from '@/lib/adminAuth';
import { settleUploads, uploadMedia } from '@/lib/mediaUpload';

export async function POST(request: Request) {
  return uploadMedia(request, 'service');
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  if (!isFullAdmin(session.user.role)) return forbidden();
  const batch = new URL(request.url).searchParams.get('batch');
  if (!batch || !/^[a-f0-9-]{36}$/.test(batch)) {
    return NextResponse.json({ error: 'Invalid batch.' }, { status: 400 });
  }
  const owner = session.user.id;
  after(async () => {
    // Sweep abandoned batches from interrupted sessions as well.
    await settleUploads({ owner, batch });
    await settleUploads();
  });
  return NextResponse.json({ success: true });
}
