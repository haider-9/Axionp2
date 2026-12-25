'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loading from '@/loading';
import type { ServiceSection, ServiceSectionData, ServiceSectionType, ServiceStandard } from '@/lib/services';

const sectionTypes: { value: ServiceSectionType; label: string }[] = [
  { value: 'hero', label: 'Hero' },
  { value: 'description', label: 'Description' },
  { value: 'standards', label: 'Standards' },
  { value: 'designGuide', label: 'Design guide' },
  { value: 'process', label: 'Process' },
  { value: 'deliverables', label: 'Deliverables' },
  { value: 'specifications', label: 'Specifications' },
  { value: 'whyChooseUs', label: 'Why choose us' },
  { value: 'teamQuote', label: 'Team quote' },
  { value: 'gallery', label: 'Styles / gallery' },
  { value: 'projects', label: 'Projects' },
  { value: 'relatedProducts', label: 'Related products' },
  { value: 'faqs', label: 'FAQs' },
  { value: 'cta', label: 'Call to action' },
  { value: 'custom', label: 'Custom' },
];

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `section-${Date.now()}-${Math.random().toString(36).slice(2)}`;
function UploadImageField({ label, value, guidance, onChange }: { label: string; value: string; guidance: string; onChange: (value: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const payload = new FormData();
      payload.append('file', file);
      const response = await fetch('/api/upload', { method: 'POST', body: payload });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || 'Upload failed');
      onChange(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{guidance}</p>
      <Label>{label}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Image URL" />
        <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted">
          {uploading ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Uploading…</> : 'Upload'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} className="sr-only" onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ''; }} />
        </label>
      </div>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function PairEditor({
  label,
  value,
  onChange,
  hint,
  titleLabel = 'Heading',
  textLabel = 'Description',
}: {
  label: string;
  value: { title: string; text: string }[];
  onChange: (items: { title: string; text: string }[]) => void;
  hint?: string;
  titleLabel?: string;
  textLabel?: string;
}) {
  return (
    <div className="space-y-3">
      <div>
        <Label>{label}</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          {hint || `Add a ${titleLabel.toLowerCase()} and its supporting ${textLabel.toLowerCase()} as separate fields.`}
        </p>
      </div>
      {value.map((item, index) => (
        <div key={`${label}-${index}`} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] sm:items-start sm:p-4">
          <label className="grid gap-1.5 text-sm font-medium">
            {titleLabel}
            <Input
              maxLength={160}
              value={item.title}
              onChange={(event) => onChange(value.map((current, currentIndex) => currentIndex === index ? { ...current, title: event.target.value } : current))}
              placeholder={`Enter ${titleLabel.toLowerCase()}`}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {textLabel}
            <Textarea
              rows={3}
              maxLength={1000}
              value={item.text}
              onChange={(event) => onChange(value.map((current, currentIndex) => currentIndex === index ? { ...current, text: event.target.value } : current))}
              placeholder={`Enter ${textLabel.toLowerCase()}`}
            />
          </label>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${label} item ${index + 1}`} onClick={() => onChange(value.filter((_, currentIndex) => currentIndex !== index))}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...value, { title: '', text: '' }])}>
        <Plus className="mr-2 size-4" /> Add {titleLabel.toLowerCase()}
      </Button>
    </div>
  );
}

export default function ServiceSectionBuilder({
  sections,
  onChange,
  sharedStandards,
  sharedWhy,
  standardsOverride,
  onStandardsOverrideChange,
  whyOverride,
  onWhyOverrideChange,
  projects,
  products,
  searchProducts,
}: {
  sections: ServiceSection[];
  onChange: (sections: ServiceSection[]) => void;
  sharedStandards: ServiceStandard[];
  sharedWhy: { title: string; text: string }[];
  standardsOverride: ServiceStandard[] | null;
  onStandardsOverrideChange: (items: ServiceStandard[] | null) => void;
  whyOverride: { title: string; text: string }[] | null;
  onWhyOverrideChange: (items: { title: string; text: string }[] | null) => void;
  projects: { slug: string; title: string; application?: string }[];
  products: { slug: string; name: string }[];
  searchProducts: (query: string) => Promise<{ value: string; label: string }[]>;
}) {
  const [newSectionType, setNewSectionType] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => new Set(['default-hero-0', 'default-description-1']));

  const updateSection = (index: number, patch: Partial<ServiceSection>) => {
    onChange(sections.map((section, current) => current === index ? { ...section, ...patch } : section));
  };
  const updateData = (index: number, patch: Partial<ServiceSectionData>) => {
    const section = sections[index];
    updateSection(index, { data: { ...section.data, ...patch } });
  };
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const reordered = [...sections];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    onChange(reordered);
  };
  const addSection = (type: ServiceSectionType) => {
    const label = sectionTypes.find((item) => item.value === type)?.label || 'Section';
    const id = makeId();
    setExpandedSections((expanded) => new Set(expanded).add(id));
    onChange([...sections, { id, type, heading: label, visible: true, data: {} }]);
  };

  const toggleSection = (id: string) => {
    setExpandedSections((expanded) => {
      const next = new Set(expanded);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Page sections</h3>
          <p className="text-sm text-muted-foreground">Reorder sections with the arrow buttons. Hidden sections stay saved but do not appear publicly.</p>
        </div>
        <label className="grid min-w-56 gap-1 text-sm font-medium">
          Add section
          <Select value={newSectionType} onValueChange={(type) => { addSection(type as ServiceSectionType); setNewSectionType(''); }}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Choose section…" /></SelectTrigger>
            <SelectContent>{sectionTypes.map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}</SelectContent>
          </Select>
        </label>
      </div>

      {sections.length === 0 && <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">Add sections to build this service page.</p>}

      {sections.map((section, index) => (
        <article key={section.id} className="space-y-4 rounded-lg border bg-background p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{String(index + 1).padStart(2, '0')} · {sectionTypes.find((item) => item.value === section.type)?.label}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{section.heading}</span>
            <div className="ml-auto flex items-center gap-1">
              <label className="mr-2 inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={section.visible} onChange={(event) => updateSection(index, { visible: event.target.checked })} />
                Visible
              </label>
              <Button type="button" variant="ghost" size="icon" aria-label={`${expandedSections.has(section.id) ? 'Collapse' : 'Expand'} ${section.heading}`} aria-expanded={expandedSections.has(section.id)} onClick={() => toggleSection(section.id)}><ChevronDown className={`size-4 transition-transform ${expandedSections.has(section.id) ? 'rotate-180' : ''}`} /></Button>
              <Button type="button" variant="outline" size="icon" aria-label="Move section up" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button>
              <Button type="button" variant="outline" size="icon" aria-label="Move section down" disabled={index === sections.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Remove section" onClick={() => onChange(sections.filter((_, current) => current !== index))}><Trash2 className="size-4 text-destructive" /></Button>
            </div>
          </div>
          {expandedSections.has(section.id) && <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <label className="grid gap-1.5 text-sm font-medium">Section heading
              <Input value={section.heading} onChange={(event) => updateSection(index, { heading: event.target.value })} placeholder="Service-specific section heading" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Section type
              <Select value={section.type} onValueChange={(type) => updateSection(index, { type: type as ServiceSectionType })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{sectionTypes.map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}</SelectContent>
              </Select>
            </label>
          </div>

          {section.type === 'hero' && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Hero title, short description and main photo are set in Service details and Images above.</p>
              <Input value={section.data.buttonText ?? ''} onChange={(event) => updateData(index, { buttonText: event.target.value })} placeholder="Primary button text (uses service default when blank)" />
              <Input value={section.data.secondaryButtonText ?? ''} onChange={(event) => updateData(index, { secondaryButtonText: event.target.value })} placeholder="Secondary button text (optional)" />
              <Input value={section.data.secondaryButtonHref ?? ''} onChange={(event) => updateData(index, { secondaryButtonHref: event.target.value })} placeholder="Secondary button link (optional)" />
            </div>
          )}
          {section.type === 'description' && <Textarea rows={5} value={section.data.text ?? ''} onChange={(event) => updateData(index, { text: event.target.value })} placeholder="Service overview" />}
          {section.type === 'standards' && (
            <SharedOverrideEditor
              title="Standards"
              inherited={sharedStandards}
              value={standardsOverride}
              onChange={(items) => onStandardsOverrideChange(items ? items.map((item) => ({ ...item, icon: item.icon || 'Check' })) : null)}
              hint="Edit the shared standards in Services → Shared content, or override them for this page."
            />
          )}
          {section.type === 'designGuide' && (
            <div className="space-y-4">
              <Textarea rows={3} value={section.data.intro ?? ''} onChange={(event) => updateData(index, { intro: event.target.value })} placeholder="Design guide introduction" />
              <PairEditor label="Design guide details" hint="Add a title and description for each design consideration." titleLabel="Consideration heading" textLabel="Description" value={section.data.items ?? []} onChange={(items) => updateData(index, { items })} />
              <Textarea rows={5} value={(section.data.points ?? []).join('\n')} onChange={(event) => updateData(index, { points: event.target.value.split('\n') })} placeholder="One design point per line" />
              <UploadImageField label="Diagram image (optional)" guidance="1.72:1 landscape; 1720 x 1000 px recommended. Displayed without cropping." value={section.data.image ?? ''} onChange={(image) => updateData(index, { image })} />
              <Input aria-label="Diagram image alt text" value={section.data.imageAlt ?? ''} onChange={(event) => updateData(index, { imageAlt: event.target.value })} placeholder="Diagram image alt text" />
            </div>
          )}
          {section.type === 'process' && (
            <div className="space-y-4">
              <Textarea rows={3} value={section.data.intro ?? ''} onChange={(event) => updateData(index, { intro: event.target.value })} placeholder="Introduction above the process steps (optional)" />
              <PairEditor label="Process steps" hint="Hover or select a step to show its details beside the shared image." titleLabel="Step heading" textLabel="Step description" value={section.data.items ?? []} onChange={(items) => updateData(index, { items })} />
              <UploadImageField label="Process image" guidance="16:9 landscape; 1600 x 900 px recommended. Matches the process image frame." value={section.data.image ?? ''} onChange={(image) => updateData(index, { image })} />
              <Input value={section.data.imageAlt ?? ''} onChange={(event) => updateData(index, { imageAlt: event.target.value })} placeholder="Process image alt text" />
            </div>
          )}
          {section.type === 'deliverables' && (
            <div className="space-y-4">
              <Textarea rows={5} value={(section.data.points ?? []).join('\n')} onChange={(event) => updateData(index, { points: event.target.value.split('\n') })} placeholder="One deliverable per line" />
              <UploadImageField label="Deliverables photo (optional)" guidance="4:3 landscape; 1600 x 1200 px recommended. Cropped to fill the photo frame." value={section.data.image ?? ''} onChange={(image) => updateData(index, { image })} />
            </div>
          )}
          {section.type === 'specifications' && (
            <div className="space-y-3">
              {(section.data.rows ?? []).map((row, rowIndex) => (
                <div key={`${section.id}-row-${rowIndex}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <Input value={row.label} placeholder="Label" onChange={(event) => updateData(index, { rows: (section.data.rows ?? []).map((item, current) => current === rowIndex ? { ...item, label: event.target.value } : item) })} />
                  <Input value={row.value} placeholder="Value" onChange={(event) => updateData(index, { rows: (section.data.rows ?? []).map((item, current) => current === rowIndex ? { ...item, value: event.target.value } : item) })} />
                  <Button type="button" variant="ghost" size="icon" aria-label="Remove specification" onClick={() => updateData(index, { rows: (section.data.rows ?? []).filter((_, current) => current !== rowIndex) })}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => updateData(index, { rows: [...(section.data.rows ?? []), { label: '', value: '' }] })}><Plus className="mr-2 size-4" /> Add row</Button>
            </div>
          )}
          {section.type === 'whyChooseUs' && (
            <SharedOverrideEditor
              title="Why choose us"
              inherited={sharedWhy}
              value={whyOverride}
              onChange={onWhyOverrideChange}
              hint="Edit the shared reasons in Services → Shared content, or override them for this page."
            />
          )}
          {section.type === 'teamQuote' && (
            <div className="space-y-3">
              <Textarea rows={4} value={section.data.quote ?? ''} onChange={(event) => updateData(index, { quote: event.target.value })} placeholder="Team quote" />
              <Input value={section.data.attribution ?? ''} onChange={(event) => updateData(index, { attribution: event.target.value })} placeholder="Attribution" />
            </div>
          )}
          {section.type === 'gallery' && (
            <div className="space-y-2">
              <Label>Photos, captions, and alt text</Label>
              {(section.data.photos ?? []).map((photo, photoIndex) => (
                <div key={`${section.id}-photo-${photoIndex}`} className="space-y-3 rounded-md border p-3">
                  <UploadImageField label={`Photo ${photoIndex + 1}`} guidance="1:2 portrait; 1000 x 2000 px recommended. Cropped to fill the gallery tile." value={photo.image} onChange={(image) => updateData(index, { photos: (section.data.photos ?? []).map((item, current) => current === photoIndex ? { ...item, image } : item) })} />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input value={photo.caption} onChange={(event) => updateData(index, { photos: (section.data.photos ?? []).map((item, current) => current === photoIndex ? { ...item, caption: event.target.value } : item) })} placeholder="Caption" />
                    <Input value={photo.alt} onChange={(event) => updateData(index, { photos: (section.data.photos ?? []).map((item, current) => current === photoIndex ? { ...item, alt: event.target.value } : item) })} placeholder="Alt text" />
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => updateData(index, { photos: (section.data.photos ?? []).filter((_, current) => current !== photoIndex) })}><Trash2 className="mr-2 size-4" />Remove photo</Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => updateData(index, { photos: [...(section.data.photos ?? []), { image: '', caption: '', alt: '' }] })}><Plus className="mr-2 size-4" />Add photo</Button>
            </div>
          )}
          {section.type === 'projects' && (
            <div className="space-y-5">
              <Picker
                label="Existing completed projects"
                options={projects.map((project) => ({ value: project.slug, label: project.title, detail: project.application }))}
                selected={section.data.selectedSlugs ?? []}
                onChange={(selectedSlugs) => {
                  const currentOverrides = section.data.projectOverrides ?? [];
                  const projectOverrides = selectedSlugs.map((slug) =>
                    currentOverrides.find((item) => item.slug === slug) || {
                      slug,
                      title: '',
                      text: '',
                      image: '',
                      imageAlt: '',
                    },
                  );
                  updateData(index, { selectedSlugs, projectOverrides });
                }}
              />
              {(section.data.selectedSlugs ?? []).length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Selected project card details</h4>
                  {(section.data.selectedSlugs ?? []).map((slug) => {
                    const project = projects.find((item) => item.slug === slug);
                    const details = section.data.projectOverrides?.find((item) => item.slug === slug)
                      || { slug, title: '', text: '', image: '', imageAlt: '' };
                    return (
                      <div key={slug} className="space-y-3 rounded-md border p-3">
                        <p className="text-xs text-muted-foreground">Link target: /projects/{slug}</p>
                        <Input aria-label={`Display title for ${project?.title || slug}`} value={details.title} onChange={(event) => {
                          const current = section.data.projectOverrides ?? [];
                          const projectOverrides = current.some((item) => item.slug === slug)
                            ? current.map((item) => item.slug === slug ? { ...item, title: event.target.value } : item)
                            : [...current, { ...details, title: event.target.value }];
                          updateData(index, { projectOverrides });
                        }} placeholder="Project card title" />
                        <Textarea rows={2} value={details.text} onChange={(event) => {
                          const current = section.data.projectOverrides ?? [];
                          const projectOverrides = current.some((item) => item.slug === slug)
                            ? current.map((item) => item.slug === slug ? { ...item, text: event.target.value } : item)
                            : [...current, { ...details, text: event.target.value }];
                          updateData(index, { projectOverrides });
                        }} placeholder="Short project description" />
                        <UploadImageField label="Project card image" guidance="16:9 landscape; 1600 x 900 px recommended. Responsive cards crop to fill, so keep the subject centered." value={details.image} onChange={(image) => {
                          const current = section.data.projectOverrides ?? [];
                          const projectOverrides = current.some((item) => item.slug === slug)
                            ? current.map((item) => item.slug === slug ? { ...item, image } : item)
                            : [...current, { ...details, image }];
                          updateData(index, { projectOverrides });
                        }} />
                        <Input aria-label={`Image alt text for ${project?.title || slug}`} value={details.imageAlt} onChange={(event) => {
                          const current = section.data.projectOverrides ?? [];
                          const projectOverrides = current.some((item) => item.slug === slug)
                            ? current.map((item) => item.slug === slug ? { ...item, imageAlt: event.target.value } : item)
                            : [...current, { ...details, imageAlt: event.target.value }];
                          updateData(index, { projectOverrides });
                        }} placeholder="Image alt text" />
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Custom project cards</h4>
                {(section.data.projectCards ?? []).map((card, cardIndex) => (
                  <div key={card.id} className="space-y-3 rounded-md border p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input value={card.title} onChange={(event) => updateData(index, { projectCards: (section.data.projectCards ?? []).map((item, current) => current === cardIndex ? { ...item, title: event.target.value } : item) })} placeholder="Project name" />
                      <Input value={card.href} onChange={(event) => updateData(index, { projectCards: (section.data.projectCards ?? []).map((item, current) => current === cardIndex ? { ...item, href: event.target.value } : item) })} placeholder="Project link (https://... or /path)" />
                    </div>
                    <Textarea rows={2} value={card.text} onChange={(event) => updateData(index, { projectCards: (section.data.projectCards ?? []).map((item, current) => current === cardIndex ? { ...item, text: event.target.value } : item) })} placeholder="Short project description" />
                    <UploadImageField label="Project image" guidance="16:9 landscape; 1600 x 900 px recommended. Responsive cards crop to fill, so keep the subject centered." value={card.image} onChange={(image) => updateData(index, { projectCards: (section.data.projectCards ?? []).map((item, current) => current === cardIndex ? { ...item, image } : item) })} />
                    <div className="flex gap-2">
                      <Input value={card.imageAlt} onChange={(event) => updateData(index, { projectCards: (section.data.projectCards ?? []).map((item, current) => current === cardIndex ? { ...item, imageAlt: event.target.value } : item) })} placeholder="Image alt text" />
                      <Button type="button" variant="ghost" size="icon" aria-label={`Remove custom project ${cardIndex + 1}`} onClick={() => updateData(index, { projectCards: (section.data.projectCards ?? []).filter((_, current) => current !== cardIndex) })}><Trash2 className="size-4 text-destructive" /></Button>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => updateData(index, { projectCards: [...(section.data.projectCards ?? []), { id: makeId(), title: '', text: '', href: '', image: '', imageAlt: '' }] })}><Plus className="mr-2 size-4" />Add custom project</Button>
              </div>
            </div>
          )}
          {section.type === 'relatedProducts' && (
            <div className="space-y-5">
              <Picker label="Existing products" options={products.map((product) => ({ value: product.slug, label: product.name }))} selected={section.data.selectedSlugs ?? []} onChange={(selectedSlugs) => updateData(index, { selectedSlugs })} onSearch={searchProducts} />
              {(section.data.selectedSlugs ?? []).length > 0 && (
                <div className="space-y-2">
                  <div>
                    <h4 className="text-sm font-semibold">Product display names</h4>
                    <p className="text-xs text-muted-foreground">The selected product supplies its link only. No product image is shown in this section.</p>
                  </div>
                  {(section.data.selectedSlugs ?? []).map((slug) => {
                    const product = products.find((item) => item.slug === slug);
                    const override = section.data.productNames?.find((item) => item.slug === slug)?.name ?? '';
                    return (
                      <label key={slug} className="grid gap-1 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                        <span className="truncate">{product?.name || slug}<span className="block text-xs text-muted-foreground">Links to /product/{slug}</span></span>
                        <Input value={override} onChange={(event) => {
                          const current = section.data.productNames ?? [];
                          const productNames = current.some((item) => item.slug === slug)
                            ? current.map((item) => item.slug === slug ? { ...item, name: event.target.value } : item)
                            : [...current, { slug, name: event.target.value }];
                          updateData(index, { productNames });
                        }} placeholder={product?.name || 'Custom product name'} />
                      </label>
                    );
                  })}
                </div>
              )}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Custom linked products</h4>
                {(section.data.customProducts ?? []).map((product, productIndex) => (
                  <div key={product.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
                    <Input value={product.name} onChange={(event) => updateData(index, { customProducts: (section.data.customProducts ?? []).map((item, current) => current === productIndex ? { ...item, name: event.target.value } : item) })} placeholder="Custom product name" />
                    <Input value={product.href} onChange={(event) => updateData(index, { customProducts: (section.data.customProducts ?? []).map((item, current) => current === productIndex ? { ...item, href: event.target.value } : item) })} placeholder="Product link (https://... or /path)" />
                    <Button type="button" variant="ghost" size="icon" aria-label={`Remove custom product ${productIndex + 1}`} onClick={() => updateData(index, { customProducts: (section.data.customProducts ?? []).filter((_, current) => current !== productIndex) })}><Trash2 className="size-4 text-destructive" /></Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => updateData(index, { customProducts: [...(section.data.customProducts ?? []), { id: makeId(), name: '', href: '' }] })}><Plus className="mr-2 size-4" />Add custom linked product</Button>
              </div>
            </div>
          )}
          {section.type === 'faqs' && <PairEditor label="Questions and answers" titleLabel="Question" textLabel="Answer" value={section.data.items ?? []} onChange={(items) => updateData(index, { items })} />}
          {section.type === 'cta' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input value={section.data.text ?? ''} onChange={(event) => updateData(index, { text: event.target.value })} placeholder="CTA supporting text" />
              <Input value={section.data.buttonText ?? ''} onChange={(event) => updateData(index, { buttonText: event.target.value })} placeholder="Button text" />
            </div>
          )}
          {section.type === 'custom' && (
            <div className="space-y-4">
              <Textarea rows={5} value={section.data.text ?? ''} onChange={(event) => updateData(index, { text: event.target.value })} placeholder="Custom section content" />
              <UploadImageField label="Custom image (optional)" guidance="4:3 landscape; 1600 x 1200 px recommended. Cropped to fill the content image frame." value={section.data.image ?? ''} onChange={(image) => updateData(index, { image })} />
              <Input value={section.data.video ?? ''} onChange={(event) => updateData(index, { video: event.target.value })} placeholder="Video URL (optional)" />
            </div>
          )}
          </div>}
        </article>
      ))}
    </div>
  );
}

function SharedOverrideEditor({ title, inherited, value, onChange, hint }: {
  title: string;
  inherited: { title: string; text: string; icon?: string }[];
  value: { title: string; text: string; icon?: string }[] | null;
  onChange: (items: { title: string; text: string; icon?: string }[] | null) => void;
  hint: string;
}) {
  const items = value ?? inherited;
  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-sm text-muted-foreground">{hint}</p>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={value !== null} onChange={(event) => onChange(event.target.checked ? inherited.map((item) => ({ ...item })) : null)} />
        Override shared {title.toLowerCase()} for this service
      </label>
      {value !== null && (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={`${title}-${index}`} className={`grid gap-2 ${item.icon !== undefined ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
              {item.icon !== undefined && <Input value={item.icon} onChange={(event) => onChange(items.map((entry, current) => current === index ? { ...entry, icon: event.target.value } : entry))} placeholder="Icon name" />}
              <Input maxLength={title === 'Standards' ? 100 : undefined} value={item.title} onChange={(event) => onChange(items.map((entry, current) => current === index ? { ...entry, title: event.target.value } : entry))} placeholder="Title" />
              {title === 'Standards' ? (
                <Textarea rows={2} maxLength={300} value={item.text} onChange={(event) => onChange(items.map((entry, current) => current === index ? { ...entry, text: event.target.value } : entry))} placeholder="Text (up to 300 characters)" />
              ) : (
                <Input value={item.text} onChange={(event) => onChange(items.map((entry, current) => current === index ? { ...entry, text: event.target.value } : entry))} placeholder="Text" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Picker({ label, options, selected, onChange, onSearch }: {
  label: string;
  options: { value: string; label: string; detail?: string }[];
  selected: string[];
  onChange: (values: string[]) => void;
  onSearch?: (query: string) => Promise<{ value: string; label: string; detail?: string }[]>;
}) {
  const [query, setQuery] = useState('');
  const [remoteOptions, setRemoteOptions] = useState<{ value: string; label: string; detail?: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchSequence = useRef(0);

  useEffect(() => () => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
  }, []);

  const search = (value: string) => {
    setQuery(value);
    setRemoteOptions([]);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    const sequence = ++searchSequence.current;
    const trimmed = value.trim();
    if (!onSearch || trimmed.length < 2) {
      setSearching(false);
      return;
    }

    setSearching(true);
    searchTimer.current = setTimeout(async () => {
      try {
        const results = await onSearch(trimmed);
        if (sequence === searchSequence.current) setRemoteOptions(results);
      } catch {
        if (sequence === searchSequence.current) setRemoteOptions([]);
      } finally {
        if (sequence === searchSequence.current) setSearching(false);
      }
    }, 250);
  };

  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const localMatches = options.filter((option) => {
    const text = `${option.label} ${option.detail || ''}`.toLowerCase();
    return tokens.every((token) => text.includes(token));
  });
  const optionMap = new Map([...options, ...remoteOptions].map((option) => [option.value, option]));
  const selectedOptions = selected.map((value) => optionMap.get(value) || { value, label: value });
  const resultOptions = new Map(
    [...(tokens.length && onSearch ? remoteOptions : []), ...localMatches].map((option) => [option.value, option]),
  );
  const availableOptions = [...resultOptions.values()].filter((option) => !selected.includes(option.value));

  const renderOption = (option: { value: string; label: string; detail?: string }, checked: boolean) => (
    <label key={option.value} className="flex min-w-0 items-start gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(
          event.target.checked
            ? [...selected, option.value]
            : selected.filter((item) => item !== option.value),
        )}
      />
      <span className="min-w-0">
        <span className="block truncate font-medium">{option.label}</span>
        {option.detail && <span className="block truncate text-xs text-muted-foreground">{option.detail}</span>}
      </span>
    </label>
  );

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <Input
        type="search"
        value={query}
        onChange={(event) => search(event.target.value)}
        placeholder={`Search ${label.toLowerCase()}...`}
        aria-label={`Search ${label.toLowerCase()}`}
      />
      {selectedOptions.length > 0 && (
        <div className="space-y-2 rounded-md border p-3">
          <p className="text-xs font-medium text-muted-foreground">Selected ({selectedOptions.length})</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {selectedOptions.map((option) => renderOption(option, true))}
          </div>
        </div>
      )}
      <div className="grid max-h-60 gap-2 overflow-y-auto rounded-md border p-3 sm:grid-cols-2">
        {availableOptions.map((option) => renderOption(option, false))}
        {searching && <p className="text-sm text-muted-foreground">Searching products…</p>}
        {!searching && availableOptions.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {options.length === 0 ? 'Nothing available yet.' : 'No matching options.'}
          </p>
        )}
      </div>
    </fieldset>
  );
}
