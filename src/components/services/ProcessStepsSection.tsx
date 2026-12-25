'use client';

import Image from 'next/image';
import { useState } from 'react';

type ProcessStep = {
  title: string;
  text: string;
  image?: string;
  imageAlt?: string;
};

export default function ProcessStepsSection({
  heading,
  intro,
  steps,
  image,
  imageAlt,
}: {
  heading: string;
  intro?: string;
  steps: ProcessStep[];
  image?: string;
  imageAlt?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = steps[activeIndex];

  if (!activeStep) return null;

  return (
    <section className="bg-brand-ink text-white">
      <div className="catalog-container grid gap-10 py-14 sm:gap-12 sm:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
        <div>
          <h2 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
          {intro && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">{intro}</p>}
          <div className="mt-8 border-t border-white/25">
            {steps.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={`${step.title}-${index}`}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  className={`grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3 border-b border-white/25 py-3.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${isActive ? 'text-white' : 'text-white/55 hover:text-white/90'}`}
                >
                  <span className={`text-sm font-semibold tabular-nums ${isActive ? 'text-sky-300' : 'text-sky-200/50'}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-semibold sm:text-base">{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-white/10">
            {image && (
              <Image
                src={image}
                alt={imageAlt || ''}
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
          <h3 className="mt-4 text-base font-semibold text-white sm:text-lg">{activeStep.title}</h3>
          {activeStep.text && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">{activeStep.text}</p>}
        </div>
      </div>
    </section>
  );
}
