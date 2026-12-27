'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Marquee, MarqueeContent, MarqueeItem } from '@/components/ui/marquee';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { getSiteUrl } from '@/lib/sitemap';
import type { ServiceItem } from '@/lib/services';
import LightingStandardsSection from '@/components/services/LightingStandardsSection';
import DeliveredProjectsSection from '@/components/services/DeliveredProjectsSection';

const siteUrl = getSiteUrl();
const servicesUrl = `${siteUrl}/services`;

const servicesFaqs = [
  { question: 'What lighting services does Axion provide?', answer: 'We handle lighting design, material planning, supply, installation, and handover. Available services include indoor and outdoor lighting, facade lighting, linear profiles, stretch ceilings, and project specific systems.' },
  { question: 'Can you help choose the right lighting service for my project?', answer: 'Yes. Share your project type, location, plans, and current stage through the quotation form. Our team can recommend a suitable scope and products.' },
  { question: 'Do you provide both the fixtures and installation?', answer: 'Yes. Our team can coordinate fixtures, drivers, profiles, wiring, and installation so the selected products work together.' },
  { question: 'Which areas do you serve?', answer: 'Axion provides lighting design, supply, and installation across Pakistan. Share your city and project details so we can confirm availability.' },
  { question: 'How do I request a quote?', answer: 'Use the project quotation form on this page to tell us about your project, required services, stage, and city. Our team will follow up with next steps.' },
];

const projectTypes = [
  'Residential',
  'Commercial',
  'Hospitality',
  'Architectural',
  'Entertainment',
  'Government & institutional',
  'Landscape & outdoor',
  'Industrial & warehouse',
  'Retail & showrooms',
  'Healthcare',
  'Religious buildings',
];

const projectsDelivered = '700+';
const serviceStats = [
  { value: '15+', label: 'Years of experience', appearance: 'col-span-2 border-brand-strong bg-brand-strong text-white' },
  { value: projectsDelivered, label: 'Projects delivered', appearance: 'border-neutral-950 bg-white text-neutral-950' },
  { value: '200+', label: 'Products in our range', appearance: 'border-neutral-950 bg-neutral-950 text-white' },
  { value: '24/7', label: 'Support', appearance: 'border-neutral-950 bg-neutral-950 text-white' },
  { value: '1-year', label: 'Warranty', appearance: 'border-neutral-950 bg-white text-neutral-950' },
];

const quoteProjectTypes = [
  'Residential',
  'Commercial',
  'Hospitality',
  'Retail & Showrooms',
  'Industrial & Warehouses',
  'Architectural',
  'Entertainment',
  'Government & institutional',
  'Landscape & outdoor',
  'Healthcare',
  'Religious buildings',
  'Other',
];

const primaryTypes = new Set([
  'Residential',
  'Commercial',
  'Hospitality',
  'Retail & Showrooms',
  'Industrial & Warehouses',
]);

const projectTypeImages: Record<string, string> = {
  Residential: '/Living_Room_Modern1.jpg',
  Commercial: '/office.webp',
  Hospitality:
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=70',
  'Retail & Showrooms':
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=70',
  'Industrial & Warehouses':
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=70',
  Architectural:
    'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=800&q=70',
  Entertainment:
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=70',
  'Government & institutional': '/nab-academy.jpg',
  'Landscape & outdoor': '/landscapping.webp',
  Healthcare:
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=70',
  'Religious buildings':
    'https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=800&q=70',
  Other:
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=70',
};

const requirements = [
  'MEP design',
  'Material planning',
  'Electrical Installation',
  'Maintenance',
  'Facade lighting',
  'Outdoor & landscape',
  'Indoor lighting',
  'Linear profile',
  'Stretch fabric',
  'Fiber optic star ceiling',
  'Staircase lighting',
  'Other or not sure',
];

const requirementImages: Record<string, string> = {
  'MEP design': '/Living_Room_Modern1.jpg',
  'Material planning': '/Living_Room_Modern1.jpg',
  'Electrical Installation':
    'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=70',
  Maintenance: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=70',
  'Facade lighting':
    'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=800&q=70',
  'Outdoor & landscape': '/landscapping.webp',
  'Indoor lighting': '/Living_Room_Modern1.jpg',
  'Linear profile': '/Living_Room_Modern1.jpg',
  'Stretch fabric': '/Living_Room_Modern1.jpg',
  'Fiber optic star ceiling':
    'https://images.unsplash.com/photo-1516455590571-18256e5bb9ff?auto=format&fit=crop&w=800&q=70',
  'Staircase lighting': '/Living_Room_Modern1.jpg',
  'Other or not sure':
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=70',
};

