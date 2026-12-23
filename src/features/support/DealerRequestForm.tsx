'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const fields = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', required: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'city', label: 'City', type: 'text', autoComplete: 'address-level2', required: true },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'tel', required: false },
] as const;

export default function DealerRequestForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [form, setForm] = useState({ name: '', email: '', city: '', phone: '', message: '' });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = [
      `Dealer request from ${form.name}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      `City: ${form.city}`,
      `Message: ${form.message}`,
    ].join('\n');

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );
    // Keep the existing dealer request endpoint informed while the customer completes the WhatsApp handoff.
    void fetch('/api/dealers/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    }).catch(() => console.error('Could not record dealer request'));
    toast.success('Opening WhatsApp');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, type, autoComplete, required }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={`dealer-${name}`}>{label}</Label>
            <Input
              id={`dealer-${name}`}
              name={name}
              type={type}
              autoComplete={autoComplete}
              required={required}
              value={form[name]}
              onChange={(event) =>
                setForm((current) => ({ ...current, [name]: event.target.value }))
              }
            />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Label htmlFor="dealer-message">Tell us about your business (optional)</Label>
        <Textarea
          id="dealer-message"
          name="message"
          rows={4}
          value={form.message}
          onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
        />
      </div>
      <Button type="submit" variant="brand" className="w-full sm:w-auto">
        Continue to WhatsApp <ArrowUpRight aria-hidden />
      </Button>
    </form>
  );
}
