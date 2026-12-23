'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2, Tag } from 'lucide-react';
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
  productCount?: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export default function AdminCategoriesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [fetching, setFetching] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user?.role !== 'admin') {
      router.replace('/');
    }
  }, [loading, user, router]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setFetching(true);
    try {
      const res = await fetch('/api/categories');
      const result = await res.json();
      if (result.success) {
        setCategories(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setFetching(false);
    }
  };

  const handleDelete = async (category: Category) => {
    setDeletingId(category._id);
    try {
      // First attempt — will return 409 if products exist
      const res = await fetch(`/api/categories/${category._id}`, {
        method: 'DELETE',
      });
      const result = await res.json();

      if (result.requiresForce) {
        // Ask for confirmation with product count
        const confirmed = confirm(
          `"${category.name}" is used by ${result.productsCount} product${result.productsCount === 1 ? '' : 's'}.\n\nDeleting will:\n• Remove the category from all those products\n• Remove all subcategories of this category from those products\n\nThis cannot be undone. Continue?`
        );
        if (!confirmed) {
          setDeletingId(null);
          return;
        }

        // Force delete
        const forceRes = await fetch(`/api/categories/${category._id}?force=true`, {
          method: 'DELETE',
        });
        const forceResult = await forceRes.json();
        if (forceResult.success) {
          setCategories((prev) => prev.filter((c) => c._id !== category._id));
          toast.success(forceResult.message);
        } else {
          toast.error(forceResult.error || 'Failed to delete');
        }
      } else if (result.success) {
        setCategories((prev) => prev.filter((c) => c._id !== category._id));
        toast.success(`"${category.name}" deleted`);
      } else {
        toast.error(result.error || 'Failed to delete');
      }
    } catch {
      toast.error('Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <Loading />;
  if (!user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
            <p className="text-gray-600 mt-1">Manage product categories and their SEO settings</p>
          </div>
          <Button
            onClick={() => router.push('/category/new')}
            className="bg-brand hover:bg-brand-strong w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Category
          </Button>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* List */}
        {fetching ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Tag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery ? 'Try adjusting your search' : 'Get started by creating your first category'}
              </p>
              {!searchQuery && (
                <Button onClick={() => router.push('/category/new')} className="bg-brand hover:bg-brand-strong">
                  <Plus className="w-4 h-4 mr-2" />
                  New Category
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((category) => (
              <Card key={category._id} className="overflow-hidden">
                {/* Image */}
                <div className="relative h-36 bg-gray-100">
                  {category.image ? (
                    <Image
                      src={getImageUrl(category.image)}
                      alt={category.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Tag className="w-10 h-10 text-gray-300" />
                    </div>
                  )}
                </div>

                <CardContent className="p-4 space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-900">{category.name}</h3>
                      {category.productCount !== undefined && (
                        <Badge variant="secondary" className="shrink-0">
                          {category.productCount} products
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">/{category.slug}</p>
                    {category.description && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{category.description}</p>
                    )}
                  </div>

                  {/* SEO indicator */}
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${category.metaTitle ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="text-xs text-gray-500">
                      {category.metaTitle ? 'SEO configured' : 'No SEO meta set'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => router.push(`/admin/categories/${category._id}/edit`)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={deletingId === category._id}
                      onClick={() => handleDelete(category)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Summary */}
        {!fetching && filtered.length > 0 && (
          <Card className="mt-6">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-gray-500">
                {filtered.length} {filtered.length === 1 ? 'category' : 'categories'} —{' '}
                {categories.filter((c) => c.metaTitle).length} with SEO configured
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
