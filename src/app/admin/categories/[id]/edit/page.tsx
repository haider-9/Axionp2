'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Upload, X, Tag, AlertTriangle, Pencil, Check } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import Loading from '@/loading';
import { getImageUrl } from '@/lib/utils';

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  subcategories?: string[];
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export default function EditCategoryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [saving, setSaving] = useState(false);
  const [category, setCategory] = useState<Category | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [subcategoryInput, setSubcategoryInput] = useState('');
  const [subcategoryUsage, setSubcategoryUsage] = useState<Record<string, number>>({});
  const [editingSubcategory, setEditingSubcategory] = useState<string | null>(null);
  const [editingSubcategoryValue, setEditingSubcategoryValue] = useState('');
  const [renames, setRenames] = useState<{ from: string; to: string }[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  });
  const [subcategories, setSubcategories] = useState<string[]>([]);

  // Auth guard
  useEffect(() => {
    if (!loading && user?.role !== 'admin') {
      router.replace('/');
    }
  }, [loading, user, router]);

  // Fetch existing category data
  const fetchCategory = useCallback(async () => {
    try {
      const res = await fetch(`/api/categories/${id}`);
      if (!res.ok) {
        toast.error('Category not found');
        router.push('/admin/categories');
        return;
      }
      const result = await res.json();
      if (result.success && result.data) {
        const c: Category = result.data;
        setCategory(c);
        setFormData({
          name: c.name || '',
          slug: c.slug || '',
          description: c.description || '',
          metaTitle: c.metaTitle || '',
          metaDescription: c.metaDescription || '',
          metaKeywords: c.metaKeywords || '',
        });
        setSubcategories(c.subcategories || []);
        setImagePreview(c.image ? getImageUrl(c.image) : '');

        // Fetch subcategory usage counts for warnings
        const usageRes = await fetch(`/api/categories/${id}/subcategory-usage`);
        if (usageRes.ok) {
          const usageData = await usageRes.json();
          if (usageData.success) setSubcategoryUsage(usageData.data);
        }
      }
    } catch {
      toast.error('Failed to load category');
    }
  }, [id, router]);

  useEffect(() => {
    if (id) fetchCategory();
  }, [id, fetchCategory]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      // Auto-generate slug from name only if slug hasn't been manually edited
      if (field === 'name' && prev.slug === prev.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) {
        next.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
      return next;
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    e.target.value = '';
  };

  const removeImage = () => {
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview('');
  };

  const addSubcategory = () => {
    const val = subcategoryInput.trim();
    if (!val) return;
    if (subcategories.includes(val)) {
      toast.error('Subcategory already exists');
      return;
    }
    setSubcategories((prev) => [...prev, val]);
    setSubcategoryInput('');
  };

  const removeSubcategory = (sub: string) => {
    const count = subcategoryUsage[sub] || 0;
    if (count > 0) {
      const confirmed = confirm(
        `"${sub}" is used by ${count} product${count === 1 ? '' : 's'}.\n\nRemoving it will also remove it from those products when you save. Continue?`
      );
      if (!confirmed) return;
    }
    setSubcategories((prev) => prev.filter((s) => s !== sub));
    setRenames(prev => prev.filter(r => r.from !== sub));
  };

  const startRenameSubcategory = (sub: string) => {
    setEditingSubcategory(sub);
    setEditingSubcategoryValue(sub);
  };

  const commitRenameSubcategory = () => {
    const from = editingSubcategory;
    const to = editingSubcategoryValue.trim();
    if (!from) return;
    setEditingSubcategory(null);
    setEditingSubcategoryValue('');
    if (!to || to === from) return;
    if (subcategories.includes(to)) { toast.error(`"${to}" already exists`); return; }
    setSubcategories(prev => prev.map(s => s === from ? to : s));
    setRenames(prev => {
      const existing = prev.find(r => r.to === from);
      if (existing) return prev.map(r => r.to === from ? { ...r, to } : r);
      const existingFrom = prev.find(r => r.from === from);
      if (existingFrom) return prev.map(r => r.from === from ? { ...r, to } : r);
      return [...prev, { from, to }];
    });
    setSubcategoryUsage(prev => {
      const count = prev[from];
      if (count === undefined) return prev;
      const next = { ...prev };
      delete next[from];
      next[to] = count;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    setSaving(true);

    try {
      // Upload new image if selected
      let imageUrl: string | undefined;
      if (imageFile) {
        const uploadForm = new FormData();
        uploadForm.append('file', imageFile);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: uploadForm });
        if (!uploadRes.ok) throw new Error('Image upload failed');
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      } else if (!imagePreview) {
        // Image was removed
        imageUrl = '';
      }
      // If imagePreview exists and no new file, don't send image field — keep existing

      // Build payload with only changed/provided fields
      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        description: formData.description,
        subcategories,
        metaTitle: formData.metaTitle,
        metaDescription: formData.metaDescription,
        metaKeywords: formData.metaKeywords,
        ...(renames.length > 0 && { renamedSubcategories: renames }),
      };

      // Only include image if it was changed
      if (imageUrl !== undefined) {
        payload.image = imageUrl;
      }

      const res = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.success) {
        toast.success('Category updated successfully');
        router.push('/admin/categories');
      } else {
        toast.error(result.error || 'Failed to update category');
      }
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (!user || user.role !== 'admin') return null;
  if (!category) return <div className="flex items-center justify-center min-h-screen"><Loading /></div>;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.push('/admin/categories')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Categories
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Category</h1>
          <p className="text-gray-600 mt-1">Update category details and SEO settings</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left — Image */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  Category Image
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden">
                  {imagePreview ? (
                    <div className="relative w-full h-full">
                      <Image
                        src={imagePreview}
                        alt="Category image"
                        fill
                        className="object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={removeImage}
                        className="absolute top-2 right-2"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50">
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-500">Upload image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                {imagePreview && (
                  <label className="mt-2 flex items-center gap-2 text-sm text-brand cursor-pointer hover:underline">
                    <Upload className="w-4 h-4" />
                    Replace image
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                )}
              </CardContent>
            </Card>

            {/* Right — Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Category Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      required
                      placeholder="e.g. Indoor Lighting"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug</Label>
                    <Input
                      id="slug"
                      placeholder="indoor-lighting"
                      value={formData.slug}
                      onChange={(e) => handleChange('slug', e.target.value)}
                    />
                    <p className="text-xs text-gray-500">URL: /category/{formData.slug || 'your-slug'}</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      rows={3}
                      placeholder="Brief description of this category"
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Subcategories */}
              <Card>
                <CardHeader>
                  <CardTitle>Subcategories</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add subcategory (e.g. Downlights)"
                      value={subcategoryInput}
                      onChange={(e) => setSubcategoryInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubcategory(); } }}
                    />
                    <Button type="button" onClick={addSubcategory} variant="outline">Add</Button>
                  </div>
                  {subcategories.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {subcategories.map((sub) => {
                        const count = subcategoryUsage[sub] || 0;
                        const isEditing = editingSubcategory === sub;
                        const wasRenamed = renames.some(r => r.to === sub);

                        if (isEditing) {
                          return (
                            <span key={sub} className="inline-flex items-center gap-1 px-2 py-1 bg-brand-tint border border-brand text-brand-strong rounded-full text-sm">
                              <input
                                autoFocus
                                className="bg-transparent outline-none w-28 text-sm"
                                value={editingSubcategoryValue}
                                onChange={e => setEditingSubcategoryValue(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') { e.preventDefault(); commitRenameSubcategory(); }
                                  if (e.key === 'Escape') { setEditingSubcategory(null); setEditingSubcategoryValue(''); }
                                }}
                              />
                              <button type="button" onClick={commitRenameSubcategory} className="text-green-600 hover:text-green-800">
                                <Check className="w-3 h-3" />
                              </button>
                              <button type="button" onClick={() => { setEditingSubcategory(null); setEditingSubcategoryValue(''); }} className="hover:text-brand-ink">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          );
                        }

                        return (
                          <span
                            key={sub}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-full text-sm ${wasRenamed ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-brand-tint border-brand-border text-brand-strong'}`}
                          >
                            {sub}
                            {wasRenamed && <span className="text-xs text-amber-500 italic">renamed</span>}
                            {count > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-xs text-amber-600">
                                <AlertTriangle className="w-3 h-3" />
                                {count}
                              </span>
                            )}
                            <button type="button" onClick={() => startRenameSubcategory(sub)} className="hover:text-brand-ink" title="Rename">
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button type="button" onClick={() => removeSubcategory(sub)} className="hover:text-red-600" title="Remove">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <p className="text-xs text-gray-400">
                    <AlertTriangle className="w-3 h-3 inline mr-1 text-amber-500" />
                    Number = products using that subcategory. Removing cascades to those products. Renaming updates all those products.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* SEO Meta Overrides */}
          <Card>
            <CardHeader>
              <CardTitle>SEO Meta Overrides <span className="text-sm font-normal text-gray-500">(optional)</span></CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="metaTitle">Meta Title</Label>
                  <Input
                    id="metaTitle"
                    placeholder={`${formData.name || 'Category'} | Axion Lights`}
                    value={formData.metaTitle}
                    onChange={(e) => {
                      if (e.target.value.length <= 70) handleChange('metaTitle', e.target.value);
                    }}
                    maxLength={70}
                  />
                  <p className="text-xs text-gray-500">{formData.metaTitle.length}/70 — leave blank to use name + brand</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metaKeywords">Meta Keywords</Label>
                  <Input
                    id="metaKeywords"
                    placeholder="indoor lighting, LED lights, ceiling lights"
                    value={formData.metaKeywords}
                    onChange={(e) => handleChange('metaKeywords', e.target.value)}
                  />
                  <p className="text-xs text-gray-500">Comma separated</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Textarea
                  id="metaDescription"
                  rows={2}
                  placeholder="Custom meta description for search engines..."
                  value={formData.metaDescription}
                  onChange={(e) => {
                    if (e.target.value.length <= 160) handleChange('metaDescription', e.target.value);
                  }}
                  maxLength={160}
                />
                <p className="text-xs text-gray-500">{formData.metaDescription.length}/160 — leave blank to use description</p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.push('/admin/categories')}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving || !formData.name.trim()}
              className="bg-brand hover:bg-brand-strong"
            >
              {saving ? (
                <Loading inline sizeFactor={0.13} tone="inherit" decorative />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
