'use client';

import Image from 'next/image';
import { useRef, useState, type FormEvent } from 'react';
import { Check, Loader2 } from 'lucide-react';
import {
  FaBuilding,
  FaGear,
  FaHammer,
  FaHelmetSafety,
  FaHouseChimneyWindow,
  FaPaintRoller,
  FaWrench,
} from 'react-icons/fa6';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const steps = [
  ['Project', 'What kind of project is it?', 'Choose one.'],
  ['Services', 'Which services do you need?', 'Choose one or more.'],
  ['Stage', 'What stage is the project at?', 'Choose one.'],
  ['Contact', 'How can we reach you?', 'We reply on WhatsApp.'],
];
const reviewStep = steps.length;

const projectTypes = [
  ['Residential', 'cove-ceiling-lighting', '/prodcut-7.jpg'],
  ['Commercial', 'office-lighting', '/pics/retail_project.webp'],
  ['Hospitality', 'decorative-pendant-lighting', '/fancy.jpeg'],
  ['Retail & showrooms', 'stretch-fabric', '/pics/hospitality_project.webp'],
  ['Industrial', 'mep-design', '/nab-academy.jpg'],
  ['Government', 'magnetic-track-lighting', '/pics/gallery_project.webp'],
  ['Landscape & outdoor', 'facade-lighting', '/services/facade-light-installation.jpg'],
  ['Other', 'linear-profile', ''],
];

const serviceGroups = [
  {
    label: 'Architectural features',
    services: [
      'Linear profile lighting',
      'Stretch fabric lighting',
      'Cove & ceiling lighting',
      'Decorative pendant lighting',
    ],
  },
  {
    label: 'Indoor & workspace',
    services: [
      'Magnetic track lighting',
      'Office lighting',
      'Hospitality lighting',
      'Retail & gallery lighting',
    ],
  },
  {
    label: 'Design, outdoor & industrial',
    services: [
      'MEP design & material planning',
      'Facade lighting installation',
      'Landscape lighting',
      'Industrial lighting',
    ],
  },
];

const stages = [
  {
    label: 'Planning',
    icon: (
      <>
        <FaHouseChimneyWindow className="absolute top-1 left-0 size-11" />
        <FaHelmetSafety className="absolute right-0 bottom-0 size-8 rounded-full bg-white p-0.5 group-aria-pressed:bg-brand" />
      </>
    ),
  },
  {
    label: 'Under construction',
    icon: (
      <>
        <FaBuilding className="absolute top-2 left-0 size-10" />
        <FaHammer className="absolute right-0 bottom-1 size-8 -rotate-90 rounded-md bg-white p-0.5 group-aria-pressed:bg-brand" />
      </>
    ),
  },
  { label: 'Renovation', icon: <FaPaintRoller className="size-12 -rotate-[25deg]" /> },
  {
    label: 'Ready to install',
    icon: (
      <>
        <FaGear className="size-13" />
        <FaWrench className="absolute right-0 bottom-0 size-11 rounded-full bg-white p-1 group-aria-pressed:bg-brand" />
      </>
    ),
  },
];

