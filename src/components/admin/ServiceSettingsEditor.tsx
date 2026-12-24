'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loading from '@/loading';
import type { ServiceStandard } from '@/lib/services';

type Settings = {
  standards: ServiceStandard[];
  whyChooseUs: { title: string; text: string }[];
  icons: { name: string; svg: string }[];
};

const initial: Settings = { standards: [], whyChooseUs: [], icons: [] };

export default function ServiceSettingsEditor() {
  const [settings, setSettings] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/services/settings')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || 'Could not load shared content');
        setSettings(result.data);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : 'Could not load shared content'))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/services/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Could not save shared content');
      toast.success('Shared service content saved');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save shared content');
    } finally {
      setSaving(false);
    }
  };

  const uploadSvg = async (index: number, file?: File) => {
    if (!file) return;
    if (file.type !== 'image/svg+xml' && !file.name.toLowerCase().endsWith('.svg')) {
      toast.error('Choose an SVG file');
      return;
    }
    const svg = await file.text();
    setSettings((current) => ({
      ...current,
      icons: current.icons.map((icon, currentIndex) => currentIndex === index ? { ...icon, svg } : icon),
    }));
  };

  if (loading) return <div className="flex justify-center py-10"><Loading sizeFactor={0.4} label="Loading shared content" /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Shared service content</h1>
          <p className="mt-1 text-sm text-muted-foreground">Services without an override inherit these standards and reasons.</p>
        </div>
        <Button type="button" variant="brand" onClick={save} disabled={saving}><Save className="mr-2 size-4" />{saving ? <><Loading inline sizeFactor={0.13} tone="inherit" decorative /> Saving…</> : 'Save shared content'}</Button>
      </header>

      <p className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Before launch, Axion should confirm the Standards, Why choose us, Process, and Deliverables wording.
      </p>

      <section className="space-y-4 rounded-lg border bg-background p-5">
        <div><h2 className="text-lg font-semibold">Standards</h2><p className="text-sm text-muted-foreground">Exactly four items. Each service can override these.</p></div>
        {settings.standards.map((item, index) => (
          <div key={`standard-${index}`} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[10rem_1fr_1.5fr]">
            <label className="grid gap-1.5 text-sm font-medium">Icon
              <Select value={item.icon} onValueChange={(icon) => setSettings((current) => ({ ...current, standards: current.standards.map((entry, currentIndex) => currentIndex === index ? { ...entry, icon } : entry) }))}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{settings.icons.map((icon) => <SelectItem key={icon.name} value={icon.name}>{icon.name}</SelectItem>)}</SelectContent>
              </Select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Title (up to 100 characters) <Input maxLength={100} value={item.title} onChange={(event) => setSettings((current) => ({ ...current, standards: current.standards.map((entry, currentIndex) => currentIndex === index ? { ...entry, title: event.target.value } : entry) }))} /></label>
            <label className="grid gap-1.5 text-sm font-medium">Text (up to 300 characters) <Textarea rows={2} maxLength={300} value={item.text} onChange={(event) => setSettings((current) => ({ ...current, standards: current.standards.map((entry, currentIndex) => currentIndex === index ? { ...entry, text: event.target.value } : entry) }))} /></label>
          </div>
        ))}
      </section>

      <section className="space-y-4 rounded-lg border bg-background p-5">
        <div><h2 className="text-lg font-semibold">Why choose us</h2><p className="text-sm text-muted-foreground">Three or four shared reasons. Each service can override these.</p></div>
        {settings.whyChooseUs.map((item, index) => (
          <div key={`why-${index}`} className="grid gap-3 rounded-md border p-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">Title <Input value={item.title} onChange={(event) => setSettings((current) => ({ ...current, whyChooseUs: current.whyChooseUs.map((entry, currentIndex) => currentIndex === index ? { ...entry, title: event.target.value } : entry) }))} /></label>
            <label className="grid gap-1.5 text-sm font-medium">Text <Input value={item.text} onChange={(event) => setSettings((current) => ({ ...current, whyChooseUs: current.whyChooseUs.map((entry, currentIndex) => currentIndex === index ? { ...entry, text: event.target.value } : entry) }))} /></label>
          </div>
        ))}
        {settings.whyChooseUs.length < 4 && <Button type="button" variant="outline" onClick={() => setSettings((current) => ({ ...current, whyChooseUs: [...current.whyChooseUs, { title: '', text: '' }] }))}><Plus className="mr-2 size-4" />Add reason</Button>}
        {settings.whyChooseUs.length > 3 && <Button type="button" variant="ghost" onClick={() => setSettings((current) => ({ ...current, whyChooseUs: current.whyChooseUs.slice(0, -1) }))}><Trash2 className="mr-2 size-4" />Remove last reason</Button>}
      </section>

      <section className="space-y-4 rounded-lg border bg-background p-5">
        <div><h2 className="text-lg font-semibold">Icon library</h2><p className="text-sm text-muted-foreground">Use Lucide icon names or attach an SVG file for a custom icon.</p></div>
        {settings.icons.map((icon, index) => (
          <div key={`icon-${index}`} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_auto_1.5fr] sm:items-end">
            <label className="grid gap-1.5 text-sm font-medium">Icon name <Input value={icon.name} onChange={(event) => setSettings((current) => ({ ...current, icons: current.icons.map((entry, currentIndex) => currentIndex === index ? { ...entry, name: event.target.value } : entry) }))} /></label>
            <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium hover:bg-muted">Upload SVG<input type="file" accept="image/svg+xml,.svg" className="sr-only" onChange={(event) => { void uploadSvg(index, event.target.files?.[0]); event.target.value = ''; }} /></label>
            <label className="grid gap-1.5 text-sm font-medium">SVG markup (optional)<Textarea rows={2} value={icon.svg} onChange={(event) => setSettings((current) => ({ ...current, icons: current.icons.map((entry, currentIndex) => currentIndex === index ? { ...entry, svg: event.target.value } : entry) }))} placeholder="Paste SVG markup" /></label>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => setSettings((current) => ({ ...current, icons: [...current.icons, { name: `CustomIcon${current.icons.length + 1}`, svg: '' }] }))}><Plus className="mr-2 size-4" />Add icon</Button>
      </section>
    </div>
  );
}
