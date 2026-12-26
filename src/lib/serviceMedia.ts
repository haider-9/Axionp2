// Keep the editor, server validator and Next image optimizer on the same origins.
export const mediaHosts = [
  'images.unsplash.com',
  'res.cloudinary.com',
  ...(process.env.NEXT_PUBLIC_MEDIA_HOSTS || '').split(',').map((host) => host.trim().toLowerCase())
    .filter((host) => /^[a-z0-9.-]+$/.test(host)),
];

export function isLocalPath(value: string) {
  return value.startsWith('/') && !value.startsWith('//') && !/[\\\x00-\x1f]/.test(value);
}

export function isMediaUrl(value: string) {
  if (!value || isLocalPath(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      mediaHosts.includes(url.hostname) &&
      (url.hostname !== 'res.cloudinary.com' ||
        url.pathname.startsWith(`/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/`));
  } catch {
    return false;
  }
}

export function isServiceLink(value: string) {
  if (!value || isLocalPath(value)) return true;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}
