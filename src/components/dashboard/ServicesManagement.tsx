'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { toast } from 'sonner';
import { ArrowLeft, Copy, Edit, Eye, Plus, Search, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loading from '@/loading';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { defaultServices, slugifyServiceName, type ServiceItem } from '@/lib/services';
import type { ServiceSection, ServiceStandard } from '@/lib/services';
import ServiceSectionBuilder from '@/components/admin/ServiceSectionBuilder';
import ServiceLivePreview from '@/components/admin/ServiceLivePreview';
import ServiceSettingsEditor from '@/components/admin/ServiceSettingsEditor';

type ProjectOption = {
  slug: string;
  title: string;
  application?: string;
  images?: string[];
};

type ProductOption = { slug: string; name: string; image?: string; price?: number };
type SharedSettings = {
  standards: ServiceStandard[];
  whyChooseUs: { title: string; text: string }[];
  icons: { name: string; svg: string }[];
};

const defaultSectionHeadings: Record<ServiceSection['type'], string> = {
  hero: 'Hero',
  description: 'Overview',
  standards: 'Standards',
  designGuide: 'Design Guide',
  process: 'Process',
  deliverables: 'Deliverables',
  specifications: 'Specifications',
  whyChooseUs: 'Why Choose Us',
  teamQuote: 'Team Quote',
  gallery: 'Styles and Gallery',
  projects: 'Related Projects',
  relatedProducts: 'Related Products',
  faqs: 'Frequently Asked Questions',
  cta: 'Ready to Get Started?',
  custom: 'Custom',
};

function initialSections(service?: ServiceItem): ServiceSection[] {
  const types: ServiceSection['type'][] = [
    'hero', 'description', 'standards', 'designGuide', 'process', 'deliverables',
    'specifications', 'whyChooseUs', 'teamQuote', 'gallery', 'projects', 'relatedProducts', 'faqs', 'cta',
  ];
  const sections: ServiceSection[] = types.map((type, index) => ({
    id: `default-${type}-${index}`,
    type,
    heading: service?.name ? `${service.name} ${defaultSectionHeadings[type]}` : defaultSectionHeadings[type],
    visible: type === 'hero' || type === 'description' || type === 'standards' || type === 'whyChooseUs' || type === 'cta'
      || (type === 'process' && Boolean(service?.process.length))
      || (type === 'deliverables' && Boolean(service?.deliverables?.length || service?.highlights.length))
      || (type === 'projects' && Boolean(service?.relatedProjects?.length))
      || (type === 'faqs' && Boolean(service?.faqs?.length)),
    data: type === 'description'
      ? { text: service?.description || '' }
      : type === 'process'
        ? { items: service?.process.map((step) => ({ title: step.title, text: step.description })) || [] }
        : type === 'deliverables'
          ? { points: service?.deliverables?.length ? service.deliverables : service?.highlights || [] }
          : type === 'projects'
            ? { selectedSlugs: service?.relatedProjects || [] }
            : type === 'faqs'
              ? { items: service?.faqs?.map((faq) => ({ title: faq.question, text: faq.answer })) || [] }
              : {},
  }));
  if (service?.customSections?.length) {
    for (const [index, section] of service.customSections.entries()) {
      sections.push({
        id: `legacy-custom-${index}`,
        type: 'custom',
        heading: section.heading,
        visible: true,
        data: { text: section.points.join('\n') },
      });
    }
  }
  return sections;
}

type ServiceForm = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  cardImage: string;
  mainImage: string;
  mobileImage: string;
  mainHeading: string;
  whatsappMessage: string;
  status: 'draft' | 'published';
  menuOrder: number;
  seoTitle: string;
  metaDescription: string;
  socialImage: string;
  ctaLabel: string;
  whatsIncluded: string[];
  deliverables: string[];
  targetSpaces: string[];
  customSections: { heading: string; points: string[] }[];
  process: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  relatedProjects: string[];
  sections: ServiceSection[];
  standardsOverride: ServiceStandard[] | null;
  whyChooseUsOverride: { title: string; text: string }[] | null;
};

