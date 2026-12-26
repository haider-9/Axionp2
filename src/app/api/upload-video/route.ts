import { uploadMedia } from '@/lib/mediaUpload';

export async function POST(request: Request) {
  return uploadMedia(request, 'video');
}
