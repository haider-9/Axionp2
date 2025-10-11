'use client';

import React, { useState } from 'react';
import PageHeader from '@/components/PageHeader';
import DealerCard from '@/components/DealerCard';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { toast } from 'sonner';

export default function DealersPage() {
  const dealers = [
    { name: 'Fanar', city: 'Lahore', image: '/distributors/fanar.png' },
    { name: 'Islamabad Lights', city: 'Islamabad', image: '/distributors/islamabad-lights.png' },
    { name: 'Massivelight', city: 'Karachi', image: '/distributors/massivelight.png' },
    { name: 'Roshnilights', city: 'Islamabad', image: '/distributors/roshnilights.png' },
  ];

  const [form, setForm] = useState({ name: '', email: '', city: '', phone: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    // Build message text
    const text = `Dealer request from ${form.name}%0AEmail: ${form.email}%0APhone: ${form.phone}%0ACity: ${form.city}%0AMessage: ${form.message}`;

    try {
      // Still POST to internal API for logging (non-blocking)
      fetch('/api/dealers/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).catch((err) => console.error('Logging dealer signup failed', err));

      const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP || '';
      if (!whatsappNumber) {
        toast.error('WhatsApp number not configured. Please contact support.');
        setIsSubmitting(false);
        return;
      }

      // Normalize number (remove non-digits)
      const cleaned = whatsappNumber.replace(/\D/g, '');

      const waUrl = `https://wa.me/${cleaned}?text=${encodeURIComponent(
        `Dealer request from ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nCity: ${form.city}\nMessage: ${form.message}`,
      )}`;

      // Open WhatsApp in a new tab/window
      window.open(waUrl, '_blank');

      toast.success('Opening WhatsApp...');
      setForm({ name: '', email: '', city: '', phone: '', message: '' });
                  <div className="mt-6 rounded-2xl overflow-hidden border border-gray-100 shadow-sm lg:h-[560px]">
                    <Image src="/collection-3.jpg" alt="Dealers" width={1200} height={560} className="w-full h-full object-cover" />
                  </div>
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title="Dealers"
        titleHighlight="Network"
        subtitle="Trusted partners across Pakistan"
      />

      <div className="max-w-[85rem] mx-auto px-4 py-10 space-y-10">
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dealers.map((d) => (
                <DealerCard key={d.name} name={d.name} city={d.city} imageSrc={d.image} />
              ))}
            </div>

            <div className="mt-6 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <Image
                src="/collection-3.jpg"
                alt="Dealers"
                width={1200}
                height={200}
                className="w-full object-cover"
              />
            </div>
          </div>

          <aside className="space-y-6">
            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
              <h3 className="text-xl font-semibold">Want to be a dealer?</h3>
              <p className="text-sm text-gray-600">
                Fill the form and our team will contact you to discuss partnership opportunities.
              </p>
            </div>

          
              <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white border border-gray-100 rounded-2xl shadow-sm lg:h-[560px] overflow-auto">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="mt-2 h-10"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="mt-2 h-10"
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="mt-2 h-10"
                />
              </div>

              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  className="mt-2 h-10"
                />
              </div>

              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  className="mt-2 min-h-[120px]"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-(--color-logo) hover:bg-(--color-logo)/90 w-full"
              >
                {isSubmitting ? 'Sending...' : 'Submit Dealer Request'}
              </Button>
            </form>
          </aside>
        </section>
      </div>
    </div>
  );
}