const emptyForm: ServiceForm = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  image: '',
  imageAlt: '',
  cardImage: '',
  mainImage: '',
  mobileImage: '',
  mainHeading: '',
  whatsappMessage: '',
  status: 'draft',
  menuOrder: 120,
  seoTitle: '',
  metaDescription: '',
  socialImage: '',
  ctaLabel: 'Request a quote',
  whatsIncluded: [],
  deliverables: [],
  targetSpaces: [],
  customSections: [],
  process: [],
  faqs: [],
  relatedProjects: [],
  sections: initialSections(),
  standardsOverride: null,
  whyChooseUsOverride: null,
};

function toForm(service?: ServiceItem | null): ServiceForm {
  if (!service) return { ...emptyForm };
  return {
    name: service.name || '',
    slug: service.slug || '',
    shortDescription: service.shortDescription || '',
    description: service.description || '',
    image: service.image || '',
    imageAlt: service.imageAlt || '',
    cardImage: service.cardImage || service.image || '',
    mainImage: service.mainImage || service.image || '',
    mobileImage: service.mobileImage || '',
    mainHeading: service.mainHeading || service.name || '',
    whatsappMessage: service.whatsappMessage || '',
    status: service.status || 'published',
    menuOrder: service.menuOrder ?? 0,
    seoTitle: service.seoTitle || '',
    metaDescription: service.metaDescription || '',
    socialImage: service.socialImage || '',
    ctaLabel: service.ctaLabel || 'Request a quote',
    whatsIncluded: [...(service.whatsIncluded || service.highlights || [])],
    deliverables: [...(service.deliverables || service.highlights || [])],
    targetSpaces: [...(service.targetSpaces || service.idealFor || [])],
    customSections: (service.customSections || []).map((section) => ({
      heading: section.heading,
      points: [...section.points],
    })),
    process: (service.process || []).map((step) => ({ ...step })),
    faqs: (service.faqs || []).map((faq) => ({ ...faq })),
    relatedProjects: [...(service.relatedProjects || [])],
    sections: service.sections?.length ? service.sections : initialSections(service),
    standardsOverride: service.standardsOverride ?? null,
    whyChooseUsOverride: service.whyChooseUsOverride ?? null,
  };
}

function ServiceImageField({
  id,
  label,
  value,
  preview,
  guidance,
  onChange,
  onFile,
  previewAspectClass = 'aspect-[16/7]',
}: {
  id: string;
  label: string;
  value: string;
  preview?: string;
  guidance: string;
  onChange: (value: string) => void;
  onFile: (event: React.ChangeEvent<HTMLInputElement>) => void;
  previewAspectClass?: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{guidance}</p>
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Image URL" />
        <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:bg-muted">
          <Upload className="size-4" /> Upload
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={onFile} />
        </label>
      </div>
      {(preview || value) && (
        <div className={`relative ${previewAspectClass} w-full overflow-hidden rounded-md border bg-muted`}>
          <Image src={preview || value} alt="" fill sizes="600px" className="object-cover" unoptimized />
        </div>
      )}
    </div>
  );
}

