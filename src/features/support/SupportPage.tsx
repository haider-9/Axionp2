import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PolicyReader from './PolicyReader';

export function SupportHero({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-brand-soft bg-brand-tint">
      <div className="catalog-container py-12 sm:py-16 lg:py-20">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-brand-ink sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {description}
        </p>
        {children}
      </div>
    </header>
  );
}

export interface PolicySection {
  id: string;
  title: string;
  content: ReactNode;
}

export function PolicyPage({
  title,
  description,
  sections,
}: {
  title: string;
  description: string;
  sections: PolicySection[];
}) {
  return (
    <div>
      <SupportHero title={title} description={description} />
      <PolicyReader title={title} sections={sections.map(({ id, title }) => ({ id, title }))}>
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-8 py-7 first:pt-0">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {section.title}
            </h2>
            <div className="prose mt-3 max-w-none prose-a:text-brand-strong prose-a:underline-offset-4">
              {section.content}
            </div>
          </section>
        ))}

        <div className="py-6">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-brand-strong hover:underline focus-visible:ring-2 focus-visible:ring-brand"
          >
            Contact Axion <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </PolicyReader>
    </div>
  );
}
