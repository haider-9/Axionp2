'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import NestedVariantManager from '@/components/admin/NestedVariantManager';
import AddonManager from '@/components/admin/AddonManager';
import { Variant, Addon } from '@/lib/productVariants';

import ImagePreview from '@/components/imagePreview';
import { TiptapEditor } from '@/components/ui/tiptap-editor';

interface Category {
  _id: string;
  name: string;
  slug: string;
  subcategories?: string[]; // optional, used to drive dependent UI
}

export default function NewProductPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    price: '',
    description: '',
    category: '',
    // Removed stock field - now handled at variant level
    featured: false,
    rating: '',
    numReviews: '',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  });
  const [availableSubcats, setAvailableSubcats] = useState<string[]>([]);
  const [selectedSubcats, setSelectedSubcats] = useState<string[]>([]);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>('');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!authLoading && user?.role !== 'admin') {
      if (typeof window !== 'undefined') {
        router.replace('/');
      }
    }
  }, [authLoading, user, router]);

  const fetchCategories = async () => {
    try {
      const result = await api.categories.getAll();
      if (result.success) {
        setCategories((result.data as Category[]) || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    const newFormData = {
      ...formData,
      [field]: value,
    };

    setFormData(newFormData);

    // No longer need stock validation - variants have individual stock

    // Auto-generate slug from name
    if (field === 'name' && typeof value === 'string') {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData((prev) => ({
        ...prev,
        slug,
      }));
    }

    if (field === 'category' && typeof value === 'string') {
      const found = categories.find((c) => c.name === value || c.slug === value);
      const subcats = found?.subcategories || [];
      setAvailableSubcats(subcats);
      setSelectedSubcats([]);
    }
  };
  // Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => {
        if (url) {
          URL.revokeObjectURL(url);
        }
      });
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
    };
  }, [previewUrls, videoPreview]);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a video file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Video size must be less than 10MB');
        return;
      }
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoPreview(url);
    }
  };

  const validateVariants = (): boolean => {
    // Check if product has at least one variant with stock
    const hasVariants = variants.length > 0 && variants.some((v) => v.options.length > 0);

    if (!hasVariants) {
      toast.error('Please add at least one variant with stock quantity.');
      return false;
    }

    // Check if all variants have stock
    let hasStock = false;
    for (const variant of variants) {
      for (const option of variant.options) {
        if (option.stock > 0) {
          hasStock = true;
          break;
        }
        // Check sub-variants - only process if it's an array of SubVariant objects
        if (option.subVariants && Array.isArray(option.subVariants)) {
          for (const subVariant of option.subVariants) {
            for (const subOption of subVariant.options) {
              if (subOption.stock > 0) {
                hasStock = true;
                break;
              }
              // Check sub-sub-variants
              if (subOption.subSubVariants && Array.isArray(subOption.subSubVariants)) {
                for (const subSubVariant of subOption.subSubVariants) {
                  for (const subSubOption of subSubVariant.options) {
                    if (subSubOption.stock > 0) {
                      hasStock = true;
                      break;
                    }
                  }
                  if (hasStock) break;
                }
              }
              if (hasStock) break;
            }
            if (hasStock) break;
          }
        }
        if (hasStock) break;
      }
      if (hasStock) break;
    }

    if (!hasStock) {
      toast.error('Please set stock quantities for at least one variant option.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate variants before submission
    if (!validateVariants()) {
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Add form fields
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, String(value));
      });

      // Upload images first
      const uploadedImageUrls: string[] = [];
      for (const file of selectedFiles) {
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: uploadFormData,
        });

        if (uploadResponse.ok) {
          const uploadResult = await uploadResponse.json();
          uploadedImageUrls.push(uploadResult.url);
        }
      }

      // Add uploaded image URLs
      uploadedImageUrls.forEach((url) => {
        formDataToSend.append('images', url);
      });

      // Upload video if present
      if (videoFile) {
        const videoFormData = new FormData();
        videoFormData.append('file', videoFile);

        const videoUploadResponse = await fetch('/api/upload-video', {
          method: 'POST',
          body: videoFormData,
        });

        if (videoUploadResponse.ok) {
          const videoResult = await videoUploadResponse.json();
          formDataToSend.append('video', videoResult.url);
        } else {
          toast.error('Failed to upload video');
        }
      }

      // Add variants data as-is (allow color/tag rendering on storefront)
      if (variants.length > 0) {
        formDataToSend.append('variants', JSON.stringify(variants));
      }

      // Add selected subcategories
      if (selectedSubcats.length > 0) {
        formDataToSend.append('subcategories', JSON.stringify(selectedSubcats));
      }

      // Shipping info removed - using static policy sitewide

      // Add addons data (force type to 'checkbox')
      if (addons.length > 0) {
        const coercedAddons = addons.map((a) => ({
          ...a,
          type: 'checkbox' as const,
        }));
        formDataToSend.append('addons', JSON.stringify(coercedAddons));
      }

      // Create product directly without using the API helper to avoid double toasts
      const response = await fetch('/api/products', {
        method: 'POST',
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Cleanup object URLs
        previewUrls.forEach((url) => {
          URL.revokeObjectURL(url);
        });

        toast.success('Product created successfully!');
        router.push('/products');
      } else {
        toast.error(result.error || 'Failed to create product');
      }
    } catch (error) {
      console.error('Error creating product:', error);
    } finally {
      setLoading(false);
    }
  };

  // If still loading auth state, or user is not admin, show nothing or a loading spinner
  if (authLoading || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-[85rem] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
          <p className="text-gray-600 mt-2">Create a new product for your catalog</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Images */}
            <div className="space-y-6">
              <ImagePreview
                initialUrls={previewUrls} // from backend product
                onChange={(files, urls) => {
                  setSelectedFiles(files); // new files to upload
                  setPreviewUrls(urls); // mix of old urls + blob urls
                }}
              />
              
              {/* Video Upload */}
              <Card>
                <CardHeader>
                  <CardTitle>Product Video (Optional)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="video">Upload Video (Max 10MB)</Label>
                    <Input
                      id="video"
                      type="file"
                      accept="video/*"
                      onChange={handleVideoChange}
                    />
                    {videoPreview && (
                      <div className="mt-4">
                        <video
                          src={videoPreview}
                          controls
                          className="w-full rounded-lg"
                          style={{ maxHeight: '300px' }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={() => {
                            setVideoFile(null);
                            setVideoPreview('');
                          }}
                        >
                          Remove Video
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Product Details */}
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    required
                    placeholder="Enter product name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    placeholder="product-slug"
                    value={formData.slug}
                    onChange={(e) => handleInputChange('slug', e.target.value)}
                  />
                </div>


                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(val) => handleInputChange('category', val)}
                  >
                    <SelectTrigger id="category" className="w-full">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category._id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {availableSubcats.length > 0 && (
                  <div className="space-y-2">
                    <Label>Subcategories</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableSubcats.map((sc) => {
                        const checked = selectedSubcats.includes(sc);
                        return (
                          <label
                            key={sc}
                            className="flex items-center gap-2 border rounded-md p-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setSelectedSubcats((prev) =>
                                  checked ? prev.filter((x) => x !== sc) : [...prev, sc],
                                )
                              }
                            />
                            <span>{sc}</span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="text-xs text-gray-500">
                      These are dependent on the category you selected.
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <TiptapEditor
                    content={formData.description}
                    onChange={(content) => handleInputChange('description', content)}
                    placeholder="Describe your product..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rating">Initial Rating (0-5)</Label>
                    <Input
                      id="rating"
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      placeholder="4.5"
                      value={formData.rating}
                      onChange={(e) => handleInputChange('rating', e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Set initial rating from social media reviews. New reviews will recalculate automatically.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="numReviews">Initial Review Count</Label>
                    <Input
                      id="numReviews"
                      type="number"
                      min="0"
                      placeholder="50"
                      value={formData.numReviews}
                      onChange={(e) => handleInputChange('numReviews', e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Number of reviews from social media/other platforms. Auto-increments with new reviews.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="featured"
                    checked={formData.featured}
                    onCheckedChange={(checked) => handleInputChange('featured', checked as boolean)}
                  />
                  <Label htmlFor="featured">Featured Product</Label>
                </div>

                <div className="border-t pt-4 mt-4">
                  <h3 className="text-lg font-semibold mb-3">SEO Meta Tags (Optional)</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    If left empty, will auto-generate from product name and description
                  </p>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="metaTitle">Meta Title</Label>
                      <Input
                        id="metaTitle"
                        placeholder="Leave empty to use product name"
                        value={formData.metaTitle}
                        onChange={(e) => handleInputChange('metaTitle', e.target.value)}
                        maxLength={60}
                      />
                      <p className="text-xs text-gray-500">
                        {formData.metaTitle.length}/60 characters
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="metaDescription">Meta Description</Label>
                      <Textarea
                        id="metaDescription"
                        placeholder="Leave empty to auto-extract from description"
                        value={formData.metaDescription}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange('metaDescription', e.target.value)}
                        rows={3}
                        maxLength={160}
                        className="resize-none"
                      />
                      <p className="text-xs text-gray-500">
                        {formData.metaDescription.length}/160 characters
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="metaKeywords">Meta Keywords</Label>
                      <Input
                        id="metaKeywords"
                        placeholder="e.g., LED lights, outdoor lighting, premium"
                        value={formData.metaKeywords}
                        onChange={(e) => handleInputChange('metaKeywords', e.target.value)}
                      />
                      <p className="text-xs text-gray-500">
                        Comma-separated keywords for SEO
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Nested Variants Manager */}
              <NestedVariantManager variants={variants} onChange={setVariants} />

              {/* Addons Manager */}
              <AddonManager addons={addons} onChange={setAddons} />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-fit text-sm bg-(--color-logo) hover:bg-(--color-logo)/90"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 max-w-fit border-white mr-2"></div>
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Create Product
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