const requirementGroups = [
  { title: 'Design and electrical', items: requirements.slice(0, 4) },
  { title: 'Lighting', items: requirements.slice(4, 8) },
  { title: 'Ceilings and special', items: requirements.slice(8) },
];

const stages = ['New Construction', 'Renovation', 'Finished Space', 'Just Planning', 'Other'];
const stageDescriptions: Record<string, string> = {
  'New Construction': 'Wiring can still be planned',
  Renovation: 'Existing space being changed',
  'Finished Space': 'Adding or upgrading lights',
  'Just Planning': 'Exploring ideas and budget',
  Other: 'Tell us a little more',
};

const cities = [
  'Islamabad',
  'Rawalpindi',
  'Lahore',
  'Karachi',
  'Peshawar',
  'Faisalabad',
  'Multan',
  'Other',
];

const wizardSteps: { id: Step; label: string }[] = [
  { id: 1, label: 'Project' },
  { id: 2, label: 'Scope' },
  { id: 3, label: 'Stage' },
  { id: 4, label: 'Contact' },
  { id: 5, label: 'Review' },
];

type Step = 1 | 2 | 3 | 4 | 5;

function isValidPhone(value: string) {
  const p = value.replace(/[\s-]/g, '');
  return /^(\+92|0092|92|0)3\d{9}$|^\+(?!92)\d{8,15}$/.test(p);
}

function ImageOptionCard({
  label,
  image,
  selected,
  onClick,
  multi = false,
}: {
  label: string;
  image: string;
  selected: boolean;
  onClick: () => void;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        'group relative isolate flex min-h-[132px] overflow-hidden rounded-lg border text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:min-h-[148px]',
        selected
          ? 'border-brand ring-2 ring-brand ring-offset-1'
          : 'border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md',
      )}
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(min-width: 1024px) 220px, (min-width: 640px) 33vw, 50vw"
        className={cn(
          'object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]',
          selected ? 'scale-[1.02]' : '',
        )}
      />
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 transition-colors duration-200',
          selected
            ? 'bg-gradient-to-t from-brand-ink/85 via-brand-ink/45 to-brand-ink/25'
            : 'bg-gradient-to-t from-black/75 via-black/35 to-black/15 group-hover:from-black/80 group-hover:via-black/40',
        )}
      />
      <span
        aria-hidden
        className={cn(
          'absolute right-3 top-3 flex h-5 w-5 items-center justify-center border shadow-sm backdrop-blur-sm transition-colors',
          multi ? 'rounded-[4px]' : 'rounded-full',
          selected
            ? 'border-brand bg-brand text-white'
            : 'border-white/60 bg-black/20 text-transparent group-hover:border-white/90',
        )}
      >
        {selected ? (
          multi ? (
            <Check className="h-3 w-3 stroke-[2.5]" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
          )
        ) : null}
      </span>
      <span className="relative z-10 flex w-full items-end justify-start p-2 text-left sm:p-2.5">
        <span className="text-[11px] font-semibold leading-snug text-white drop-shadow-sm sm:text-xs">
          {label}
        </span>
      </span>
    </button>
  );
}

