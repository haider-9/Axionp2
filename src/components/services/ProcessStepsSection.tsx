
'use client';

import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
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
    if (window.innerWidth < 1024 || !steps.length) return;

    const index = Math.max(
      0,
      Math.min(
        steps.length - 1,
        Math.floor(progress * steps.length)
      )
    );

    setActiveIndex(index);
  });

  const handleStepClick = (index: number) => {
    if (
      window.innerWidth < 1024 ||
      !sectionRef.current ||
      !stickyRef.current
    ) {
      setActiveIndex(index);
      return;
    }

    const section = sectionRef.current;

    const sectionTop =
      section.getBoundingClientRect().top + window.scrollY;

    const scrollDistance =
      section.offsetHeight - stickyRef.current.offsetHeight;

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
      className="relative bg-brand-ink text-white lg:h-[var(--process-scroll-height)]"
      style={
        {
          '--process-scroll-height': `${100 + steps.length * 50}svh`,
        } as CSSProperties
      }
    >
      <div
        ref={stickyRef}
        className="catalog-container grid gap-10 py-14 sm:gap-12 sm:py-16 lg:sticky lg:top-0 lg:h-svh lg:content-center lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16"
      >
        {/* Heading and steps */}
        <div>
          <h2 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {heading}
          </h2>

          {intro && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
              {intro}
            </p>
          )}

          <div className="mt-8 border-t border-white/25">
            {steps.map((step, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={`${step.title}-${index}`}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => handleStepClick(index)}
                  className={`relative grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3 border-b border-white/25 py-3.5 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isActive ? 'text-white' : 'text-white/55'
                  }`}
                >
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isActive
                        ? 'text-sky-300'
                        : 'text-sky-200/50'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="text-sm font-semibold sm:text-base">
                    {step.title}
                  </span>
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

          <div className="relative lg:min-h-32">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{
                  duration: 0.2,
                  ease: 'easeInOut',
                }}
              >
                <h3 className="mt-4 text-base font-semibold text-white sm:text-lg">
                  {activeStep.title}
                </h3>

                {activeStep.text && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
                    {activeStep.text}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
