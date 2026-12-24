import type { ServiceItem } from '@/lib/services';

export default function ServiceFaqSection({ faqs }: { faqs: NonNullable<ServiceItem['faqs']> }) {
  if (!faqs.length) return null;

  return (
    <section aria-labelledby="service-faqs-heading" className="catalog-container py-16 sm:py-20">
      <div className="max-w-[63rem]">
        <h2
          id="service-faqs-heading"
          className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl"
        >
          Frequently asked questions
        </h2>
        <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="py-5">
              <summary className="cursor-pointer text-base font-semibold leading-snug text-neutral-900 sm:text-lg">
                {faq.question}
              </summary>
              {faq.answer && (
                <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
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