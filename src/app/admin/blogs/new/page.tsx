'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loading from '@/loading';
import { CreateActions, CreatePage } from '@/components/admin/CreatePage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { isStaff } from '@/lib/roles';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TiptapEditor } from '@/components/ui/tiptap-editor';
import { X, CloudUpload, CheckCircle, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import RelatedBlogSelector, { BlogOption } from '@/components/admin/RelatedBlogSelector';

export default function NewBlogPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loadingState, setLoadingState] = useState(false);
  const [customCategory, setCustomCategory] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    description: '',
    category: '',
    metaTitle: '',
    metaDescription: '',
  });
  const [tags, setTags] = useState<{ text: string; link: string }[]>([]);
  const [newTag, setNewTag] = useState({ text: '', link: '' });
  const [markdownContent, setMarkdownContent] = useState('');
  const [coverImage, setCoverImage] = useState<string>('');
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<string[]>([]);
  const [allBlogs, setAllBlogs] = useState<BlogOption[]>([]);
  const tiptapRef = useRef<{ processContentOnSubmit?: () => Promise<string> }>(null);

  // Dialog states
  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
  });

  // 1) Auth check — keep above any early returns
  useEffect(() => {
    if (loading) return;
    if (isStaff(user?.role)) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      router.replace('/');
    }
  }, [loading, user, router]);

  // 2) Clean up object URLs — also above any early returns
  useEffect(() => {
    const currentCoverImage = coverImage;
    return () => {
      if (currentCoverImage && currentCoverImage.startsWith('blob:')) {
        URL.revokeObjectURL(currentCoverImage);
      }
    };
  }, [coverImage]);

  // 3) Load all published blogs for the related-blog selector (title + slug + image only)
  useEffect(() => {
    fetch('/api/blogs?limit=200')
      .then((r) => r.json())
      .then((result) => {
        if (result.success) {
          setAllBlogs(
            (result.data as BlogOption[]).map((b) => ({
              slug: b.slug,
              title: b.title,
              image: b.image,
              description: b.description,
            }))
          );
        }
      })
      .catch(() => {}); // non-critical
  }, []);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      // Auto-generate slug from title
      if (field === 'title' && typeof value === 'string') {
        next.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      }
      return next;
    });
  };

  const showDialog = (
    type: 'success' | 'error' | 'info',
    title: string,
    message: string,
    onConfirm?: () => void,
  ) => {
    setDialogState({
      isOpen: true,
      type,
      title,
      message,
      onConfirm,
    });
  };

  const closeDialog = () => {
    setDialogState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith('image/')) {
        showDialog('error', 'Invalid File', 'Please select a valid image file (JPEG, PNG, WebP, etc.)');
        return;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        showDialog('error', 'File Too Large', 'Image size should be less than 5MB');
        return;
      }

      // Revoke previous object URL if exists
      if (coverImage && coverImage.startsWith('blob:')) {
        URL.revokeObjectURL(coverImage);
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setCoverImage(previewUrl);
      setCoverImageFile(file);

      showDialog('success', 'Upload Successful', 'Cover image uploaded successfully!');
      e.target.value = '';
    } catch (error) {
      console.error('Error handling cover image upload:', error);
      showDialog('error', 'Upload Error', 'An error occurred while processing the image');
    }
  };

  const removeCoverImage = () => {
    try {
      if (coverImage && coverImage.startsWith('blob:')) {
        URL.revokeObjectURL(coverImage);
      }
      setCoverImage('');
      setCoverImageFile(null);
    } catch (error) {
      console.error('Error removing cover image:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingState(true);

    try {
      const formDataToSend = new FormData();

      // Add form fields
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, String(value));
      });

      formDataToSend.set('published', 'true');

      // Add tags as JSON
      if (tags.length > 0) {
        formDataToSend.append('tags', JSON.stringify(tags));
      }

      // Add related blogs as JSON array of slugs
      formDataToSend.append('relatedBlogs', JSON.stringify(relatedBlogs));

      if (markdownContent) {
        formDataToSend.append('markdown', markdownContent);
      }

      formDataToSend.append('author', user?.name || '');

      // Upload cover image if exists
      if (coverImageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append('file', coverImageFile);
        const uploadResponse = await fetch('/api/upload', { method: 'POST', body: uploadFormData });

        if (uploadResponse.ok) {
          const uploadResult = await uploadResponse.json();
          formDataToSend.append('image', uploadResult.url);
        } else {
          const errorResult = await uploadResponse.json();
          throw new Error(`Image upload failed: ${errorResult.error || 'Unknown error'}`);
        }
      }

      // Process editor content and upload images
      let processedContent = formData.content;
      if (tiptapRef.current?.processContentOnSubmit) {
        processedContent = await tiptapRef.current.processContentOnSubmit();
        formDataToSend.set('content', processedContent);
      }

      const result = await api.blogs.create(formDataToSend);

      if (result.success) {
        if (coverImage && coverImage.startsWith('blob:')) {
          URL.revokeObjectURL(coverImage);
        }

        showDialog(
          'success',
          'Blog Published Successfully',
          'Your blog post has been created and published successfully!',
          () => router.push('/dashboard?tab=blogs'),
        );
      }
    } catch (error) {
      console.error('Error creating blog post:', error);
      showDialog(
        'error',
        'Publication Failed',
        'There was an error creating your blog post. Please try again.',
      );
    } finally {
      setLoadingState(false);
    }
  };

  // Early return comes AFTER all hooks
  if (loading || !isAuthorized) {
    return <Loading sizeFactor={0.45} />;
  }

  return (
    <>
      <CreatePage title="Create blog post" backLabel="Blogs" backHref="/dashboard?tab=blogs">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Post details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                    Title
                  </Label>
                  <Input
                    id="title"
                    required
                    placeholder="Enter blog title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug" className="text-sm font-medium text-gray-700">
                    URL slug (optional)
                  </Label>
                  <Input
                    id="slug"
                    placeholder="blog-post-slug"
                    value={formData.slug}
                    onChange={(e) => handleInputChange('slug', e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Description
                </Label>
                <Textarea
                  id="description"
                  rows={3}
                  placeholder="Brief description of the blog post"
                  value={formData.description}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 300) {
                      handleInputChange('description', value);
                    }
                  }}
                  className="w-full"
                  maxLength={300}
                />
                <p className="text-xs text-muted-foreground">{formData.description.length}/300 characters</p>
              </div>

              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={customCategory ? '__custom__' : formData.category || '__none__'}
                    onValueChange={(value) => {
                      setCustomCategory(value === '__custom__');
                      handleInputChange('category', value === '__custom__' || value === '__none__' ? '' : value);
                    }}
                  >
                    <SelectTrigger id="category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">No category</SelectItem>
                      <SelectItem value="lighting-design">Lighting Design</SelectItem>
                      <SelectItem value="interior-lighting">Interior Lighting</SelectItem>
                      <SelectItem value="outdoor-lighting">Outdoor Lighting</SelectItem>
                      <SelectItem value="commercial-lighting">Commercial Lighting</SelectItem>
                      <SelectItem value="residential-lighting">Residential Lighting</SelectItem>
                      <SelectItem value="smart-lighting">Smart Lighting</SelectItem>
                      <SelectItem value="led-technology">LED Technology</SelectItem>
                      <SelectItem value="energy-efficiency">Energy Efficiency</SelectItem>
                      <SelectItem value="lighting-trends">Lighting Trends</SelectItem>
                      <SelectItem value="installation-tips">Installation Tips</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="case-studies">Case Studies</SelectItem>
                      <SelectItem value="__custom__">Custom category</SelectItem>
                    </SelectContent>
                  </Select>
                  {customCategory && (
                    <div className="space-y-2">
                      <Label htmlFor="custom-category">Custom category name</Label>
                      <Input
                        id="custom-category"
                        value={formData.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tag-text" className="text-sm font-medium text-gray-700">
                    Tags
                  </Label>

                  {/* Tag Input Fields */}
                  <div className="space-y-3">
                    <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                      <Input
                        id="tag-text"
                        placeholder="Tag text"
                        value={newTag.text}
                        onChange={(e) => setNewTag({ ...newTag, text: e.target.value })}
                        className="flex-1"
                      />
                      <Input
                        aria-label="Tag link"
                        placeholder="Link URL"
                        value={newTag.link}
                        onChange={(e) => setNewTag({ ...newTag, link: e.target.value })}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        onClick={() => {
                          if (newTag.text && newTag.link) {
                            setTags([...tags, newTag]);
                            setNewTag({ text: '', link: '' });
                          }
                        }}
                        variant="outline"
                        disabled={!newTag.text.trim() || !newTag.link.trim()}
                      >
                        Add
                      </Button>
                    </div>

                    {/* Display Added Tags */}
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
                        {tags.map((tag, index) => (
                          <div
                            key={index}
                            className="inline-flex max-w-full items-center gap-2 px-3 py-1 bg-brand-tint text-brand-strong rounded-full text-sm border border-brand-border"
                          >
                            <span>#{tag.text}</span>
                            <span className="min-w-0 truncate text-xs text-brand" title={tag.link}>{tag.link}</span>
                            <button
                              type="button"
                              aria-label={`Remove tag ${tag.text}`}
                              onClick={() => setTags(tags.filter((_, i) => i !== index))}
                              className="hover:text-brand-ink"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Link tags to a product, category, or external page.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader><CardTitle>Article</CardTitle></CardHeader>
            <CardContent>
              <TiptapEditor
                ref={tiptapRef}
                content={formData.content}
                onChange={(content) => handleInputChange('content', content)}
                onMarkdownChange={setMarkdownContent}
                placeholder="Write your blog content here..."
              />
            </CardContent>
          </Card>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Cover image</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center bg-muted hover:border-brand-border hover:bg-brand-tint focus-within:ring-2 focus-within:ring-brand transition-colors">
                  {coverImage ? (
                    <div className="relative">
                      <Image
                        src={coverImage}
                        alt="Cover image"
                        width={300}
                        height={200}
                        className="mx-auto rounded-lg object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={removeCoverImage}
                        className="absolute top-2 right-2"
                        aria-label="Remove cover image"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <CloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-sm font-medium">Choose a cover image</p>
                      <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or WebP up to 5 MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverImageUpload}
                        aria-label="Choose a cover image"
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">Recommended size: 1200 × 600 pixels.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Related posts <span className="text-sm font-normal text-muted-foreground">(up to 3)</span></CardTitle></CardHeader>
              <CardContent>
                <RelatedBlogSelector
                  allBlogs={allBlogs}
                  currentSlug={formData.slug || undefined}
                  selected={relatedBlogs}
                  onChange={setRelatedBlogs}
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Search appearance <span className="text-sm font-normal text-muted-foreground">(optional)</span></CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="metaTitle" className="text-sm font-medium text-gray-700">
                    Meta Title
                  </Label>
                  <Input
                    id="metaTitle"
                    placeholder={formData.title ? `${formData.title} | Axion Lights` : 'Custom SEO title...'}
                    value={formData.metaTitle}
                    onChange={(e) => {
                      if (e.target.value.length <= 70) {
                        handleInputChange('metaTitle', e.target.value);
                      }
                    }}
                    className="w-full"
                    maxLength={70}
                  />
                  <p className="text-xs text-gray-500">{formData.metaTitle.length}/70 — leave blank to use title + brand name</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metaDescription" className="text-sm font-medium text-gray-700">
                    Meta Description
                  </Label>
                  <Input
                    id="metaDescription"
                    placeholder="Custom meta description for search engines..."
                    value={formData.metaDescription}
                    onChange={(e) => {
                      if (e.target.value.length <= 160) {
                        handleInputChange('metaDescription', e.target.value);
                      }
                    }}
                    className="w-full"
                    maxLength={160}
                  />
                  <p className="text-xs text-gray-500">{formData.metaDescription.length}/160 — leave blank to use the description field</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <CreateActions cancelHref="/dashboard?tab=blogs" label="Publish post" pending={loadingState} pendingLabel="Publishing…" disabled={!formData.title || !formData.content} />
        </form>
      </CreatePage>

      {/* Dialog Component */}
      <Dialog open={dialogState.isOpen} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {dialogState.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
              {dialogState.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600" />}
              {dialogState.type === 'info' && <AlertCircle className="w-5 h-5 text-brand" />}
              {dialogState.title}
            </DialogTitle>
            <DialogDescription className="whitespace-pre-line">
              {dialogState.message}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            {dialogState.onConfirm ? (
              <>
                <Button variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    dialogState.onConfirm?.();
                    closeDialog();
                  }}
                  className={dialogState.type === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  Continue
                </Button>
              </>
            ) : (
              <Button onClick={closeDialog}>OK</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}