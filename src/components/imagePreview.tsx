'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, Crop } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from './ui/card';
import Image from 'next/image';
import ImageCropModal from './ImageCropModal';

interface PreviewFile {
  id: string; // Add unique ID
  file?: File;
  url: string;
  name: string;
  isInitial?: boolean;
}

interface ImagePreviewProps {
  heading?: string;
  initialUrls?: string[];
  onChange?: (files: File[], urls: string[]) => void;
}

// Generate unique ID
let idCounter = 0;
const generateId = () => `preview-${++idCounter}`;

export default function ImagePreview({ initialUrls = [], onChange, heading }: ImagePreviewProps) {
  const [previewFiles, setPreviewFiles] = useState<PreviewFile[]>(() => {
    return initialUrls.map((url, index) => ({
      id: generateId(),
      url,
      name: `Image ${index + 1}`,
      isInitial: true,
    }));
  });

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string>('');
  const [cropImageId, setCropImageId] = useState<string>('');

  const prevFilesRef = useRef<PreviewFile[]>([]);

  // Handle crop complete
  const handleCropComplete = useCallback(
    (croppedFile: File) => {
      setPreviewFiles((prev) =>
        prev.map((pf) => {
          if (pf.id === cropImageId) {
            return {
              ...pf,
              file: croppedFile,
              url: URL.createObjectURL(croppedFile),
              name: pf.name,
            };
          }
          return pf;
        })
      );
      setCropModalOpen(false);
      setCropImageSrc('');
      setCropImageId('');
    },
    [cropImageId]
  );

  // Handle open crop modal
  const handleOpenCrop = useCallback((id: string, url: string) => {
    setCropImageId(id);
    setCropImageSrc(url);
    setCropModalOpen(true);
  }, []);

  // Handle onChange calls in effect to avoid render-time state updates
  useEffect(() => {
    // Only call onChange if files actually changed
    if (onChange && JSON.stringify(prevFilesRef.current) !== JSON.stringify(previewFiles)) {
      const files = previewFiles.filter((pf) => pf.file).map((pf) => pf.file!);
      const urls = previewFiles.map((pf) => pf.url);
      onChange(files, urls);
      prevFilesRef.current = previewFiles;
    }
  }, [previewFiles, onChange]);

  // Handle dropped files
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const mapped = acceptedFiles.map((file) => ({
      id: generateId(),
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      isInitial: false,
    }));

    setPreviewFiles((prev) => [...prev, ...mapped]);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'image/*': [],
    },
    multiple: true,
  });

  const removeImage = useCallback((id: string) => {
    setPreviewFiles((prev) => {
      const fileToRemove = prev.find((pf) => pf.id === id);

      // Cleanup blob URL if it's not an initial URL
      if (fileToRemove && !fileToRemove.isInitial && fileToRemove.url.startsWith('blob:')) {
        URL.revokeObjectURL(fileToRemove.url);
      }

      return prev.filter((pf) => pf.id !== id);
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      previewFiles.forEach((pf) => {
        if (!pf.isInitial && pf.url.startsWith('blob:')) {
          URL.revokeObjectURL(pf.url);
        }
      });
    };
  }, [previewFiles]);

  return (
    <Card className="gap-4 p-6">
      {heading && <h2 className="font-semibold">{heading}</h2>}
      <div>
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer bg-muted hover:border-brand-border hover:bg-brand-tint focus-visible:ring-2 focus-visible:ring-brand transition-colors"
        >
          <input {...getInputProps()} />
          <p className="text-gray-600">Drag & drop images here, or click to select</p>
        </div>

        {/* Previews */}
        {previewFiles.length > 0 && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {previewFiles.map((pf) => (
              <div key={pf.id} className="relative group">
                <div className="aspect-square bg-gray-100 rounded-lg border overflow-hidden">
                  <Image
                    src={pf.url}
                    alt={pf.name}
                    height={100}
                    width={100}
                    className="object-cover w-full h-full"
                  />
                  <div className="absolute top-2 right-2 flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenCrop(pf.id, pf.url)}
                      title="Crop image"
                    >
                      <Crop className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removeImage(pf.id)}
                      title="Delete image"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1 truncate">{pf.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Crop Modal */}
      <ImageCropModal
        open={cropModalOpen}
        imageSrc={cropImageSrc}
        onCropComplete={handleCropComplete}
        onCancel={() => {
          setCropModalOpen(false);
          setCropImageSrc('');
          setCropImageId('');
        }}
      />
    </Card>
  );
}
