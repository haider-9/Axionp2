'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useRef, useState, type CSSProperties } from 'react';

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

  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!steps.length) return;

    const position = progress * steps.length;

    setActiveIndex((current) => {
      // Small buffer so the step doesn't flicker at a boundary
      if (position > current + 1.1 || position < current - 0.1) {
        return Math.max(0, Math.min(steps.length - 1, Math.floor(position)));
      }
      return current;
    });
  });

  const handleStepClick = (index: number) => {
    if (!sectionRef.current || !stickyRef.current) {
      setActiveIndex(index);
      return;
    }

    const section = sectionRef.current;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const scrollDistance = section.offsetHeight - stickyRef.current.offsetHeight;
    const progress = (index + 0.5) / steps.length;

    window.scrollTo({
      top: sectionTop + scrollDistance * progress,
      behavior: 'smooth',
    });
  };

  const activeStep = steps[activeIndex] ?? steps[0];

  if (!activeStep) return null;

  const activeImage = activeStep.image || image;
  const activeImageAlt = activeStep.image
    ? activeStep.imageAlt || activeStep.title
    : imageAlt || '';

  return (
    <section
      ref={sectionRef}
      className="relative h-[var(--process-scroll-height)] bg-brand-ink text-white"
      style={
        {
          '--process-scroll-height': `${100 + steps.length * 50}svh`,
        } as CSSProperties
      }
    >
      <div
        ref={stickyRef}
        className="catalog-container sticky top-0 grid h-svh content-center gap-3 py-4 sm:gap-5 sm:py-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:py-16"
      >
        {/* Heading and steps */}
        <div>
          <h2 className="max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {heading}
          </h2>

          {intro && (
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/75 sm:mt-4 sm:text-base">
              {intro}
            </p>
          )}

          <div className="mt-4 sm:mt-8">
            {steps.map((step, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={`${step.title}-${index}`}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => handleStepClick(index)}
                  className={`relative grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3 py-2 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:py-3.5 ${
                    isActive ? 'text-white' : 'text-white/55'
                  }`}
                >
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isActive ? 'text-sky-300' : 'text-sky-200/50'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="text-sm font-semibold sm:text-base">{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active step content */}
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-white/10">
            <AnimatePresence initial={false}>
              {activeImage && (
                <motion.div
                  key={activeImage}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <Image
                    src={activeImage}
                    alt={activeImageAlt}
                    fill
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    className="object-cover"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* All texts share one cell, so the height never changes */}
          <div className="mt-4 grid">
            {steps.map((step, index) => (
              <div
                key={`${step.title}-${index}`}
                aria-hidden={index !== activeIndex}
                className={`col-start-1 row-start-1 transition-[opacity,visibility] duration-200 ${
                  index === activeIndex ? 'visible opacity-100' : 'invisible opacity-0'
                }`}
              >
                <h3 className="text-base font-semibold text-white sm:text-lg">{step.title}</h3>

                {step.text && (
                  <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/75 sm:mt-4 sm:text-base">
                    {step.text}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}