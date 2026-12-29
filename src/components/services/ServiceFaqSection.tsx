import type { ServiceItem } from '@/lib/services';

export default function ServiceFaqSection({ faqs }: { faqs: NonNullable<ServiceItem['faqs']> }) {
  if (!faqs.length) return null;

  return (
    <section aria-labelledby="service-faqs-heading" className="catalog-container py-12 sm:py-14 lg:py-16">
      <div className="max-w-[63rem]">
        <h2
          id="service-faqs-heading"
          className="text-[1.625rem] font-semibold leading-tight tracking-tight text-neutral-900 sm:text-3xl"
        >
          Frequently asked questions
        </h2>
        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200 sm:mt-8">
          {faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="py-4 sm:py-5">
              <summary className="cursor-pointer text-sm font-semibold leading-snug text-neutral-900 sm:text-base">
                {faq.question}
              </summary>
              {faq.answer && (
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:mt-3 sm:text-base">
                  {faq.answer}
                </p>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
