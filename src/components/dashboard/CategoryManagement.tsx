'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tag, Search, Edit, Trash2, Plus, X, Upload, AlertTriangle, Pencil, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getImageUrl } from '@/lib/utils';
import { toast } from 'sonner';
import Loading from '@/loading';

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  subcategories?: string[];
  productCount?: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export default function CategoryManagement() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Edit/Create dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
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

  // Fetch all categories
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      const result = await res.json();
      if (result.success) setCategories(result.data || []);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const filteredCategories = useMemo(() =>
    categories.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.slug.toLowerCase().includes(searchQuery.toLowerCase())
    ), [categories, searchQuery]);

  // Open create dialog
  const openCreate = () => {
    setEditingCategory(null);
    setFormData({ name: '', slug: '', description: '', metaTitle: '', metaDescription: '', metaKeywords: '' });
    setSubcategories([]);
    setImageFile(null);
    setImagePreview('');
    setSubcategoryUsage({});
    setRenames([]);
    setEditingSubcategory(null);
    setEditDialogOpen(true);
  };

  // Open edit dialog
  const openEdit = async (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      metaTitle: category.metaTitle || '',
      metaDescription: category.metaDescription || '',
      metaKeywords: category.metaKeywords || '',
    });
    setSubcategories(category.subcategories || []);
    setImageFile(null);
    setImagePreview(category.image ? getImageUrl(category.image) : '');
    setRenames([]);
    setEditingSubcategory(null);

    // Fetch subcategory usage for warnings
    try {
      const res = await fetch(`/api/categories/${category._id}/subcategory-usage`);
      const result = await res.json();
      if (result.success) setSubcategoryUsage(result.data);
    } catch { setSubcategoryUsage({}); }

    setEditDialogOpen(true);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value };
      // Auto-generate slug from name if slug was auto-generated
      if (field === 'name' && prev.slug === prev.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) {
        next.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
      return next;
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select a valid image'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    e.target.value = '';
  };

  const addSubcategory = () => {
    const val = subcategoryInput.trim();
    if (!val) return;
    if (subcategories.includes(val)) { toast.error('Already exists'); return; }
    setSubcategories(prev => [...prev, val]);
    setSubcategoryInput('');
  };

  const removeSubcategory = (sub: string) => {
    const count = subcategoryUsage[sub] || 0;
    if (count > 0) {
      const confirmed = confirm(`"${sub}" is used by ${count} product${count === 1 ? '' : 's'}.\n\nRemoving it will also remove it from those products when you save. Continue?`);
      if (!confirmed) return;
    }
    setSubcategories(prev => prev.filter(s => s !== sub));
    // Also remove any pending rename for this subcategory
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

    if (!to || to === from) return; // no change

    // Check for duplicate
    if (subcategories.includes(to)) {
      toast.error(`"${to}" already exists`);
      return;
    }

    // Update subcategories list in-place
    setSubcategories(prev => prev.map(s => s === from ? to : s));

    // Track the rename — if 'from' was itself a rename target already, chain it
    setRenames(prev => {
      const existing = prev.find(r => r.to === from);
      if (existing) {
        // chain: original → intermediate → new
        return prev.map(r => r.to === from ? { ...r, to } : r);
      }
      // Check if we already have a rename from this original
      const existingFrom = prev.find(r => r.from === from);
      if (existingFrom) {
        return prev.map(r => r.from === from ? { ...r, to } : r);
      }
      return [...prev, { from, to }];
    });

    // Update usage map key
    setSubcategoryUsage(prev => {
      const count = prev[from];
      if (count === undefined) return prev;
      const next = { ...prev };
      delete next[from];
      next[to] = count;
      return next;
    });
  };

  // Save (create or update)
  const handleSave = async () => {
    if (!formData.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);

    try {
      let imageUrl: string | undefined;
      if (imageFile) {
        const uploadForm = new FormData();
        uploadForm.append('file', imageFile);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: uploadForm });
        if (!uploadRes.ok) throw new Error('Image upload failed');
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      } else if (!imagePreview && editingCategory?.image) {
        imageUrl = ''; // cleared
      }

      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        description: formData.description,
        subcategories,
        metaTitle: formData.metaTitle,
        metaDescription: formData.metaDescription,
        metaKeywords: formData.metaKeywords,
        // Send rename pairs so API can cascade to products
        ...(renames.length > 0 && { renamedSubcategories: renames }),
      };
      if (imageUrl !== undefined) payload.image = imageUrl;

      const isEditing = !!editingCategory;
      const url = isEditing ? `/api/categories/${editingCategory._id}` : '/api/categories';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.success) {
        toast.success(isEditing ? 'Category updated' : 'Category created');
        setEditDialogOpen(false);
        fetchCategories();
      } else {
        toast.error(result.error || 'Failed to save');
      }
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  // Delete with force support
  const openDelete = (category: Category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async (force = false) => {
    if (!categoryToDelete) return;
    setDeleteLoading(true);

    try {
      const url = force
        ? `/api/categories/${categoryToDelete._id}?force=true`
        : `/api/categories/${categoryToDelete._id}`;

      const res = await fetch(url, { method: 'DELETE' });
      const result = await res.json();

      if (result.requiresForce) {
        // Show force confirmation
        setDeleteLoading(false);
        const confirmed = confirm(
          `"${categoryToDelete.name}" is used by ${result.productsCount} product${result.productsCount === 1 ? '' : 's'}.\n\nDeleting will:\n• Remove the category from all those products\n• Remove all subcategories of this category from those products\n\nThis cannot be undone. Continue?`
        );
        if (confirmed) await handleDelete(true);
        return;
      }

      if (result.success) {
        toast.success(result.message || 'Category deleted');
        setCategories(prev => prev.filter(c => c._id !== categoryToDelete._id));
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
      } else {
        toast.error(result.error || 'Failed to delete');
      }
    } catch {
      toast.error('Failed to delete category');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Category Management</h2>
          <p className="text-gray-600">Manage categories, subcategories and SEO settings</p>
        </div>
        {user?.isAdmin && (
          <Button onClick={openCreate} className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90 w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        )}
      </div>

      {/* Search */}
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Categories{' '}
              <span className="text-sm font-normal text-gray-500">
                ({filteredCategories.length})
              </span>
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search categories..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <Loading sizeFactor={0.4} label="Loading categories" />
          ) : filteredCategories.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <Tag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No categories found</p>
              <p className="text-sm">Add your first category to get started</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="overflow-x-auto hidden md:block">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Image</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Subcategories</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Products</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">SEO</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCategories.map(category => (
                      <tr key={category._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                            {category.image ? (
                              <Image
                                src={getImageUrl(category.image)}
                                alt={category.name}
                                width={48}
                                height={48}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Tag className="w-5 h-5 text-gray-300" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-gray-900">{category.name}</p>
                          <p className="text-xs text-gray-400">/{category.slug}</p>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-sm text-gray-600">
                            {category.subcategories?.length || 0}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant="secondary">{category.productCount || 0}</Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div className={`w-2 h-2 rounded-full ${category.metaTitle ? 'bg-green-500' : 'bg-gray-300'}`} />
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => openDelete(category)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {filteredCategories.map(category => (
                  <Card key={category._id} className="overflow-hidden">
                    <div className="h-28 bg-gray-100 relative">
                      {category.image ? (
                        <Image src={getImageUrl(category.image)} alt={category.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Tag className="w-10 h-10 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{category.name}</p>
                          <p className="text-xs text-gray-400">/{category.slug}</p>
                        </div>
                        <Badge variant="secondary">{category.productCount || 0} products</Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(category)}>
                          <Edit className="w-4 h-4 mr-1" /> Edit
                        </Button>
                        <Button variant="destructive" size="sm" className="flex-1" onClick={() => openDelete(category)}>
                          <Trash2 className="w-4 h-4 mr-1" /> Delete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Edit/Create Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Category' : 'New Category'}</DialogTitle>
            <DialogDescription>
              {editingCategory ? 'Update category details and SEO settings' : 'Create a new product category'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Image */}
            <div className="space-y-2">
              <Label>Category Image</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg overflow-hidden h-36 relative">
                {imagePreview ? (
                  <>
                    <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(''); }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50">
                    <Upload className="w-6 h-6 text-gray-400 mb-1" />
                    <span className="text-sm text-gray-500">Upload image</span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                )}
              </div>
              {imagePreview && (
                <label className="text-sm text-brand cursor-pointer hover:underline flex items-center gap-1">
                  <Upload className="w-3 h-3" /> Replace image
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>

            {/* Name + Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" value={formData.name} onChange={e => handleChange('name', e.target.value)} placeholder="Indoor Lighting" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" value={formData.slug} onChange={e => handleChange('slug', e.target.value)} placeholder="indoor-lighting" />
                <p className="text-xs text-gray-400">/category/{formData.slug || 'your-slug'}</p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={2} value={formData.description} onChange={e => handleChange('description', e.target.value)} placeholder="Brief category description" />
            </div>

            {/* Subcategories */}
            <div className="space-y-2">
              <Label>Subcategories</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add subcategory (e.g. Downlights)"
                  value={subcategoryInput}
                  onChange={e => setSubcategoryInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSubcategory(); } }}
                />
                <Button type="button" onClick={addSubcategory} variant="outline">Add</Button>
              </div>
              {subcategories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {subcategories.map(sub => {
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
                      <span key={sub} className={`inline-flex items-center gap-1.5 px-2.5 py-1 border rounded-full text-sm ${wasRenamed ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-brand-tint border-brand-border text-brand-strong'}`}>
                        {sub}
                        {wasRenamed && <span className="text-xs text-amber-500 italic">renamed</span>}
                        {count > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-xs text-amber-600">
                            <AlertTriangle className="w-3 h-3" />{count}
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
              {Object.values(subcategoryUsage).some(v => v > 0) && (
                <p className="text-xs text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Number = products using that subcategory. Removing cascades to those products. Renaming updates all those products.
                </p>
              )}
            </div>

            {/* SEO */}
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-semibold text-gray-700">SEO Meta Overrides <span className="font-normal text-gray-400">(optional)</span></p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Meta Title</Label>
                  <Input value={formData.metaTitle} onChange={e => { if (e.target.value.length <= 70) handleChange('metaTitle', e.target.value); }} placeholder={`${formData.name || 'Category'} | Axion Lights`} maxLength={70} />
                  <p className="text-xs text-gray-400">{formData.metaTitle.length}/70</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Meta Keywords</Label>
                  <Input value={formData.metaKeywords} onChange={e => handleChange('metaKeywords', e.target.value)} placeholder="led lights, indoor lighting..." />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Meta Description</Label>
                <Textarea rows={2} value={formData.metaDescription} onChange={e => { if (e.target.value.length <= 160) handleChange('metaDescription', e.target.value); }} placeholder="Custom meta description..." maxLength={160} />
                <p className="text-xs text-gray-400">{formData.metaDescription.length}/160</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !formData.name.trim()} className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90">
              {saving ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Saving…</> : editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{categoryToDelete?.name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleDelete(false)} disabled={deleteLoading}>
              {deleteLoading ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Deleting…</> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