export default function ServicesManagement({ editorSlug }: { editorSlug?: string } = {}) {
  const router = useRouter();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [sharedSettings, setSharedSettings] = useState<SharedSettings>({ standards: [], whyChooseUs: [], icons: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [showSharedSettings, setShowSharedSettings] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState<ServiceForm>({ ...emptyForm });
  const [slugEdited, setSlugEdited] = useState(false);
  const [imageFiles, setImageFiles] = useState<Partial<Record<'cardImage' | 'mainImage' | 'mobileImage' | 'socialImage', File>>>({});
  const [imagePreviews, setImagePreviews] = useState<Partial<Record<'cardImage' | 'mainImage' | 'mobileImage' | 'socialImage', string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [servicesRes, projectsRes, productsRes, settingsRes] = await Promise.all([
        fetch('/api/services?includeDrafts=true'),
        fetch('/api/projects'),
        fetch('/api/products?view=card&limit=48'),
        fetch('/api/services/settings'),
      ]);
      const [servicesData, projectsData, productsData, settingsData] = await Promise.all([
        servicesRes.json(), projectsRes.json(), productsRes.json(), settingsRes.json(),
      ]);
      if (servicesData.success) setServices(servicesData.data || []);
      if (projectsData.success) setProjects(projectsData.data || []);
      if (productsData.success) setProducts((productsData.data || []).map((product: { slug: string; name: string; images?: string[]; price?: number }) => ({ slug: product.slug, name: product.name, image: product.images?.[0], price: product.price })));
      if (settingsData.success) setSharedSettings(settingsData.data);
    } catch (error) {
      console.error('Failed to load services data:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const searchProductOptions = async (query: string) => {
    const params = new URLSearchParams({ view: 'card', limit: '48', q: query });
    const response = await fetch(`/api/products?${params.toString()}`);
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Could not search products');
    }
    const matches: ProductOption[] = (result.data || []).map((product: { slug: string; name: string; images?: string[]; price?: number }) => ({
      slug: product.slug,
      name: product.name,
      image: product.images?.[0],
      price: product.price,
    }));
    setProducts((current) => [...new Map([...current, ...matches].map((product) => [product.slug, product])).values()]);
    return matches.map((product) => ({ value: product.slug, label: product.name }));
  };

  useEffect(() => {
    void fetchData();
  }, []);

  useEffect(() => {
    const selectedSlugs = [...new Set(form.sections
      .filter((section) => section.type === 'relatedProducts')
      .flatMap((section) => section.data.selectedSlugs || []))];
    const knownSlugs = new Set(products.map((product) => product.slug));
    const missingSlugs = selectedSlugs.filter((slug) => !knownSlugs.has(slug));
    if (!missingSlugs.length) return;

    let active = true;
    const params = new URLSearchParams({ slugs: missingSlugs.join(',') });
    fetch(`/api/products/by-slugs?${params}`)
      .then((response) => response.json())
      .then((result) => {
        if (!active || !result.success) return;
        setProducts((current) => [...new Map([...current, ...result.data].map((product: ProductOption) => [product.slug, product])).values()]);
      })
      .catch((error) => console.error('Could not load selected service products:', error));

    return () => { active = false; };
  }, [form.sections, products]);

  useEffect(() => {
    if (!editorSlug || editorSlug === 'new' || loading) return;
    const service = services.find((item) => item.slug === editorSlug);
    if (!service) {
      toast.error('Service not found');
      router.replace('/dashboard?tab=services');
      return;
    }
    setEditing(service);
    setForm(toForm(service));
    setSlugEdited(true);
    setImageFiles({});
    setImagePreviews({});
  }, [editorSlug, loading, router, services]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (service) =>
        service.name.toLowerCase().includes(q) ||
        service.slug.toLowerCase().includes(q) ||
        service.shortDescription.toLowerCase().includes(q),
    );
  }, [services, search]);

  const setField = <K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setSlugEdited(false);
    setImageFiles({});
    setImagePreviews({});
    router.push('/admin/services/new');
  };

  const openEdit = (service: ServiceItem) => {
    setEditing(service);
    setForm(toForm(service));
    setSlugEdited(true);
    setImageFiles({});
    setImagePreviews({});
    router.push(`/admin/services/${encodeURIComponent(service.slug)}/edit`);
  };

  const duplicateService = async (service: ServiceItem) => {
    const name = `${service.name} copy`;
    const response = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...toForm(service), name, slug: slugifyServiceName(name), status: 'draft', menuOrder: (service.menuOrder ?? 0) + 1 }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      toast.error(result.error || 'Could not duplicate service');
      return;
    }
    router.push(`/admin/services/${encodeURIComponent(result.data.slug)}/edit`);
  };

  const previewService = (service: ServiceItem) => {
    const url = `/admin/services/preview/${encodeURIComponent(service.slug)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleImageChange = (field: 'cardImage' | 'mainImage' | 'mobileImage' | 'socialImage', event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setImageFiles((previous) => ({ ...previous, [field]: file }));
    setImagePreviews((previous) => ({ ...previous, [field]: preview }));
    event.target.value = '';
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('Service name is required');
      return;
    }
    if (form.shortDescription.trim().length > 120) {
      toast.error('Short description must be 120 characters or fewer');
      return;
    }
    setSaving(true);
    try {
      const uploadedImages: Partial<Record<'cardImage' | 'mainImage' | 'mobileImage' | 'socialImage', string>> = {};
      for (const [field, file] of Object.entries(imageFiles) as ['cardImage' | 'mainImage' | 'mobileImage' | 'socialImage', File][]) {
        const uploadForm = new FormData();
        uploadForm.append('file', file);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: uploadForm });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || 'Image upload failed');
        uploadedImages[field] = uploadData.url;
      }

      const payload = {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim() || slugifyServiceName(form.name),
        image: uploadedImages.mainImage || form.mainImage || form.image,
        mainImage: uploadedImages.mainImage || form.mainImage || form.image,
        mobileImage: uploadedImages.mobileImage || form.mobileImage,
        cardImage: uploadedImages.cardImage || form.cardImage || form.mainImage || form.image,
        socialImage: uploadedImages.socialImage || form.socialImage,
        imageAlt: form.imageAlt.trim() || form.name.trim(),
        customSections: form.customSections.filter((section) => section.heading.trim()),
        process: form.process.filter((step) => step.title.trim()),
        faqs: form.faqs.filter((faq) => faq.question.trim()),
        sections: form.sections.map((section) => ({ ...section, heading: section.heading.trim() })),
      };

      const isEditing = Boolean(editing);
      const url = isEditing
        ? `/api/services/${encodeURIComponent(editing!.slug)}`
        : '/api/services';
      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to save service');
      }

      toast.success(isEditing ? 'Service updated' : 'Service created');
      Object.values(imagePreviews).forEach((preview) => preview && URL.revokeObjectURL(preview));
      router.replace('/dashboard?tab=services');
      await fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/services/${encodeURIComponent(deleteTarget.slug)}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to delete service');
      }
      toast.success('Service deleted');
      setDeleteTarget(null);
      await fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete service');
    } finally {
      setDeleting(false);
    }
  };

  const isBuiltIn = (service: ServiceItem) => defaultServices.some((item) => item.slug === service.slug);

  const livePreviewService: ServiceItem = {
    name: form.name || 'Service',
    slug: form.slug || slugifyServiceName(form.name || 'service'),
    shortDescription: form.shortDescription,
    description: form.description,
    image: imagePreviews.mainImage || form.mainImage || form.image,
    imageAlt: form.imageAlt,
    cardImage: imagePreviews.cardImage || form.cardImage,
    mainImage: imagePreviews.mainImage || form.mainImage || form.image,
    mobileImage: imagePreviews.mobileImage || form.mobileImage,
    mainHeading: form.mainHeading,
    whatsappMessage: form.whatsappMessage,
    status: form.status,
    menuOrder: form.menuOrder,
    seoTitle: form.seoTitle,
    metaDescription: form.metaDescription,
    socialImage: imagePreviews.socialImage || form.socialImage,
    highlights: form.whatsIncluded,
    process: form.process,
    idealFor: form.targetSpaces,
    ctaLabel: form.ctaLabel,
    whatsIncluded: form.whatsIncluded,
    deliverables: form.deliverables,
    targetSpaces: form.targetSpaces,
    customSections: form.customSections,
    faqs: form.faqs,
    relatedProjects: form.relatedProjects,
    sections: form.sections,
    standardsOverride: form.standardsOverride ?? undefined,
    whyChooseUsOverride: form.whyChooseUsOverride ?? undefined,
  };

  return (
    <div className="space-y-6">
      {editorSlug === undefined ? (
        <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Services Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage service pages, reusable sections, publishing, and search metadata.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="outline" aria-expanded={showSharedSettings} onClick={() => setShowSharedSettings((open) => !open)}>
            {showSharedSettings ? 'Hide shared content' : 'Shared content'}
          </Button>
          <Button variant="brand" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Add Service
          </Button>
        </div>
      </div>

      {showSharedSettings && <ServiceSettingsEditor />}

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-lg font-semibold">Services ({services.length})</h3>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search services..."
                className="pl-9"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loading sizeFactor={0.4} label="Loading services" /></div>
          ) : filteredServices.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No services found.</p>
          ) : (
            <div className="divide-y rounded-lg border">
              {filteredServices.map((service) => (
                <div key={service.slug} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                    {(service.cardImage || service.image) && (
                      <Image
                        src={service.cardImage || service.image}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{service.name}</p>
                      {isBuiltIn(service) && (
                        <span className="rounded bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                          Default
                        </span>
                      )}
                      <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${service.status === 'draft' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
                        {service.status === 'draft' ? 'Draft' : 'Published'}
                      </span>
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{service.shortDescription}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      /services/{service.slug} · {(service.whatsIncluded || service.highlights || []).length}{' '}
                      included · {(service.faqs || []).length} FAQs ·{' '}
                      {(service.relatedProjects || []).length} linked projects
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="ghost" size="icon" aria-label={`Preview ${service.name}`} onClick={() => previewService(service)}>
                      <Eye className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" aria-label={`Duplicate ${service.name}`} onClick={() => duplicateService(service)}>
                      <Copy className="size-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => openEdit(service)}>
                      <Edit className="mr-1 h-4 w-4" /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(service)}
                      aria-label={`Delete ${service.name}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
        </>
      ) : (
        <section className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start">
            <Button type="button" variant="outline" onClick={() => router.replace('/dashboard?tab=services')}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to services
            </Button>
            <div>
              <h2 className="text-2xl font-bold">
                {editorSlug === 'new' ? 'Add service' : editing ? `Edit ${editing.name}` : 'Edit service'}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Changes appear on the Services page, service detail page, and navigation menu.
              </p>
            </div>
          </div>

          {editorSlug !== 'new' && !editing ? (
            <div className="flex justify-center py-8"><Loading sizeFactor={0.4} label="Loading service" /></div>
          ) : (
            <>
            <div className="space-y-6 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="service-name">Service name *</Label>
                <Input
                  id="service-name"
                  value={form.name}
                  onChange={(event) => {
                    const name = event.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name,
                      slug: slugEdited ? prev.slug : slugifyServiceName(name),
                      sections: prev.sections.map((section) => section.id.startsWith('default-')
                        ? { ...section, heading: `${name} ${defaultSectionHeadings[section.type]}`.trim() }
                        : section),
                    }));
                  }}
                  placeholder="e.g. Architectural Lighting Design"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service-slug">URL slug</Label>
                <Input
                  id="service-slug"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugEdited(true);
                    setField('slug', event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                  }}
                  placeholder="architectural-lighting-design"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-short">Short description</Label>
              <Textarea
                id="service-short"
                rows={2}
                value={form.shortDescription}
                  maxLength={120}
                  onChange={(event) => setField('shortDescription', event.target.value.slice(0, 120))}
                  placeholder="Short description shown in cards and the hero."
              />
                <p className="text-right text-xs text-muted-foreground">{form.shortDescription.length}/120</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="service-heading">Main heading</Label>
                <Input id="service-heading" value={form.mainHeading} onChange={(event) => setField('mainHeading', event.target.value)} placeholder={form.name || 'Service page heading'} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service-whatsapp">WhatsApp message</Label>
                <Input id="service-whatsapp" value={form.whatsappMessage} onChange={(event) => setField('whatsappMessage', event.target.value)} placeholder="I’m interested in this service…" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service-order">Menu order</Label>
                <Input id="service-order" type="number" value={form.menuOrder} onChange={(event) => setField('menuOrder', Number(event.target.value) || 0)} />
              </div>
              <label className="grid gap-2 text-sm font-medium">
                Publishing status
                <Select value={form.status} onValueChange={(value) => setField('status', value as ServiceForm['status'])}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <ServiceImageField id="service-card-image" label="Card photo" guidance="4:3 landscape; 1600 x 1200 px recommended. Cropped to fill service cards." value={form.cardImage} preview={imagePreviews.cardImage} previewAspectClass="aspect-[4/3]" onChange={(value) => setField('cardImage', value)} onFile={(event) => handleImageChange('cardImage', event)} />
              <ServiceImageField id="service-main-image" label="Desktop hero background photo" guidance="16:7 landscape; 1920 x 840 px recommended. The full-bleed hero crops to the screen, so keep the subject centered." value={form.mainImage || form.image} preview={imagePreviews.mainImage} onChange={(value) => { setField('mainImage', value); setField('image', value); }} onFile={(event) => handleImageChange('mainImage', event)} />
              <ServiceImageField id="service-mobile-image" label="Mobile hero background photo (optional)" guidance="3:4 portrait; 900 x 1200 px recommended. Used on small screens and cropped to fill." value={form.mobileImage} preview={imagePreviews.mobileImage} previewAspectClass="aspect-[3/4] max-w-56" onChange={(value) => setField('mobileImage', value)} onFile={(event) => handleImageChange('mobileImage', event)} />
              <div className="space-y-2">
                <Label htmlFor="service-image-alt">Main photo alt text</Label>
                <Input id="service-image-alt" value={form.imageAlt} onChange={(event) => setField('imageAlt', event.target.value)} placeholder="Describe the main photo" />
              </div>
              <p className="text-sm text-muted-foreground">
                The hero uses full-bleed cover cropping: minimum height 38rem on phones and 41.25rem on larger screens. Use a portrait mobile image if the desktop photo crops poorly on phones.
              </p>
              <ServiceImageField id="service-social-image" label="Social share image (optional)" guidance="3:2 landscape; 1200 x 800 px recommended to match the social image metadata." value={form.socialImage} preview={imagePreviews.socialImage} previewAspectClass="aspect-[3/2]" onChange={(value) => setField('socialImage', value)} onFile={(event) => handleImageChange('socialImage', event)} />
            </div>

            <div className="space-y-4 rounded-lg border p-4">
              <h3 className="font-semibold">Search and social preview</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="service-seo-title">Title tag</Label>
                  <Input id="service-seo-title" value={form.seoTitle} onChange={(event) => setField('seoTitle', event.target.value)} placeholder={`${form.name || 'Service'} | Axion Lights`} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service-meta-description">Meta description</Label>
                  <Textarea id="service-meta-description" rows={2} maxLength={320} value={form.metaDescription} onChange={(event) => setField('metaDescription', event.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="service-cta">Default button text</Label>
                <Input id="service-cta" value={form.ctaLabel} onChange={(event) => setField('ctaLabel', event.target.value)} placeholder="Request a quote" />
              </div>
            </div>

            <ServiceSectionBuilder
              sections={form.sections}
              onChange={(sections) => {
                const descriptionSection = sections.find((section) => section.type === 'description');
                setForm((previous) => ({
                  ...previous,
                  sections,
                  description: descriptionSection?.data.text ?? previous.description,
                }));
              }}
              sharedStandards={sharedSettings.standards}
              sharedWhy={sharedSettings.whyChooseUs}
              standardsOverride={form.standardsOverride}
              onStandardsOverrideChange={(value) => setField('standardsOverride', value)}
              whyOverride={form.whyChooseUsOverride}
              onWhyOverrideChange={(value) => setField('whyChooseUsOverride', value)}
              projects={projects}
              products={products}
              searchProducts={searchProductOptions}
            />
            <ServiceLivePreview
              service={livePreviewService}
              settings={sharedSettings}
              projects={projects.map((project) => ({
                slug: project.slug,
                title: project.title,
                application: project.application,
                image: project.images?.[0],
              }))}
              products={products}
              otherServices={services.filter((service) => service.slug !== livePreviewService.slug && service.slug !== editing?.slug)}
            />
            </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <Button type="button" variant="outline" onClick={() => router.replace('/dashboard?tab=services')}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={saving}
                  variant="brand"
                  onClick={handleSave}
                >
                  {saving ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Saving…</> : editing ? 'Save changes' : 'Create service'}
                </Button>
              </div>
            </>
          )}
        </section>
      )}

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete service?</DialogTitle>
            <DialogDescription>
              {deleteTarget && isBuiltIn(deleteTarget)
                ? `“${deleteTarget.name}” is a built-in service. Deleting its saved copy restores the original default version.`
                : deleteTarget
                  ? `“${deleteTarget.name}” will be removed from the Services page and navigation.`
                  : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
              {deleting ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Deleting…</> : 'Delete'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
