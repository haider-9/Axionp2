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
        className="catalog-container sticky top-0 grid h-svh content-center gap-3 py-3 sm:gap-5 sm:py-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:py-16"
      >
        {/* Active step image: first on mobile, right column on desktop */}
        <div className="order-1 lg:order-2">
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

          {/* Share a grid cell so longer descriptions don't shift the image while scrolling. */}
          <div className="hidden lg:grid">
            {steps.map((step, index) =>
              step.text ? (
                <p
                  key={`${step.title}-${index}`}
                  aria-hidden={index !== activeIndex}
                  className={`col-start-1 row-start-1 mt-4 text-base leading-relaxed text-white/75 transition-[opacity,visibility] duration-200 ${
                    index === activeIndex ? 'visible opacity-100' : 'invisible opacity-0'
                  }`}
                >
                  {step.text}
                </p>
              ) : null
            )}
          </div>
        </div>

        {/* Heading and steps */}
        <div className="order-2 lg:order-1">
          <h2 className="max-w-3xl text-xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {heading}
          </h2>

          {intro && (
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/75 sm:mt-4 sm:text-base">
              {intro}
            </p>
          )}

          <div className="mt-2 sm:mt-8">
            {steps.map((step, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={`${step.title}-${index}`}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => handleStepClick(index)}
                  className={`group relative grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-start gap-3 border-t border-white/10 py-2 text-left transition-colors duration-300 first:border-t-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:py-3.5 ${
                    isActive ? 'text-white' : 'text-white/55'
                  }`}
                >
                  <span
                    className={`pt-0.5 text-sm font-semibold tabular-nums ${
                      isActive ? 'text-sky-300' : 'text-sky-200/50'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="min-w-0">
                    <span className="block text-sm font-semibold sm:text-base">{step.title}</span>
                    {step.text && (
                      <span
                        className={`grid transition-[grid-template-rows,opacity,margin] duration-200 lg:hidden ${
                          isActive
                            ? 'mt-1.5 grid-rows-[1fr] opacity-100 sm:mt-2'
                            : 'grid-rows-[0fr] opacity-0 group-hover:mt-1.5 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:mt-1.5 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 sm:group-hover:mt-2'
                        }`}
                      >
                        <span className="overflow-hidden">
                          <span className="block max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
                            {step.text}
                          </span>
                        </span>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
