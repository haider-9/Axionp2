'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useRef, useState, type ReactNode } from 'react';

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
  children,
}: {
  heading: string;
  intro?: string;
  steps: ProcessStep[];
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // The spacer provides the pin distance independently of the content height.
  const pinDistance = steps.length > 1 ? steps.length * 240 : 0;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', `${pinDistance}px start`],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!pinDistance) return;
    const position = progress * steps.length;
    setActiveIndex(current => {
      if (position >= current - 0.1 && position <= current + 1.1) return current;
      return Math.max(0, Math.min(steps.length - 1, Math.floor(position)));
    });
  });

  const handleStepClick = (index: number) => {
    const section = sectionRef.current;
    if (!section || !pinDistance) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + pinDistance * ((index + 0.5) / steps.length),
      behavior: reducedMotion ? 'instant' : 'smooth',
    });
  };

  const activeStep = steps[activeIndex] ?? steps[0];

  if (!activeStep) return null;

  const activeImage = activeStep.image || image;
  const activeImageAlt = activeStep.image
    ? activeStep.imageAlt || activeStep.title
    : imageAlt || '';

  return (
    <div ref={sectionRef} className="relative">
      <div className="sticky top-0">
        <section className="h-[min(72svh,40rem)] overflow-y-auto bg-brand text-white">
          <div className="catalog-container grid min-h-full content-center gap-3 py-5 sm:gap-5 sm:py-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:py-8">
            {/* Active step image: first on mobile, right column on desktop */}
            <div className="order-1 lg:order-2">
              <div className="relative aspect-[16/9] max-h-[40svh] w-full overflow-hidden rounded-md bg-white/10">
                <AnimatePresence initial={false}>
                  {activeImage && (
                    <motion.div
                      key={activeImage}
                      className="absolute inset-0"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.35 }}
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
                          isActive ? 'text-brand-soft' : 'text-brand-soft/55'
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
        {children}
      </div>
      <div aria-hidden="true" style={{ height: pinDistance }} />
    </div>
  );
}
