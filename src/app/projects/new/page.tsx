'use client';

import Loading from '@/loading';
import { CreateActions, CreatePage } from '@/components/admin/CreatePage';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { isProjectApplication, PROJECT_APPLICATIONS } from '@/lib/projectApplications';
import Image from 'next/image';
import { Upload, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { isStaff } from '@/lib/roles';
import ProjectProductSelector from '@/components/admin/ProjectProductSelector';
import RelatedProjectSelector, { ProjectOption } from '@/components/admin/RelatedProjectSelector';

export default function NewProjectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [productTitles, setProductTitles] = useState<Record<string, string>>({});
  const [relatedProjects, setRelatedProjects] = useState<string[]>([]);
  const [allProjects, setAllProjects] = useState<ProjectOption[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    overview: '',
    content: '',
    keyFeatures: '',
    technicalSpecs: {
      projectType: '',
      location: '',
      completion: '',
      duration: '',
      team: '',
    },
    clientTestimonial: {
      text: '',
      author: '',
    },
    application: '',
    style: '',
    location: '',
    date: new Date().toISOString().split('T')[0], // Set today's date automatically
    images: [],
    metaTitle: '',
    metaDescription: '',
  });

  // Load all projects for the related-project selector (lightweight)
  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((result) => {
        if (result.success) {
          setAllProjects(
            (result.data as ProjectOption[]).map((p) => ({
              slug: p.slug,
              title: p.title,
              images: p.images,
              overview: p.overview,
              application: p.application,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  // Check admin access after initial render
  useEffect(() => {
    if (loading) return;
    if (isStaff(user?.role)) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      router.replace('/');
    }
  }, [loading, user, router]);

  const handleMultipleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0) return;

      const files = Array.from(e.target.files);
      const validFiles: File[] = [];
      const newPreviewUrls: string[] = [];
      const maxSize = 5 * 1024 * 1024; // 5MB

      files.forEach((file) => {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          console.error(`Skipped ${file.name}: Not an image file`);
          return;
        }

        // Validate file size
        if (file.size > maxSize) {
          console.error(`Skipped ${file.name}: File is too large (max 5MB)`);
          return;
        }

        validFiles.push(file);
        newPreviewUrls.push(URL.createObjectURL(file));
      });

      if (validFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...validFiles]);
        setPreviewUrls((prev) => [...prev, ...newPreviewUrls]);
      }

      // Reset input to allow selecting the same file again
      e.target.value = '';
    } catch (error) {
      console.error('Error handling image upload:', error);
      toast.error('An error occurred while processing the images');
    }
  };

  const removeImage = (index: number) => {
    try {
      // Revoke object URL to prevent memory leaks
      if (previewUrls[index]) {
        URL.revokeObjectURL(previewUrls[index]);
      }

      // Create new arrays without the removed item
      const newFiles = [...selectedFiles];
      const newPreviews = [...previewUrls];
      newFiles.splice(index, 1);
      newPreviews.splice(index, 1);

      // Update state
      setSelectedFiles(newFiles);
      setPreviewUrls(newPreviews);
    } catch (error) {
      console.error('Error removing image:', error);
      toast.error('Failed to remove image');
    }
  };

  const clearAllImages = () => {
    try {
      // Revoke all object URLs to prevent memory leaks
      previewUrls.forEach((url) => {
        if (url) {
          URL.revokeObjectURL(url);
        }
      });
      setSelectedFiles([]);
      setPreviewUrls([]);
    } catch (error) {
      console.error('Error clearing images:', error);
      toast.error('Failed to clear images');
    }
  };

  // Clean up object URLs when component unmounts or previewUrls changes
  useEffect(() => {
    const currentPreviewUrls = [...previewUrls];
    return () => {
      currentPreviewUrls.forEach((url) => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [previewUrls]);

  const uploadImages = async (files: File[]): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    for (const file of files) {
      try {
        if (!file) continue;

        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
            errorData.error ||
            `Failed to upload ${file.name}: ${response.statusText}`
          );
        }

        const data = await response.json();
        if (!data.url) {
          throw new Error(`No URL returned for ${file.name}`);
        }

        uploadedUrls.push(data.url);
      } catch (error) {
        console.error(`Error uploading ${file?.name || 'file'}:`, error);
        throw new Error(
          `Failed to upload ${file?.name || 'file'}: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProjectApplication(formData.application)) {
      toast.error('Select an application.');
      return;
    }
    setIsLoading(true);

    const promise = async () => {
      let uploadedImageUrls: string[] = [];

      if (selectedFiles.length > 0) {
        uploadedImageUrls = await uploadImages(selectedFiles);
      }

      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          images: uploadedImageUrls,
          date: formData.date,
          relatedProjects,
          productIds,
          productTitles: Object.fromEntries(productIds.map((id) => [id, productTitles[id] ?? ''])),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create project');
      }

      // Cleanup object URLs
      previewUrls.forEach((url) => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });

      return response.json();
    };

    toast.promise(promise(), {
      loading: 'Creating project...',
      success: () => {
        router.push('/dashboard?tab=projects');
        return 'Project created successfully!';
      },
      error: (error) => {
        return error.message || 'Failed to create project';
      },
      finally: () => {
        setIsLoading(false);
      },
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (loading || !isAuthorized) {
    return <Loading sizeFactor={0.45} />;
  }

  return (
    <CreatePage title="Create project" backLabel="Projects" backHref="/dashboard?tab=projects">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Project details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Project Title
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Enter project title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="overview">
                  Overview
                </Label>
                <Textarea
                  id="overview"
                  name="overview"
                  value={formData.overview}
                  onChange={handleChange}
                  required
                  placeholder="Project overview (required)"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">
                  Content
                </Label>
                <Textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Detailed project content"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="keyFeatures">
                  Key Features
                </Label>
                <Textarea
                  id="keyFeatures"
                  name="keyFeatures"
                  value={formData.keyFeatures}
                  onChange={handleChange}
                  placeholder="List the key features of this project, type a new line for new bullet point"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="application">
                  Application
                </Label>
                <Select
                  value={formData.application}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, application: value }))}
                >
                  <SelectTrigger id="application" className="w-full">
                    <SelectValue placeholder="Select an application (required)" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_APPLICATIONS.map((application) => (
                      <SelectItem key={application} value={application}>
                        {application}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="style">
                  Style
                </Label>
                <Input
                  id="style"
                  name="style"
                  value={formData.style}
                  onChange={handleChange}
                  required
                  placeholder="Modern, Classic, etc."
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Project images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Multiple Image Upload */}
              <div className="space-y-4">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-muted hover:border-brand-border hover:bg-brand-tint focus-within:ring-2 focus-within:ring-brand transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> multiple images
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, JPEG up to 5MB each</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultipleImageUpload}
                    className="sr-only"
                    aria-label="Choose project images"
                  />
                </label>

                {/* Action Buttons */}
                {selectedFiles.length > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      {selectedFiles.length} image{selectedFiles.length !== 1 ? 's' : ''} selected
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={clearAllImages}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Clear All
                    </Button>
                  </div>
                )}
              </div>

              {/* Image Previews */}
              {previewUrls.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-700">Image Previews</h4>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {previewUrls.map((url, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-gray-100 rounded-lg border-2 border-gray-200 overflow-hidden">
                          <Image
                            src={url}
                            alt={`Preview ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeImage(index)}
                            aria-label={`Remove image ${index + 1}`}
                            className="absolute top-2 right-2"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {selectedFiles[index]?.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Technical specifications Section */}
        <Card>
          <CardHeader>
            <CardTitle>Technical specifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="projectType" className="py-2">
                  Project Type
                </Label>
                <Select
                  value={formData.technicalSpecs.projectType}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      technicalSpecs: { ...prev.technicalSpecs, projectType: value },
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Residential - Luxury Villa">Residential - Luxury Villa</SelectItem>
                    <SelectItem value="Residential - Apartment">Residential - Apartment</SelectItem>
                    <SelectItem value="Residential - Townhouse">Residential - Townhouse</SelectItem>
                    <SelectItem value="Commercial - Office Building">Commercial - Office Building</SelectItem>
                    <SelectItem value="Commercial - Retail Store">Commercial - Retail Store</SelectItem>
                    <SelectItem value="Commercial - Restaurant">Commercial - Restaurant</SelectItem>
                    <SelectItem value="Commercial - Hotel">Commercial - Hotel</SelectItem>
                    <SelectItem value="Industrial - Warehouse">Industrial - Warehouse</SelectItem>
                    <SelectItem value="Industrial - Factory">Industrial - Factory</SelectItem>
                    <SelectItem value="Outdoor - Landscape Lighting">Outdoor - Landscape Lighting</SelectItem>
                    <SelectItem value="Outdoor - Street Lighting">Outdoor - Street Lighting</SelectItem>
                    <SelectItem value="Outdoor - Architectural Facade">Outdoor - Architectural Facade</SelectItem>
                    <SelectItem value="Entertainment - Theater">Entertainment - Theater</SelectItem>
                    <SelectItem value="Entertainment - Concert Hall">Entertainment - Concert Hall</SelectItem>
                    <SelectItem value="Healthcare - Hospital">Healthcare - Hospital</SelectItem>
                    <SelectItem value="Healthcare - Clinic">Healthcare - Clinic</SelectItem>
                    <SelectItem value="Educational - School">Educational - School</SelectItem>
                    <SelectItem value="Educational - University">Educational - University</SelectItem>
                    <SelectItem value="Religious - Mosque">Religious - Mosque</SelectItem>
                    <SelectItem value="Religious - Church">Religious - Church</SelectItem>
                    <SelectItem value="Sports - Stadium">Sports - Stadium</SelectItem>
                    <SelectItem value="Sports - Gym">Sports - Gym</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="location" className="py-2">
                  Location
                </Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      location: e.target.value,
                    }))
                  }
                  placeholder="Islamabad, Pakistan"
                />
              </div>
              <div>
                <Label htmlFor="completion" className="py-2">
                  Completion Date
                </Label>
                <Input
                  id="completion"
                  name="completion"
                  value={formData.technicalSpecs.completion}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      technicalSpecs: { ...prev.technicalSpecs, completion: e.target.value },
                    }))
                  }
                  placeholder="July 2025"
                />
              </div>
              <div>
                <Label htmlFor="duration" className="py-2">
                  Duration
                </Label>
                <Input
                  id="duration"
                  name="duration"
                  value={formData.technicalSpecs.duration}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      technicalSpecs: { ...prev.technicalSpecs, duration: e.target.value },
                    }))
                  }
                  placeholder="6 Months"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="team" className="py-2">
                  Team
                </Label>
                <Input
                  id="team"
                  name="team"
                  value={formData.technicalSpecs.team}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      technicalSpecs: { ...prev.technicalSpecs, team: e.target.value },
                    }))
                  }
                  placeholder="5 Lighting Designers, 3 Engineers"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client Testimonial Section */}
        <Card>
          <CardHeader>
            <CardTitle>Client testimonial</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="testimonialText" className="py-2">
                Testimonial
              </Label>
              <Textarea
                id="testimonialText"
                name="testimonialText"
                value={formData.clientTestimonial.text}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    clientTestimonial: { ...prev.clientTestimonial, text: e.target.value },
                  }))
                }
                placeholder="Enter client testimonial..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="testimonialAuthor" className="py-2">
                Client Name & Title
              </Label>
              <Input
                id="testimonialAuthor"
                name="testimonialAuthor"
                value={formData.clientTestimonial.author}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    clientTestimonial: { ...prev.clientTestimonial, author: e.target.value },
                  }))
                }
                placeholder="Mr. Ahmed Khan, Villa Owner"
              />
            </div>
          </CardContent>
        </Card>

        {/* Search appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Search appearance <span className="text-sm font-normal text-gray-500">(optional)</span></CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="metaTitle" className="py-2">Meta Title</Label>
                <Input
                  id="metaTitle"
                  placeholder={formData.title ? `${formData.title} | Axion Lights` : 'Custom SEO title...'}
                  value={formData.metaTitle}
                  onChange={(e) => {
                    if (e.target.value.length <= 70) {
                      setFormData((prev) => ({ ...prev, metaTitle: e.target.value }));
                    }
                  }}
                  maxLength={70}
                />
                <p className="text-xs text-gray-500">{formData.metaTitle.length}/70 — leave blank to use title + brand name</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="metaDescription" className="py-2">Meta Description</Label>
                <Input
                  id="metaDescription"
                  placeholder="Custom meta description for search engines..."
                  value={formData.metaDescription}
                  onChange={(e) => {
                    if (e.target.value.length <= 160) {
                      setFormData((prev) => ({ ...prev, metaDescription: e.target.value }));
                    }
                  }}
                  maxLength={160}
                />
                <p className="text-xs text-gray-500">{formData.metaDescription.length}/160 — leave blank to use the overview field</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Related Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Related projects <span className="text-sm font-normal text-gray-500">(optional — max 3)</span></CardTitle>
          </CardHeader>
          <CardContent>
            <RelatedProjectSelector
              allProjects={allProjects}
              currentSlug={undefined}
              selected={relatedProjects}
              onChange={setRelatedProjects}
            />
          </CardContent>
        </Card>

        <ProjectProductSelector selected={productIds} onChange={setProductIds} titles={productTitles} onTitlesChange={setProductTitles} />

        <CreateActions cancelHref="/dashboard?tab=projects" label="Create project" pending={isLoading} pendingLabel="Creating…" />
      </form>
    </CreatePage>
  );
}
