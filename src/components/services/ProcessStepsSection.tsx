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
  const scrollIndex = useRef(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const pinDistance = steps.length > 1 ? steps.length * 240 : 0;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', `${pinDistance}px start`],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!pinDistance) return;
    const position = progress * steps.length;
    // Keep a tapped step open until scrolling actually reaches another step.
    const current = scrollIndex.current;
    if (position >= current - 0.1 && position <= current + 1.1) return;
    const next = Math.max(0, Math.min(steps.length - 1, Math.floor(position)));
    if (next === current) return;
    scrollIndex.current = next;
    setActiveIndex(next);
  });

  const handleStepClick = (index: number) => {
    if (!window.matchMedia('(min-width: 64rem)').matches) {
      setActiveIndex(index);
      return;
    }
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
        <section className="bg-brand text-white">
          {/* Keep scrolling on the page so the pinned steps follow the same scroll position. */}
          <div className="catalog-container grid min-h-[min(68svh,36rem)] content-center gap-6 py-12 sm:gap-8 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-10">
            <div className="order-1 lg:order-2">
              <div className="relative aspect-[4/3] max-h-[28svh] w-full overflow-hidden rounded-md bg-white/10 lg:max-h-[42svh]">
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
              <div className="hidden lg:grid">
                {steps.map((step, index) =>
                  step.text ? (
                    <p
                      key={`${step.title}-${index}`}
                      aria-hidden={index !== activeIndex}
                      className={`col-start-1 row-start-1 mt-3 text-sm leading-relaxed text-white/80 transition-[opacity,visibility] duration-200 sm:mt-4 sm:text-base ${
                        index === activeIndex ? 'visible opacity-100' : 'invisible opacity-0'
                      }`}
                    >
                      {step.text}
                    </p>
                  ) : null
                )}
              </div>
            </div>

            <div className="order-2 lg:order-1">
              <h2 className="max-w-3xl text-[1.625rem] font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                {heading}
              </h2>
              {intro && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80 sm:mt-3 sm:text-base">
                  {intro}
                </p>
              )}

              <div className="mt-6">
                {steps.map((step, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={`${step.title}-${index}`}
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      aria-expanded={step.text ? isActive : undefined}
                      onClick={() => handleStepClick(index)}
                      className={`relative grid min-h-11 w-full grid-cols-[2rem_minmax(0,1fr)] items-start gap-3 border-t border-l-2 border-white/15 px-3 py-2.5 text-left transition-colors first:border-t-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:py-3 ${
                        isActive ? 'border-l-white bg-white/15 text-white' : 'border-l-transparent text-white/70 hover:bg-white/10'
                      }`}
                    >
                      <span className="pt-0.5 text-xs font-semibold tabular-nums text-white/75 sm:text-sm">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-snug sm:text-base">
                          {step.title}
                        </span>
                        {step.text && (
                          <span
                            aria-hidden={!isActive}
                            className={`grid transition-[grid-template-rows,opacity,margin] duration-200 motion-reduce:transition-none lg:hidden ${
                              isActive
                                ? 'mt-1.5 grid-rows-[1fr] opacity-100'
                                : 'grid-rows-[0fr] opacity-0'
                            }`}
                          >
                            <span className="overflow-hidden text-xs leading-relaxed text-white/80 sm:text-sm">
                              {step.text}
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