export default function ServicesPage() {
  const whatsappNumber =
    (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '923174411140').replace(/\D/g, '') ||
    '923174411140';
  const [serviceList, setServiceList] = useState<ServiceItem[]>([]);
  const [showAllServices, setShowAllServices] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const scrollToSlide = (index: number) => {
    const cards = carouselRef.current?.querySelectorAll<HTMLElement>('[data-carousel-card]');
    const target = cards?.[index];
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    setActiveSlide(index);
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    const cards = el?.querySelectorAll<HTMLElement>('[data-carousel-card]');
    if (!el || !cards?.length) return;
    const containerLeft = el.getBoundingClientRect().left;
    const center = el.clientWidth / 2;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const distance = Math.abs(
        card.getBoundingClientRect().left - containerLeft + card.offsetWidth / 2 - center,
      );
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    setActiveSlide(nearest);
  };

  useEffect(() => {
    let cancelled = false;
    fetch('/api/services?view=cards')
      .then((response) => response.json())
      .then((result) => {
        if (!cancelled && result?.success && Array.isArray(result.data)) {
          setServiceList(result.data);
        }
      })
      .catch(() => {
        if (!cancelled) setServiceList([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleServices = showAllServices ? serviceList : serviceList.slice(0, 6);
  const remainingServices = serviceList.length - 6;

  // quote wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const wizardPanelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<Step>(1);
  const [showMoreTypes, setShowMoreTypes] = useState(false);
  const [projectType, setProjectType] = useState('');
  const [projectTypeOther, setProjectTypeOther] = useState('');
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
  const [requirementOther, setRequirementOther] = useState('');
  const [stage, setStage] = useState('');
  const [stageOther, setStageOther] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [cityOther, setCityOther] = useState('');
  const [contactNotes, setContactNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    if (!wizardOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [wizardOpen]);

  const visibleTypes = useMemo(() => {
    if (showMoreTypes) return quoteProjectTypes;
    return quoteProjectTypes.filter((t) => primaryTypes.has(t) || t === 'Other');
  }, [showMoreTypes]);

  const fullValue = (value: string, other: string) =>
    value === 'Other' ? other.trim() || 'Other' : value;
  const fullList = (values: string[], other: string) =>
    values.map((v) => (v === 'Other' ? other.trim() || 'Other' : v)).join(', ');

  const canContinue =
    step === 1
      ? !!projectType && (projectType !== 'Other' || !!projectTypeOther.trim())
      : step === 2
        ? selectedRequirements.length > 0 &&
          (!selectedRequirements.includes('Other') || !!requirementOther.trim())
        : step === 3
          ? !!stage && (stage !== 'Other' || !!stageOther.trim())
          : step === 4
            ? !!phone.trim() && (city !== 'Other' || !!cityOther.trim())
            : true;

  const resetWizard = () => {
    setStep(1);
    setMaxVisitedStep(1);
    setShowMoreTypes(false);
    setProjectType('');
    setProjectTypeOther('');
    setSelectedRequirements([]);
    setRequirementOther('');
    setStage('');
    setStageOther('');
    setContactName('');
    setPhone('');
    setCity('');
    setCityOther('');
    setContactNotes('');
    setError('');
    setIsSubmitting(false);
    setSubmitStatus('idle');
    setSubmitMessage('');
  };

  const openWizard = () => {
    setWizardOpen(true);
    setError('');
    window.setTimeout(() => {
      wizardPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      wizardPanelRef.current?.focus({ preventScroll: true });
    }, 60);
  };

  const goToStep = (target: Step) => {
    if (target <= maxVisitedStep) {
      setError('');
      setSubmitStatus('idle');
      setSubmitMessage('');
      setStep(target);
    }
  };

  const toggleRequirement = (value: string) => {
    setSelectedRequirements((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  };

  const goNext = () => {
    setError('');
    if (step === 4) {
      if (!isValidPhone(phone)) {
        setError('Enter a valid mobile number, for example 0300 1234567.');
        return;
      }
      setStep(5);
      setMaxVisitedStep(5);
      return;
    }
    if (step < 4) {
      const next = (step + 1) as Step;
      setStep(next);
      setMaxVisitedStep((prev) => (next > prev ? next : prev));
    }
  };

  const goBack = () => {
    setError('');
    setSubmitStatus('idle');
    setSubmitMessage('');
    if (step > 1) setStep((s) => (s - 1) as Step);
  };

  const handleSubmitQuote = async () => {
    setSubmitStatus('idle');
    setSubmitMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType: fullValue(projectType, projectTypeOther),
          requirements: selectedRequirements.map((req) =>
            req === 'Other' ? requirementOther.trim() || 'Other' : req,
          ),
          stage: fullValue(stage, stageOther),
          name: contactName.trim(),
          phone: phone.trim(),
          city: city ? fullValue(city, cityOther) : '',
          notes: contactNotes.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.success) {
        setSubmitStatus('error');
        setSubmitMessage(data?.error || 'Could not send your quotation request. Please try again.');
        return;
      }

      setSubmitStatus('success');
      setSubmitMessage(
        data.message || 'Quotation request sent. Our team will contact you shortly.',
      );
    } catch {
      setSubmitStatus('error');
      setSubmitMessage('Network error while sending your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const allSummaryRows: { label: string; value: string; editStep: Step }[] = [
    { label: 'Project type', value: fullValue(projectType, projectTypeOther), editStep: 1 },
    { label: 'Requirements', value: fullList(selectedRequirements, requirementOther), editStep: 2 },
    { label: 'Project stage', value: fullValue(stage, stageOther), editStep: 3 },
    { label: 'Phone', value: phone.trim(), editStep: 4 },
    { label: 'City', value: city ? fullValue(city, cityOther) : '', editStep: 4 },
  ];
  const summaryRows = allSummaryRows.filter((row) => !!row.value);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: servicesUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Axion Lights Services',
        itemListElement: serviceList.map((service, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: service.name,
          url: `${servicesUrl}/${service.slug}`,
        })),
      },
    ],
  };

  return (
    <div className="bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero — clean neutral black shade overlay */}
      <section className="relative isolate overflow-hidden bg-black text-white">
        <div className="absolute inset-0">
          <Image
            src="/Living_Room_Modern1.jpg"
            alt="Modern living room with architectural backlit stretch ceiling by Axion Lights"
            fill
            sizes="100vw"
            priority
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        </div>

        <div className="relative catalog-container flex min-h-[460px] flex-col items-center justify-end py-14 text-center sm:min-h-[540px] sm:py-20">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              Lighting design, supply, and installation.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Architectural lighting executed by our in-house team across Pakistan — from layout
              planning to final handover.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                size="lg"
                onClick={openWizard}
                className="h-11 bg-white px-6 text-slate-900 hover:bg-slate-100"
              >
                Request a quote
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 border-white/35 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white"
              >
                <Link href="/projects">View projects</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services grid — asymmetric editorial layout with images inside crisp architectural cards */}
      <section
        id="services"
        aria-labelledby="services-heading"
        className="scroll-mt-16 catalog-container py-16 sm:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="services-heading"
            className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl"
          >
            Our Services
          </h2>
          <p className="mt-3 text-base text-neutral-600">
            Select a service to see scope, process, and where it works best.
          </p>
        </div>

        {/* Mobile: professional swipeable carousel. Desktop: tidy grid. */}
        <div className="mt-10 md:hidden" hidden={!serviceList.length}>
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            role="region"
            tabIndex={0}
            aria-label="Services carousel"
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand [&::-webkit-scrollbar]:hidden"
          >
            {serviceList.map((service) => (
              <Link
                key={service.slug}
                data-carousel-card
                href={`/services/${service.slug}`}
                className="group flex w-[82%] max-w-[320px] shrink-0 snap-center flex-col overflow-hidden rounded-lg bg-slate-100 transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <Image
                    src={
                      service.cardImage ||
                      service.mainImage ||
                      service.image ||
                      '/404-error-page.jpg'
                    }
                    alt={service.imageAlt || service.name}
                    fill
                    sizes="82vw"
                    className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="text-base font-semibold leading-snug text-neutral-900">
                    {service.mainHeading || service.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600">
                    {service.shortDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label="Previous service"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-neutral-700 transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <div className="flex items-center gap-1.5">
              {serviceList.map((service, index) => (
                <button
                  key={service.slug}
                  type="button"
                  onClick={() => scrollToSlide(index)}
                  aria-label={`Go to ${service.name}`}
                  aria-current={activeSlide === index ? 'true' : undefined}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    activeSlide === index ? 'w-5 bg-brand' : 'w-1.5 bg-slate-300',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide + 1)}
              disabled={activeSlide === serviceList.length - 1}
              aria-label="Next service"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-neutral-700 transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-neutral-500">Swipe to explore services</p>
        </div>

        <div className="mx-auto mt-10 hidden max-w-6xl gap-5 md:grid md:grid-cols-2 lg:grid-cols-4">
          {visibleServices.map((service) => (
            <div key={service.slug} className="flex flex-col gap-3">
              <Link
                href={`/services/${service.slug}`}
                className="group block overflow-hidden rounded-lg transition-shadow duration-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <div className="relative h-93 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={
                      service.cardImage ||
                      service.mainImage ||
                      service.image ||
                      '/404-error-page.jpg'
                    }
                    alt={service.imageAlt || service.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover object-center transition-transform duration-300 ease-in-out group-hover:scale-[1.02]"
                  />
                </div>
              </Link>

              <h3 className="text-base mt-2 mb-2 font-semibold leading-snug text-neutral-900">
                {service.mainHeading || service.name}
              </h3>
            </div>
          ))}
        </div>
        {remainingServices > 0 && (
          <div className="mt-10 hidden justify-center md:flex">
            <button
              type="button"
              onClick={() => setShowAllServices((v) => !v)}
              aria-expanded={showAllServices}
              className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-6 text-sm font-medium text-neutral-900 transition-colors hover:border-brand hover:bg-brand-tint hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              {showAllServices ? 'Show Less' : 'Show More'}
            </button>
          </div>
        )}
      </section>

      {/* Applications marquee — full-width black strip */}
      <section
        aria-label="Project types we light"
        className="w-full overflow-hidden bg-black py-4 text-white sm:py-5"
      >
        <Marquee className="w-full">
          <MarqueeContent speed={45} autoFill pauseOnHover>
            {projectTypes.map((type) => (
              <MarqueeItem
                key={type}
                className="mx-0 flex items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
              >
                <span className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.18em] text-white sm:text-sm">
                  {type}
                </span>
                <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-white/50" />
              </MarqueeItem>
            ))}
          </MarqueeContent>
        </Marquee>
      </section>

      <LightingStandardsSection />
      <DeliveredProjectsSection />

      {/* Why Axion */}
      <section
        id="why-axion"
        aria-labelledby="why-axion-heading"
        className="scroll-mt-16 bg-white"
      >
        <div className="catalog-container grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2
              id="why-axion-heading"
              aria-labelledby="why-axion-title"
              className="text-4xl font-bold leading-[1.04] tracking-tight text-neutral-950 sm:text-5xl lg:text-[clamp(3.5rem,5.5vw,5rem)]"
            >
              <span id="why-axion-title">
                <span className="lg:block">Why</span>{' '}
                <span className="lg:block">choose</span>{' '}
                <span className="text-brand-strong">Us</span>
              </span>
              <Link
                href="/about"
                aria-label="Learn more about Axion"
                className="ml-3 inline-flex size-11 items-center justify-center rounded-full bg-neutral-950 align-middle text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand lg:size-14"
              >
                <ArrowRight className="size-5 lg:size-7" aria-hidden />
              </Link>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-600">
              Lighting design, supply and installation by one in-house team across Pakistan.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:gap-4">
            {serviceStats.map(({ value, label, appearance }) => (
              <div key={label} className={cn('flex min-w-0 flex-col justify-center rounded-xl border-2 p-4 sm:px-6 sm:py-5', appearance)}>
                <dt className="text-sm leading-snug sm:text-base">{label}</dt>
                <dd className="order-first mb-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="services-faq-heading" className="catalog-container py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[63rem]">
          <h2 id="services-faq-heading" className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {servicesFaqs.map(({ question, answer }, index) => (
              <details key={question} open={index === 0} className="py-5">
                <summary className="cursor-pointer text-base font-semibold leading-snug text-neutral-900 sm:text-lg">
                  {question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Quote & sales support */}
      <section
        id="quote-wizard"
        aria-labelledby="quote-heading"
        className="scroll-mt-16 bg-brand-ink text-white"
      >
        <div className="catalog-container py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="quote-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Get a project quotation
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80">
              Share a few project details and our sales team will respond on WhatsApp with next
              steps and pricing guidance.
            </p>
          </div>
          <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  "Hi Axion, I'd like to ask about your lighting products and services.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                WhatsApp
              </a>
              <a
                href="tel:+923174411140"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Phone className="h-4 w-4" aria-hidden />
                +92 317 4411140
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-lg border border-white/20 bg-white/[0.06] p-6">
                <div>
                  <h3 className="text-lg font-semibold text-white">Product advice</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    Need help choosing fixtures, profiles, or drivers for a room? Message the team
                    directly.
                  </p>
                </div>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    "Hi Axion, I'd like some product information.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex h-10 w-fit items-center gap-2 rounded-md border border-white/30 px-4 text-sm font-medium text-white transition-colors hover:bg-white hover:text-neutral-900"
                >
                  Ask on WhatsApp
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>

              <div className="flex flex-col justify-between rounded-lg bg-white p-6 text-slate-900">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">Full project quote</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    Four quick steps, then review. Prefer to talk?
                    to our team.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="brand"
                  onClick={openWizard}
                  className="mt-6 h-10 w-fit px-4"
                >
                  Start quote
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </div>
          </div>

          {wizardOpen && (
              <div
                ref={wizardPanelRef}
                id="quote-form-panel"
                tabIndex={-1}
                aria-label="Project quotation wizard"
                className="mt-8 grid max-h-[calc(100dvh-2rem)] scroll-mt-20 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_18px_45px_rgba(15,23,42,0.12)] focus:outline-none lg:grid-cols-[195px_minmax(0,1fr)] lg:grid-rows-1 xl:grid-cols-[220px_minmax(0,1fr)]"
              >
              {/* Left split rail — vertical step tracker & live summary */}
              <aside className="flex flex-col justify-between border-b border-slate-200 bg-[#0b0c0e] p-4 text-white sm:p-5 lg:border-b-0 lg:border-r lg:border-slate-200 lg:p-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-white">
                      Your project brief
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setWizardOpen(false);
                        resetWizard();
                      }}
                      className="text-xs font-medium text-neutral-500 hover:text-neutral-900 lg:hidden"
                    >
                      Close
                    </button>
                  </div>

                  <ol className="mt-3 grid grid-cols-4 gap-2 lg:grid-cols-1 lg:gap-3">
                    {wizardSteps.map((s) => {
                      const isActive = step === s.id;
                      const isComplete = step > s.id || (s.id < maxVisitedStep && !isActive);
                      const isClickable = s.id <= maxVisitedStep;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => goToStep(s.id)}
                            disabled={!isClickable}
                            className={cn(
                              'flex w-full min-w-0 flex-col items-center gap-1 rounded-md px-1 py-2 text-center text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:flex-row lg:gap-3 lg:px-2 lg:text-left',
                              isActive
                                ? 'bg-brand-tint font-semibold text-neutral-900'
                                : isComplete
                                  ? 'font-medium text-neutral-700 hover:bg-slate-100'
                                  : 'cursor-default text-slate-400',
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors',
                                isActive
                                  ? 'border-brand bg-brand text-white'
                                  : isComplete
                                    ? 'border-brand bg-white text-brand'
                                    : 'border-slate-300 bg-white text-slate-400',
                              )}
                            >
                              {isComplete && !isActive ? (
                                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                              ) : (
                                s.id
                              )}
                            </span>
                            <span className="hidden min-w-0 lg:inline">{s.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="mt-5 hidden border-t border-white/15 pt-4 text-xs text-white/70 lg:block">
                  <p>Prefer to talk directly?</p>
                  <a
                    href="tel:+923174411140"
                    className="mt-1 inline-block font-semibold text-white hover:text-brand"
                  >
                    +92 317 4411140
                  </a>
                </div>
              </aside>

              {/* Right main workspace */}
              <div className="flex min-w-0 flex-col justify-between bg-white">
                <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-7">
                  <p className="text-xs font-medium tabular-nums text-slate-400">
                    Step {step} of {wizardSteps.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setWizardOpen(false);
                      resetWizard();
                    }}
                    className="hidden text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900 lg:inline-block"
                  >
                    Close
                  </button>
                </div>

                {/* Step body */}
                <div className="min-h-[300px] flex-1 px-5 py-5 sm:px-6 sm:py-6">
                  {step === 1 && (
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
                        What kind of project is it?
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600">
                        Choose one.
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {visibleTypes.map((type) => (
                          <ImageOptionCard
                            key={type}
                            label={type}
                            image={projectTypeImages[type] ?? projectTypeImages.Other}
                            selected={projectType === type}
                            onClick={() => {
                              setProjectType(type);
                              if (type !== 'Other') setProjectTypeOther('');
                            }}
                          />
                        ))}
                      </div>
                      {!showMoreTypes && (
                        <button
                          type="button"
                          onClick={() => setShowMoreTypes(true)}
                          className="mt-4 text-sm font-medium text-brand underline-offset-4 hover:underline"
                        >
                          Show more project types
                        </button>
                      )}
                      {projectType === 'Other' && (
                        <label className="mt-5 block max-w-md">
                          <span className="text-sm font-medium text-slate-800">
                            Specify project type
                          </span>
                          <Input
                            value={projectTypeOther}
                            onChange={(e) => setProjectTypeOther(e.target.value)}
                            placeholder="e.g. Sports facility, Exhibition hall"
                            className="mt-1.5 h-10"
                          />
                        </label>
                      )}
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
                        What do you need?
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600">
                        Choose all that apply.
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <div className="mt-3 space-y-3 sm:col-span-2 lg:col-span-3">
                          {requirementGroups.map(group => (
                            <fieldset key={group.title}>
                              <legend className="mb-1.5 text-xs font-semibold text-neutral-800">{group.title}</legend>
                              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {group.items.map(req => {
                                  const selected = selectedRequirements.includes(req);
                                  return (
                                    <button key={req} type="button" aria-pressed={selected} onClick={() => toggleRequirement(req)}
                                      className={cn(
                                        'flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-1.5 py-1 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                                        selected ? 'border-brand bg-brand-tint' : 'border-slate-200 hover:border-slate-300',
                                      )}>
                                      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md bg-slate-100">
                                        <Image src={requirementImages[req]} alt="" fill sizes="32px" className="object-cover" />
                                      </span>
                                      <span className="min-w-0 flex-1 leading-snug">{req}</span>
                                      <span aria-hidden="true" className={cn('mr-1 flex size-4 shrink-0 items-center justify-center rounded-[3px] border', selected ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-white')}>
                                        {selected && <Check className="size-3 stroke-[3]" />}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </fieldset>
                          ))}
                        </div>
                      </div>
                      {selectedRequirements.includes('Other or not sure') && (
                        <label className="mt-5 block max-w-md">
                          <span className="text-sm font-medium text-slate-800">
                            Describe your requirement
                          </span>
                          <Input
                            value={requirementOther}
                            onChange={(e) => setRequirementOther(e.target.value)}
                            placeholder="Tell us what you need"
                            className="mt-1.5 h-10"
                          />
                        </label>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
                        What stage are you at?
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600">
                        This helps us plan wiring and site visits.
                      </p>
                      <div className="mt-4 grid gap-1.5">
                        {stages.map((s) => (
                          <button key={s} type="button" aria-pressed={stage === s}
                            onClick={() => { setStage(s); if (s !== 'Other') setStageOther(''); }}
                            className={cn(
                              'flex min-h-[50px] flex-col justify-center rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                              stage === s ? 'border-brand bg-sky-100/80 ring-1 ring-brand' : 'border-slate-200 bg-white hover:border-slate-300',
                            )}>
                            <span className="text-sm font-medium leading-snug text-neutral-900">{s === 'Finished Space' ? 'Finished space' : s}</span>
                            <span className="mt-0.5 text-xs leading-snug text-neutral-500">{stageDescriptions[s]}</span>
                          </button>
                        ))}
                      </div>
                      {stage === 'Other' && (
                        <label className="mt-5 block max-w-md">
                          <span className="text-sm font-medium text-slate-800">
                            Specify project stage
                          </span>
                          <Input
                            value={stageOther}
                            onChange={(e) => setStageOther(e.target.value)}
                            placeholder="Describe the current stage"
                            className="mt-1.5 h-10"
                          />
                        </label>
                      )}
                    </div>
                  )}

                  {step === 4 && (
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
                        How can we reach you?
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600">
                        We reply on WhatsApp.
                      </p>
                      <div className="mt-5 grid max-w-2xl gap-x-3 gap-y-2.5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="quote-name" className="block text-xs font-medium text-slate-800">
                            Your name
                          </label>
                          <Input id="quote-name" value={contactName} onChange={event => setContactName(event.target.value)}
                            autoComplete="name" className="mt-1 h-9" />
                        </div>
                        <div>
                          <label
                            htmlFor="quote-phone"
                            className="block text-xs font-medium text-slate-800"
                          >
                            Phone or WhatsApp number <span className="text-red-600">*</span>
                          </label>
                          <Input
                            id="quote-phone"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (error) setError('');
                            }}
                            placeholder="0300 1234567"
                            inputMode="tel"
                            autoComplete="tel"
                            aria-invalid={!!error}
                            className="mt-1 h-9"
                          />
                          {error && (
                            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                              {error}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="quote-city"
                            className="block text-xs font-medium text-slate-800"
                          >
                            City <span className="font-normal text-neutral-500">(optional)</span>
                          </label>
                          <Select
                            value={city}
                            onValueChange={(value) => {
                              setCity(value);
                              if (value !== 'Other') setCityOther('');
                            }}
                          >
                            <SelectTrigger id="quote-city" className="mt-1 h-9 w-full">
                              <SelectValue placeholder="Select a city" />
                            </SelectTrigger>
                            <SelectContent>
                              {cities.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <label htmlFor="quote-notes" className="sm:col-span-2">
                          <span className="block text-xs font-medium text-slate-800">Anything else? (optional)</span>
                          <Textarea id="quote-notes" value={contactNotes} onChange={event => setContactNotes(event.target.value)}
                            placeholder="Area size, rooms, timeline" rows={2} maxLength={1000}
                            className="mt-1 min-h-12 resize-y" />
                        </label>

                        {city === 'Other' && (
                          <div className="sm:col-span-2">
                            <label
                              htmlFor="quote-city-other"
                              className="block text-sm font-medium text-slate-800"
                            >
                              Enter your city <span className="text-red-600">*</span>
                            </label>
                            <Input
                              id="quote-city-other"
                              value={cityOther}
                              onChange={(e) => setCityOther(e.target.value)}
                              placeholder="e.g. Gujranwala"
                              className="mt-1.5 h-10 max-w-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {step === 5 && (
                    <div>
                      {submitStatus === 'success' ? (
                        <div role="status">
                          <div className="rounded-xl bg-brand px-5 py-6 text-center text-white sm:px-8">
                            <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-white text-brand">
                              <CheckCircle2 className="size-7" aria-hidden />
                            </span>
                            <h3 className="mt-3 text-xl font-semibold">Thank you{contactName.trim() ? `, ${contactName.trim()}` : ''}</h3>
                            <p className="mt-1 text-sm text-white/90">Your quote request is with our team.</p>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-[1.15fr_0.85fr]">
                            <section aria-label="What happens next" className="px-1 py-2">
                              <h4 className="text-sm font-semibold text-neutral-900">What happens next</h4>
                              <ol className="mt-3 space-y-3">
                                {[
                                  ['Request received', 'Just now'],
                                  ['We message you on WhatsApp', `Within one working day, on ${phone.trim()}`],
                                  ['Details or site visit', 'We confirm measurements and needs'],
                                  ['Your quotation', 'Sent to you for review'],
                                ].map(([title, description], index) => (
                                  <li key={title} className="relative flex gap-2.5 text-xs">
                                    <span aria-hidden className={cn('relative mt-0.5 flex size-3 shrink-0 rounded-full border', index === 0 ? 'border-brand bg-brand' : 'border-brand bg-white')} />
                                    <span><strong className="block font-semibold text-neutral-900">{title}</strong><span className="mt-0.5 block leading-snug text-neutral-600">{description}</span></span>
                                  </li>
                                ))}
                              </ol>
                            </section>
                            <section aria-label="Your request" className="rounded-xl bg-slate-100 p-4">
                              <h4 className="text-sm font-semibold text-neutral-900">Your request</h4>
                              <dl className="mt-2 space-y-2 text-xs">
                                {[
                                  ['Project', fullValue(projectType, projectTypeOther)],
                                  ['Services', fullList(selectedRequirements, requirementOther)],
                                  ['Stage', fullValue(stage, stageOther)],
                                  ['City', city ? fullValue(city, cityOther) : 'Not specified'],
                                ].map(([label, value]) => (
                                  <div key={label}><dt className="text-neutral-500">{label}</dt><dd className="mt-0.5 font-medium text-neutral-900">{value}</dd></div>
                                ))}
                              </dl>
                            </section>
                          </div>

                          <div className="mt-5 flex flex-wrap justify-center gap-2">
                            <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi Axion, I have sent a quotation request for ${fullValue(projectType, projectTypeOther)}. I would like to share photos or plans.`)}`}
                              target="_blank" rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center rounded-md bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                              Send photos or plans on WhatsApp
                            </a>
                            <button type="button" onClick={resetWizard}
                              className="inline-flex min-h-10 items-center rounded-md border border-slate-200 px-4 text-xs font-semibold text-neutral-900 hover:bg-slate-50">
                              Start another request
                            </button>
                          </div>
                        </div>
                      ) : (
                      <>
                      <h3 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
                        Review quotation request
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600">
                        Confirm your details below, then send your request to our sales team.
                      </p>

                      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70">
                        <dl className="divide-y divide-slate-200">
                          {summaryRows.map((row) => (
                            <div
                              key={row.label}
                              className="flex flex-col gap-1 px-5 py-3.5 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4"
                            >
                              <dt className="text-sm font-medium text-neutral-500">{row.label}</dt>
                              <dd className="text-sm font-medium text-slate-900">{row.value}</dd>
                              {submitStatus !== 'success' && (
                                <button
                                  type="button"
                                  onClick={() => goToStep(row.editStep)}
                                  className="w-fit text-xs font-semibold text-brand hover:underline"
                                >
                                  Edit
                                </button>
                              )}
                            </div>
                          ))}
                        </dl>
                      </div>

                      {submitStatus === 'error' && (
                        <p className="mt-4 text-sm font-medium text-red-600" role="alert">
                          {submitMessage}
                        </p>
                      )}

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                          <Button
                            type="button"
                            variant="brand"
                            size="lg"
                            disabled={isSubmitting}
                            onClick={handleSubmitQuote}
                            className="h-11 px-6"
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                                Sending request…
                              </>
                            ) : (
                              <>
                                Send quotation request
                                <ArrowRight className="h-4 w-4" aria-hidden />
                              </>
                            )}
                          </Button>
                      </div>
                      </>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer controls */}
                <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={goBack}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-slate-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      step === 1 && 'invisible',
                    )}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                    Back
                  </button>

                  {step < 5 ? (
                    <Button
                      type="button"
                      variant="brand"
                      onClick={goNext}
                      disabled={!canContinue}
                      className="h-10 px-5"
                    >
                      {step === 4 ? 'Review request' : 'Continue'}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        resetWizard();
                        setWizardOpen(false);
                      }}
                      className="text-sm font-medium text-neutral-600 underline-offset-4 hover:text-neutral-900 hover:underline"
                    >
                      Start over
                    </button>
                  )}
                </div>
              </div>
              </div>
          )}
        </div>
      </section>
    </div>
  );
}
