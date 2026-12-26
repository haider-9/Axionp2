import sharp from 'sharp';

export const maxImageBytes = 5 * 1024 * 1024;
const maxPixels = 32_000_000;
const formats: Record<string, string> = {
  jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heif: 'image/avif',
};

export async function validateImage(file: File, allowGif: boolean) {
  if (!file.size || file.size > maxImageBytes) throw new Error('Choose an image up to 5 MB.');
  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    const image = sharp(bytes, { limitInputPixels: maxPixels, failOn: 'warning', animated: true });
    const { format, width, height, compression } = await image.metadata();
    if (!format || !formats[format] || formats[format] !== file.type ||
        (!allowGif && format === 'gif') || (format === 'heif' && compression !== 'av1')) {
      throw new Error('Unexpected format');
    }
    if (!width || !height || width > 8192 || height > 8192 || width * height > maxPixels) {
      throw new Error('Invalid dimensions');
    }
    // Force decoding, including the pixel data, before sending the original to Cloudinary.
    await image.stats();
    return bytes;
  } catch {
    throw new Error('Choose a valid JPEG, PNG, WebP or AVIF image up to 8192 px per side and 32 megapixels.');
  }
}
