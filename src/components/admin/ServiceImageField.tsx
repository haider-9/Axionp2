'use client';

import { createContext, useContext, useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isMediaUrl } from '@/lib/serviceMedia';

const endpoint = '/api/admin/service-images';
export const ServiceFiles = createContext<Map<string, File> | null>(null);

export function useServiceFiles() {
  const files = useRef(new Map<string, File>()).current;
  useEffect(() => () => {
    files.forEach((_, url) => URL.revokeObjectURL(url));
    files.clear();
  }, [files]);
  return files;
}

// Resolve only files still in the submitted form, once per file, even when
// the same image is used for the hero, card and legacy image fields.
export async function saveWithImages(
  payload: object,
  files: Map<string, File>,
  save: (body: string) => Promise<void>,
) {
  const selected = new Set<string>();
  JSON.stringify(payload, (_, value) => {
    if (files.has(value)) selected.add(value);
    return value;
  });
  if (!selected.size) return save(JSON.stringify(payload));

  const batch = crypto.randomUUID();
  const uploaded = new Map<string, string>();
  try {
    for (const url of selected) {
      const form = new FormData();
      form.append('file', files.get(url)!);
      form.append('batch', batch);
      const response = await fetch(endpoint, { method: 'POST', body: form });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.url) throw new Error(result?.error || 'Image upload failed.');
      uploaded.set(url, result.url);
    }
    await save(JSON.stringify(payload, (_, value) => uploaded.get(value) ?? value));
  } finally {
    // The server verifies database references before discarding staged uploads.
    void fetch(`${endpoint}?batch=${batch}`, { method: 'DELETE', keepalive: true })
      .catch(() => console.warn('Image cleanup deferred until the next save.'));
  }
}

export default function ServiceImageField({
  id, label, value, guidance, onChange, previewAspectClass = 'aspect-[16/7]',
}: {
  id?: string;
  label: string;
  value: string;
  guidance: string;
  onChange: (value: string) => void;
  previewAspectClass?: string;
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const files = useContext(ServiceFiles);
  const file = files?.get(value);
  const valid = file || isMediaUrl(value);
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{guidance}</p>
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex gap-2">
        <Input id={inputId} value={file ? '' : value} onChange={event => onChange(event.target.value)}
          placeholder={file?.name || 'Image URL'} aria-invalid={!valid} />
        <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:bg-muted">
          <Upload className="size-4" /> Upload
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only"
            onChange={event => {
              const selected = event.target.files?.[0];
              event.target.value = '';
              if (!selected || !files) return;
              if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(selected.type)
                || !selected.size || selected.size > 5 * 1024 * 1024) {
                toast.error('Choose a JPEG, PNG, WebP or AVIF image up to 5 MB.');
                return;
              }
              const url = URL.createObjectURL(selected);
              files.set(url, selected);
              onChange(url);
            }} />
        </label>
      </div>
      {!valid && <p role="alert" className="text-xs text-destructive">Use a local path or approved HTTPS image URL.</p>}
      {file && <button type="button" className="text-xs underline" onClick={() => onChange('')}>Remove selected image</button>}
      {value && valid && (
        <div className={`relative ${previewAspectClass} w-full overflow-hidden rounded-md border bg-muted`}>
          <Image src={value} alt="" fill sizes="600px" className="object-cover" unoptimized />
        </div>
      )}
    </div>
  );
}
