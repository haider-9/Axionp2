'use client';

import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

interface Testimonial {
  _id: string;
  name: string;
  title: string;
  rating: number;
  text: string;
}

const featuredReviews: Testimonial[] = [
  {
    _id: 'ali',
    name: 'Ali',
    title: 'Google review',
    rating: 5,
    text: 'Had a great experience with Axion Lights. They worked on the lighting of one floor of my plaza in DHA, including silicon LED lighting and hanging lights. The lighting setup gave the space a modern and elegant look.',
  },
  {
    _id: 'naveed',
    name: 'Naveed Ahmed',
    title: 'Instagram',
    rating: 5,
    text: 'Really loved the star ceiling kit from Axion Lights! Such a cool upgrade for my car. It adds a completely different vibe to the interior, especially at night. Great to see brands bringing creative automotive lighting products to Pakistan.',
  },
  {
    _id: 'waheed',
    name: 'Waheed Khan',
    title: 'On website',
    rating: 5,
    text: "We had a great experience working with Axion Lights on our plaza's smart staircase lighting project in Lahore. Their team was professional, cooperative, and attentive to detail. The final installation added a modern touch to the space. Highly recommended for professional lighting solutions.",
  },
  {
    _id: 'pervaiz',
    name: 'Pervaiz Abbassi',
    title: 'Google review',
    rating: 5,
    text: 'They are one of the best electric stores in Islamabad, and they have outstanding service absolutely satisfied. Best electric store and best electric wholesale supplier in Islamabad/Rawalpindi.',
  },
  {
    _id: 'ahmed',
    name: 'Ahmed Khan',
    title: 'Google review',
    rating: 5,
    text: 'I bought these lights to brighten up my living room, and the warm glow makes the space feel so cozy.',
  },
  {
    _id: 'aleena',
    name: 'Aleena',
    title: 'Google review',
    rating: 5,
    text: 'I did my office lighting from them, and the experience was excellent. The customer service really stood out they were polite, patient, and answered all my questions in detail.',
  },
];

function GoogleMark() {
  return (
    <span className="grid size-10 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 48 48" className="size-6">
        <path
          fill="#4285F4"
          d="M46 24.5c0-1.6-.14-3.1-.4-4.5H24v8.5h12.36a10.55 10.55 0 0 1-4.58 6.94v5.62h7.42C43.54 37.06 46 31.3 46 24.5Z"
        />
        <path
          fill="#34A853"
          d="M24 47c6.2 0 11.4-2.05 15.2-5.94l-7.42-5.62A13.8 13.8 0 0 1 24 37.7c-6.04 0-11.16-4.07-13-9.55H3.35A23 23 0 0 0 24 47Z"
        />
        <path fill="#FBBC05" d="M11 28.15a13.8 13.8 0 0 1 0-8.3v-5.93H3.35a23 23 0 0 0 0 20.23Z" />
        <path
          fill="#EA4335"
          d="M24 10.3c3.5 0 6.65 1.2 9.12 3.56l6.75-6.75A22.5 22.5 0 0 0 24 1 23 23 0 0 0 3.35 13.92L11 19.85c1.84-5.48 6.96-9.55 13-9.55Z"
        />
      </svg>
    </span>
  );
}

const arrowClass =
  'grid size-11 cursor-pointer place-items-center rounded-full border border-neutral-500 bg-white text-neutral-950 transition-colors hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4';

export default function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [testimonials, setTestimonials] = useState(featuredReviews);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadReviews() {
      try {
        const response = await fetch('/api/testimonials?featured=true&limit=10', {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const result = await response.json();
        if (result.success && Array.isArray(result.data) && result.data.length) {
          const additional = result.data.filter(
            (review: Testimonial) =>
              !featuredReviews.some((item) => item.text.trim() === review.text.trim()),
          );
          setTestimonials([...featuredReviews, ...additional]);
        }
      } catch (error) {
        if (!controller.signal.aborted) console.error('Error fetching testimonials:', error);
      }
    }
    void loadReviews();
    return () => controller.abort();
  }, []);

  const count = testimonials.length;
  function move(step: number) {
    setCurrentIndex((index) => (index + step + count) % count);
  }

  return (
    <section aria-labelledby="reviews-heading" className="bg-neutral-50 py-12 sm:py-14">
      <div className="mx-auto max-w-[85rem] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 id="reviews-heading" className="text-2xl font-bold text-black sm:text-3xl">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-sm text-neutral-500 sm:text-base">
            Experiences shared by our residential and commercial clients.
          </p>
        </div>

        <div
          className="flex touch-pan-y justify-center gap-4 lg:gap-6"
          aria-live="polite"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchCancel={() => {
            touchStart.current = null;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(delta) > 50) move(delta < 0 ? 1 : -1);
          }}
        >
          {testimonials.slice(0, 3).map((_, offset) => {
            const review = testimonials[(currentIndex + offset) % count];
            const visibility = ['flex', 'hidden sm:flex', 'hidden min-[840px]:flex'][offset];
            return (
              <article
                key={review._id}
                className={`${visibility} min-h-80 min-w-0 flex-1 flex-col rounded-2xl border border-neutral-200/80 bg-white p-5 text-neutral-950 lg:min-h-[22rem] lg:p-6`}
              >
                <div className="flex h-10 items-center justify-between">
                  <div
                    role="img"
                    aria-label={`${review.rating} out of 5 stars`}
                    className="flex gap-1"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        size={16}
                        className={star <= review.rating ? 'fill-current' : 'text-neutral-300'}
                      />
                    ))}
                  </div>
                  {/google/i.test(review.title) && <GoogleMark />}
                  {review.title === 'Instagram' && (
                    <span className="grid size-10 place-items-center" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        className="size-6 fill-none stroke-current text-pink-600"
                        strokeWidth="2"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                  )}
                  {review.title === 'On website' && (
                    <span
                      className="flex size-10 items-center justify-center overflow-hidden"
                      aria-hidden="true"
                    >
                      <Image
                        src="/Logo.png"
                        alt=""
                        width={46}
                        height={46}
                        className="max-w-none p-1 shrink-0"
                      />
                    </span>
                  )}
                </div>
                <blockquote className="mt-4 mb-8 flex-1 text-[15px] leading-7 text-black [overflow-wrap:anywhere]">
                  {review.text}
                </blockquote>
                <footer className="border-t border-neutral-100 pt-4">
                  <h3 className="font-semibold text-black">{review.name}</h3>
                  <p className="text-xs text-neutral-600">{review.title}</p>
                </footer>
              </article>
            );
          })}
        </div>

        {count > 1 && (
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => move(-1)}
              className={arrowClass}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => move(1)}
              className={arrowClass}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
