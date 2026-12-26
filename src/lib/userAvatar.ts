import { blobatar } from 'blobatar';

export function getUserAvatar(seed?: string | null) {
  const identity = seed?.trim() || 'axion-user';
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(blobatar(identity))}`;
}