const cities = ['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 'Faisalabad', 'Multan'];
const phonePattern = /^(\+92|0092|92|0)3\d{9}$|^\+(?!92)\d{8,15}$/;
const initialBrief = {
  project: '',
  otherProject: '',
  services: [] as string[],
  stage: '',
  name: '',
  phone: '',
  city: '',
  otherCity: '',
  notes: '',
};

const panel =
  'overflow-hidden rounded-md border border-[var(--services-line)] bg-white shadow-[0_16px_46px_var(--swatch-outline)]';
const choice =
  'rounded-md border border-neutral-950 bg-white text-neutral-950 transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white';
const action = 'h-11 px-5 text-sm font-semibold sm:px-6';
const back = 'border-brand bg-white text-brand hover:bg-brand-tint hover:text-brand';
const input = 'mt-2 h-12 border-slate-300 px-3 shadow-none';

type SummaryRow = { label: string; value: string; editStep: number; field?: string };

function Confirmation({
  name,
  phone,
  reference,
  rows,
  whatsapp,
  onReset,
}: {
  name: string;
  phone: string;
  reference: string;
  rows: SummaryRow[];
  whatsapp: string;
  onReset: () => void;
}) {
  const timeline = [
    ['Request received', 'Just now'],
    ['We message you on WhatsApp', `Within one working day, on ${phone}`],
    ['Details or site visit', 'We confirm measurements and needs'],
    ['Your quotation', 'Sent to you for review'],
  ];
  const message = `Hi Axion, I’d like to share photos or plans for my quotation request ${reference}.`;

  return (
    <div className={`${panel} p-4 text-sm sm:p-6`}>
      <div
        role="status"
        className="flex flex-col items-center rounded-md bg-brand p-6 text-center text-white"
      >
        <span className="grid size-12 place-items-center rounded-full bg-white text-brand">
          <Check aria-hidden size={22} />
        </span>
        <h2
          data-step-heading
          tabIndex={-1}
          className="outline-none mt-3 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]"
        >
          {name ? `Thank you, ${name}` : 'Thank you'}
        </h2>
        <p className="mt-1">Your quote request is with our team.</p>
        <p className="mt-3 rounded-full bg-black px-3.5 py-1 text-xs font-medium">
          Reference {reference}
        </p>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section>
          <h3 className="font-semibold">What happens next</h3>
          <ol className="mt-3 space-y-3.5">
            {timeline.map(([title, detail], index) => (
              <li key={title} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className={cn(
                    'mt-1 size-3 shrink-0 rounded-full border-2 border-brand',
                    index === 0 && 'bg-brand',
                  )}
                />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-xs leading-relaxed text-[var(--services-muted)]">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="min-w-0 rounded-md bg-[var(--services-surface)] p-4">
          <h3 className="font-semibold">Your request</h3>
          <dl className="mt-2 space-y-2 [overflow-wrap:anywhere]">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="text-xs text-[var(--services-muted)]">{row.label}</dt>
                <dd className="whitespace-pre-line font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        {whatsapp && (
          <Button asChild className={`${action} h-auto min-h-11 whitespace-normal text-center`}>
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
            >
              Send photos or plans on WhatsApp
            </a>
          </Button>
        )}
        <Button type="button" variant="outline" className={`${action} ${back}`} onClick={onReset}>
          Start another request
        </Button>
      </div>
    </div>
  );
}

export default function QuotationWizard({
  whatsapp,
  hero,
  photos,
}: {
  whatsapp: string;
  hero: string;
  photos: Record<string, string>;
}) {
  const [step, setStep] = useState(0);
  const [brief, setBrief] = useState(initialBrief);
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState('');
  const [editingReview, setEditingReview] = useState(false);
  const [error, setError] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const reviewing = step === reviewStep;
  const projectType = brief.project === 'Other' ? brief.otherProject.trim() : brief.project;
  const city = brief.city === 'Other' ? brief.otherCity.trim() : brief.city;
  const name = brief.name.trim();
  const phone = brief.phone.trim();
  const summary = [
    projectType,
    brief.services.length ? `${brief.services.length} selected` : '',
    brief.stage,
    name || phone,
  ];
  const rows: SummaryRow[] = [
    { label: 'Project', value: projectType, editStep: 0 },
    { label: 'Services', value: brief.services.join(', '), editStep: 1 },
    { label: 'Stage', value: brief.stage, editStep: 2 },
    {
      label: 'Contact',
      value: [name, phone].filter(Boolean).join(', '),
      editStep: 3,
      field: 'name',
    },
    { label: 'City', value: city || 'None', editStep: 3, field: 'city' },
    { label: 'Notes', value: brief.notes.trim() || 'None', editStep: 3, field: 'notes' },
  ];
  const validation = [
    !projectType &&
      (brief.project ? 'Please specify your project type.' : 'Choose a project type to continue.'),
    !brief.services.length && 'Choose at least one service to continue.',
    !brief.stage && 'Choose your project stage to continue.',
    !phonePattern.test(phone.replace(/[\s-]/g, ''))
      ? 'Enter a valid mobile number, for example 0300 1234567.'
      : brief.city === 'Other' && !city && 'Please enter your city.',
  ];

  function update(values: Partial<typeof initialBrief>) {
    setBrief((current) => ({ ...current, ...values }));
    setError('');
  }

  function navigate(target: number, fromReview = false, field?: string) {
    setError('');
    setEditingReview(fromReview);
    setStep(target);
    requestAnimationFrame(() => {
      const wrapper = panelRef.current;
      if (!wrapper) return;
      const focusTarget = wrapper.querySelector<HTMLElement>(
        field ? `[name="${field}"]` : '[data-step-heading]',
      );
      focusTarget?.focus({ preventScroll: true });
      if (field) focusTarget?.scrollIntoView({ block: 'nearest' });
      else if (wrapper.getBoundingClientRect().top < 0) wrapper.scrollIntoView({ block: 'start' });
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || reference) return;
    const invalid = validation.findIndex((message, index) => index <= step && message);
    if (invalid >= 0) {
      if (invalid !== step) navigate(invalid, reviewing);
      setError(validation[invalid] || '');
      return;
    }
    if (!reviewing) {
      navigate(editingReview ? reviewStep : step + 1);
      return;
    }

    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType,
          requirements: brief.services,
          stage: brief.stage,
          name,
          phone,
          city,
          notes: brief.notes.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success || !result.reference) {
        setError('We couldn’t send your request. Please try again.');
        return;
      }
      setReference(result.reference);
      navigate(reviewStep);
    } catch {
      setError('We couldn’t reach the quotation service. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div ref={panelRef} id="quote-form-panel" className="scroll-mt-6">
      {reference ? (
        <Confirmation
          name={name}
          phone={phone}
          reference={reference}
          whatsapp={whatsapp}
          rows={rows}
          onReset={() => {
            setBrief(initialBrief);
            setReference('');
            navigate(0);
          }}
        />
      ) : (
        <form
          onSubmit={submit}
          aria-label="Project quotation"
          aria-busy={sending}
          className={`${panel} text-neutral-950`}
        >
          <div className="grid h-1 grid-cols-4 bg-gray-200" aria-hidden>
            {steps.map(([label], index) => (
              <span key={label} className={index <= step ? 'bg-brand' : ''} />
            ))}
          </div>
          <div className="grid md:min-h-[21.25rem] md:grid-cols-[min(30%,17.25rem)_minmax(0,1fr)]">
            <aside className="bg-neutral-950 px-3 py-4 text-white md:px-6 md:py-7">
              <h2 className="hidden text-base font-semibold tracking-tight md:block">
                Your project brief
              </h2>
              <ol className="grid grid-cols-4 gap-1 md:mt-5 md:grid-cols-1 md:gap-[1.125rem]">
                {steps.map(([label], index) => (
                  <li key={label} className="min-w-0">
                    <button
                      type="button"
                      disabled={sending || index >= step}
                      aria-current={index === step ? 'step' : undefined}
                      onClick={() => navigate(index, reviewing || editingReview)}
                      className="flex min-h-11 w-full flex-col items-center gap-1 rounded text-xs enabled:hover:underline disabled:cursor-default focus-visible:outline-white md:flex-row md:gap-3 md:text-left md:text-sm"
                    >
                      <span
                        className={cn(
                          'grid size-[1.625rem] shrink-0 place-items-center rounded-full border border-white/30 text-xs',
                          index === step && 'bg-brand',
                        )}
                      >
                        {index + 1}
                      </span>
                      <span className="min-w-0">
                        {label}
                        <span className="mt-0.5 hidden text-xs text-neutral-400 [overflow-wrap:anywhere] md:line-clamp-2">
                          {summary[index] || 'Not yet'}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </aside>
            <fieldset disabled={sending} className="min-w-0 p-4 sm:p-6 md:p-8 md:pb-9">
              <h2
                data-step-heading
                tabIndex={-1}
                className="text-xl font-semibold leading-tight tracking-tight outline-none md:text-[1.375rem]"
              >
                {reviewing ? 'Check your request' : steps[step][1]}
              </h2>
              <p className="mt-2 text-sm text-[var(--services-muted)]">
                {reviewing ? 'Make sure everything is right before sending.' : steps[step][2]}
              </p>
              {step === 0 && (
                <>
                  <div className="mt-5 grid grid-cols-2 gap-2.5 min-[900px]:grid-cols-4">
                    {projectTypes.map(([label, slug, fallback]) => (
                      <button
                        type="button"
                        key={label}
                        aria-pressed={brief.project === label}
                        onClick={() => update({ project: label })}
                        className="group relative isolate flex min-h-[6.5625rem] items-end overflow-hidden rounded-md bg-brand-ink p-3 text-left text-[13px] font-semibold leading-snug text-white [font-family:var(--font-poppins)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:min-h-28 xl:px-6 xl:text-sm"
                      >
                        <Image
                          src={photos[slug] || fallback || hero}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 230px, 45vw"
                          className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.03]"
                        />
                        <span
                          aria-hidden
                          className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
                        />
                        <span
                          aria-hidden
                          className="absolute inset-0 rounded-[inherit] group-aria-pressed:ring-3 group-aria-pressed:ring-inset group-aria-pressed:ring-brand"
                        />
                        {label}
                      </button>
                    ))}
                  </div>
                  {brief.project === 'Other' && (
                    <label className="mt-4 block text-sm font-medium">
                      Specify project type
                      <Input
                        className="mt-1"
                        maxLength={150}
                        list="other-projects"
                        value={brief.otherProject}
                        onChange={(e) => update({ otherProject: e.target.value })}
                      />
                      <datalist id="other-projects">
                        {[
                          'Architectural',
                          'Entertainment',
                          'Healthcare',
                          'Religious buildings',
                        ].map((type) => (
                          <option key={type} value={type} />
                        ))}
                      </datalist>
                    </label>
                  )}
                </>
              )}
              {step === 1 && (
                <div className="mt-5 space-y-3.5">
                  {serviceGroups.map((group) => (
                    <fieldset key={group.label} className="min-w-0">
                      <legend className="mb-2 text-xs font-semibold text-[var(--services-muted)]">
                        {group.label}
                      </legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {group.services.map((item) => {
                          const selected = brief.services.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              aria-pressed={selected}
                              onClick={() =>
                                update({
                                  services: selected
                                    ? brief.services.filter((value) => value !== item)
                                    : [...brief.services, item],
                                })
                              }
                              className={`${choice} min-h-11 px-3 py-2 text-left text-sm font-medium`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                </div>
              )}
              {step === 2 && (
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {stages.map(({ label, icon }) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={brief.stage === label}
                      onClick={() => update({ stage: label })}
                      className={`${choice} group flex min-h-[9.875rem] flex-col items-center gap-5 px-2 py-5 text-[13px] font-medium leading-snug`}
                    >
                      <span className="relative grid size-14 place-items-center" aria-hidden>
                        {icon}
                      </span>
                      <span className="max-w-[5.5rem]">{label}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 3 && (
                <div className="mt-5 grid gap-4 text-[13px] font-medium sm:grid-cols-2">
                  <label>
                    Your name
                    <Input
                      name="name"
                      autoComplete="name"
                      className={input}
                      maxLength={120}
                      value={brief.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    Phone or WhatsApp number
                    <Input
                      type="tel"
                      autoComplete="tel"
                      aria-required="true"
                      className={input}
                      maxLength={40}
                      placeholder="0300 1234567"
                      value={brief.phone}
                      onChange={(e) => update({ phone: e.target.value })}
                    />
                  </label>
                  <label>
                    City
                    <select
                      name="city"
                      className={`${input} block w-full rounded-md border bg-white text-base font-normal focus-visible:outline-brand md:text-sm`}
                      value={brief.city}
                      onChange={(e) => update({ city: e.target.value })}
                    >
                      <option value="">Select a city</option>
                      {cities.map((city) => (
                        <option key={city}>{city}</option>
                      ))}
                      <option>Other</option>
                    </select>
                  </label>
                  {brief.city === 'Other' && (
                    <label>
                      Enter your city
                      <Input
                        autoComplete="address-level2"
                        className={input}
                        maxLength={120}
                        value={brief.otherCity}
                        onChange={(e) => update({ otherCity: e.target.value })}
                      />
                    </label>
                  )}
                  <label className="sm:col-span-2">
                    Anything else? (optional)
                    <Textarea
                      name="notes"
                      className="mt-2 min-h-[4.125rem] border-slate-300 p-3 shadow-none"
                      rows={2}
                      maxLength={1000}
                      placeholder="Area size, rooms, timeline"
                      value={brief.notes}
                      onChange={(e) => update({ notes: e.target.value })}
                    />
                  </label>
                </div>
              )}
              {reviewing && (
                <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                  {rows.map(({ label, value, editStep, field }) => (
                    <div
                      key={label}
                      className="grid min-h-[3.3125rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 py-1 sm:grid-cols-[5.875rem_minmax(0,1fr)_auto]"
                    >
                      <dt className="text-xs text-[var(--services-muted)]">{label}</dt>
                      <dd className="col-start-1 whitespace-pre-line text-sm font-medium [overflow-wrap:anywhere] sm:col-start-2">
                        {value}
                      </dd>
                      <dd className="col-start-2 row-start-1 row-end-3 sm:col-start-3 sm:row-end-2">
                        <button
                          type="button"
                          onClick={() => navigate(editStep, true, field)}
                          aria-label={`Edit ${label.toLowerCase()}`}
                          className="min-h-11 min-w-11 text-sm text-brand underline underline-offset-2 hover:text-brand-strong"
                        >
                          Edit
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {error && (
                <p role="alert" className="mt-4 text-sm text-destructive">
                  {error}{' '}
                  {reviewing && whatsapp && (
                    <a
                      className="underline"
                      href={`https://wa.me/${whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Chat on WhatsApp
                    </a>
                  )}
                </p>
              )}
            </fieldset>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-3 py-3 sm:px-[1.125rem]">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                className={`${action} ${back}`}
                disabled={sending}
                onClick={() => navigate(step - 1)}
              >
                Back
              </Button>
            )}
            <Button type="submit" className={action} disabled={sending}>
              {sending && <Loader2 className="animate-spin" aria-hidden />}
              {sending
                ? 'Sending…'
                : reviewing
                  ? 'Send request'
                  : editingReview || step === 3
                    ? 'Review request'
                    : 'Continue'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
