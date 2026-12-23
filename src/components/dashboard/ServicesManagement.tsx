'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Edit, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { defaultServices, slugifyServiceName, type ServiceItem } from '@/lib/services';

type ProjectOption = {
  slug: string;
  title: string;
  application?: string;
  images?: string[];
};

type ServiceForm = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  whatsIncluded: string[];
  deliverables: string[];
  targetSpaces: string[];
  customSections: { heading: string; points: string[] }[];
  process: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  relatedProjects: string[];
};

const emptyForm: ServiceForm = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  image: '',
  imageAlt: '',
  ctaLabel: 'Request a quote',
  whatsIncluded: [],
  deliverables: [],
  targetSpaces: [],
  customSections: [],
  process: [],
  faqs: [],
  relatedProjects: [],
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
  };
}

function StringListEditor({
  label,
  hint,
  values,
  placeholder,
  onChange,
}: {
  label: string;
  hint?: string;
  values: string[];
  placeholder: string;
  onChange: (values: string[]) => void;
}) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (values.includes(value)) {
      toast.error('That item is already listed');
      return;
    }
    onChange([...values, value]);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <div className="flex gap-2">
        <Input
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1 h-4 w-4" /> Add
        </Button>
      </div>
      {values.length > 0 && (
        <ul className="space-y-1.5">
          {values.map((value, index) => (
            <li
              key={`${value}-${index}`}
              className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-sm"
            >
              <span className="min-w-0 break-words">{value}</span>
              <button
                type="button"
                aria-label={`Remove ${value}`}
                onClick={() => onChange(values.filter((_, i) => i !== index))}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CustomSectionsEditor({
  sections,
  onChange,
}: {
  sections: ServiceForm['customSections'];
  onChange: (sections: ServiceForm['customSections']) => void;
}) {
  const [pointDrafts, setPointDrafts] = useState<Record<number, string>>({});

  const update = (index: number, patch: Partial<ServiceForm['customSections'][number]>) => {
    onChange(sections.map((section, i) => (i === index ? { ...section, ...patch } : section)));
  };

  const addPoint = (index: number) => {
    const value = (pointDrafts[index] || '').trim();
    if (!value) return;
    update(index, { points: [...sections[index].points, value] });
    setPointDrafts((prev) => ({ ...prev, [index]: '' }));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label>Custom headings &amp; points</Label>
          <p className="text-xs text-muted-foreground">
            Add extra titled blocks with your own bullet points (e.g. “Site preparation”, “Warranty”).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...sections, { heading: '', points: [] }])}
        >
          <Plus className="mr-1 h-4 w-4" /> Add section
        </Button>
      </div>
      {sections.map((section, index) => (
        <div key={index} className="space-y-3 rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <Input
              value={section.heading}
              placeholder="Section heading"
              onChange={(event) => update(index, { heading: event.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove section"
              onClick={() => onChange(sections.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Input
              value={pointDrafts[index] || ''}
              placeholder="Add a point"
              onChange={(event) => setPointDrafts((prev) => ({ ...prev, [index]: event.target.value }))}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addPoint(index);
                }
              }}
            />
            <Button type="button" variant="outline" onClick={() => addPoint(index)}>
              Add point
            </Button>
          </div>
          {section.points.length > 0 && (
            <ul className="space-y-1.5">
              {section.points.map((point, pIndex) => (
                <li
                  key={`${point}-${pIndex}`}
                  className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <span className="min-w-0 break-words">{point}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${point}`}
                    onClick={() =>
                      update(index, { points: section.points.filter((_, i) => i !== pIndex) })
                    }
                    className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

function FaqsEditor({
  faqs,
  onChange,
}: {
  faqs: ServiceForm['faqs'];
  onChange: (faqs: ServiceForm['faqs']) => void;
}) {
  const update = (index: number, patch: Partial<ServiceForm['faqs'][number]>) => {
    onChange(faqs.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label>Service-specific FAQs</Label>
          <p className="text-xs text-muted-foreground">Questions and answers shown on this service page.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...faqs, { question: '', answer: '' }])}
        >
          <Plus className="mr-1 h-4 w-4" /> Add FAQ
        </Button>
      </div>
      {faqs.map((faq, index) => (
        <div key={index} className="space-y-2 rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <Input
              value={faq.question}
              placeholder="Question"
              onChange={(event) => update(index, { question: event.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove FAQ"
              onClick={() => onChange(faqs.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
          <Textarea
            value={faq.answer}
            placeholder="Answer"
            rows={2}
            onChange={(event) => update(index, { answer: event.target.value })}
          />
        </div>
      ))}
    </div>
  );
}

function ProcessEditor({
  steps,
  onChange,
}: {
  steps: ServiceForm['process'];
  onChange: (steps: ServiceForm['process']) => void;
}) {
  const update = (index: number, patch: Partial<ServiceForm['process'][number]>) => {
    onChange(steps.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label>Process steps</Label>
          <p className="text-xs text-muted-foreground">Steps shown in the “How it works” section.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...steps, { title: '', description: '' }])}
        >
          <Plus className="mr-1 h-4 w-4" /> Add step
        </Button>
      </div>
      {steps.map((step, index) => (
        <div key={index} className="space-y-2 rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <Input
              value={step.title}
              placeholder="Step title"
              onChange={(event) => update(index, { title: event.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove step"
              onClick={() => onChange(steps.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
          <Textarea
            value={step.description}
            placeholder="Step description"
            rows={2}
            onChange={(event) => update(index, { description: event.target.value })}
          />
        </div>
      ))}
    </div>
  );
}

export default function ServicesManagement() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState<ServiceForm>({ ...emptyForm });
  const [slugEdited, setSlugEdited] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [servicesRes, projectsRes] = await Promise.all([
        fetch('/api/services'),
        fetch('/api/projects'),
      ]);
      const servicesData = await servicesRes.json();
      const projectsData = await projectsRes.json();
      if (servicesData.success) setServices(servicesData.data || []);
      if (projectsData.success) setProjects(projectsData.data || []);
    } catch (error) {
      console.error('Failed to load services data:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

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
    setImageFile(null);
    setImagePreview('');
    setDialogOpen(true);
  };

  const openEdit = (service: ServiceItem) => {
    setEditing(service);
    setForm(toForm(service));
    setSlugEdited(true);
    setImageFile(null);
    setImagePreview('');
    setDialogOpen(true);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    event.target.value = '';
  };

  const toggleRelatedProject = (slug: string) => {
    setForm((prev) => {
      if (prev.relatedProjects.includes(slug)) {
        return { ...prev, relatedProjects: prev.relatedProjects.filter((item) => item !== slug) };
      }
      if (prev.relatedProjects.length >= 3) {
        toast.error('Link up to 3 related completed projects');
        return prev;
      }
      return { ...prev, relatedProjects: [...prev.relatedProjects, slug] };
    });
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('Service name is required');
      return;
    }
    setSaving(true);
    try {
      let imageUrl = form.image.trim();
      if (imageFile) {
        const uploadForm = new FormData();
        uploadForm.append('file', imageFile);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: uploadForm });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || 'Image upload failed');
        imageUrl = uploadData.url;
      }

      const payload = {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim() || slugifyServiceName(form.name),
        image: imageUrl,
        imageAlt: form.imageAlt.trim() || form.name.trim(),
        customSections: form.customSections.filter((section) => section.heading.trim()),
        process: form.process.filter((step) => step.title.trim()),
        faqs: form.faqs.filter((faq) => faq.question.trim()),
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
      setDialogOpen(false);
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

  const previewImage = imagePreview || form.image;
  const isBuiltIn = (service: ServiceItem) => defaultServices.some((item) => item.slug === service.slug);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Services Management</h2>
          <p className="text-sm text-muted-foreground">
            Create and edit services, inclusions, target spaces, deliverables, FAQs, and related projects.
          </p>
        </div>
        <Button
          className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90 w-full sm:w-auto"
          onClick={openCreate}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Service
        </Button>
      </div>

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
            <p className="py-8 text-center text-sm text-muted-foreground">Loading services…</p>
          ) : filteredServices.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No services found.</p>
          ) : (
            <div className="divide-y rounded-lg border">
              {filteredServices.map((service) => (
                <div key={service.slug} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                    {service.image && (
                      <Image
                        src={service.image}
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
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{service.shortDescription}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      /services/{service.slug} · {(service.whatsIncluded || service.highlights || []).length}{' '}
                      included · {(service.faqs || []).length} FAQs ·{' '}
                      {(service.relatedProjects || []).length} linked projects
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.name}` : 'Add service'}</DialogTitle>
            <DialogDescription>
              Changes appear on the Services page, service detail page, and navigation menu.
            </DialogDescription>
          </DialogHeader>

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
                onChange={(event) => setField('shortDescription', event.target.value)}
                placeholder="One or two sentences shown on service cards and search results."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-description">Full description</Label>
              <Textarea
                id="service-description"
                rows={4}
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
                placeholder="Detailed overview of the service."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="service-image">Cover image</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="service-image"
                    value={form.image}
                    onChange={(event) => setField('image', event.target.value)}
                    placeholder="/pics/service.webp or image URL"
                  />
                  <label className="inline-flex h-10 cursor-pointer shrink-0 items-center gap-1.5 rounded-md border px-3 text-sm font-medium hover:bg-muted">
                    <Upload className="h-4 w-4" /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
                {previewImage && (
                  <div className="relative mt-2 h-28 w-full overflow-hidden rounded-md border bg-muted">
                    <Image src={previewImage} alt="" fill sizes="400px" className="object-cover" unoptimized />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="service-image-alt">Image alt text</Label>
                  <Input
                    id="service-image-alt"
                    value={form.imageAlt}
                    onChange={(event) => setField('imageAlt', event.target.value)}
                    placeholder="Describe the cover image"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service-cta">CTA button label</Label>
                  <Input
                    id="service-cta"
                    value={form.ctaLabel}
                    onChange={(event) => setField('ctaLabel', event.target.value)}
                    placeholder="Request a quote"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-lg border p-4">
              <h4 className="font-semibold">Scope &amp; details</h4>
              <StringListEditor
                label="What’s Included"
                hint="Bullet points shown under “What this service includes”."
                values={form.whatsIncluded}
                placeholder="e.g. Site assessment and layout plan"
                onChange={(values) => setField('whatsIncluded', values)}
              />
              <StringListEditor
                label="Target spaces"
                hint="Where this service works best (shown as tags)."
                values={form.targetSpaces}
                placeholder="e.g. Living rooms & kitchens"
                onChange={(values) => setField('targetSpaces', values)}
              />
              <StringListEditor
                label="Deliverables"
                hint="Concrete items the client receives."
                values={form.deliverables}
                placeholder="e.g. Fixture schedule and wiring layout"
                onChange={(values) => setField('deliverables', values)}
              />
              <CustomSectionsEditor
                sections={form.customSections}
                onChange={(sections) => setField('customSections', sections)}
              />
            </div>

            <div className="rounded-lg border p-4">
              <ProcessEditor steps={form.process} onChange={(steps) => setField('process', steps)} />
            </div>

            <div className="rounded-lg border p-4">
              <FaqsEditor faqs={form.faqs} onChange={(faqs) => setField('faqs', faqs)} />
            </div>

            <div className="space-y-2 rounded-lg border p-4">
              <div>
                <Label>Related completed projects (2–3)</Label>
                <p className="text-xs text-muted-foreground">
                  Link relevant completed projects to display on this service page.
                </p>
              </div>
              {projects.length === 0 ? (
                <p className="text-sm text-muted-foreground">No completed projects available yet.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {projects.map((project) => {
                    const checked = form.relatedProjects.includes(project.slug);
                    return (
                      <label
                        key={project.slug}
                        className={`flex cursor-pointer items-center gap-3 rounded-md border p-2 text-sm ${
                          checked ? 'border-[var(--color-logo)] bg-[var(--color-logo)]/5' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRelatedProject(project.slug)}
                          className="h-4 w-4 accent-[var(--color-logo)]"
                        />
                        <span className="min-w-0 flex-1 truncate font-medium">{project.title}</span>
                        {project.application && (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {project.application}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={saving}
              className="bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90"
              onClick={handleSave}
            >
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create service'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
