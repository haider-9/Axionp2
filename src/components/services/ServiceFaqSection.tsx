import { Minus, Plus } from 'lucide-react';
import styles from '@/app/services/Services.module.css';

export default function ServiceFaqSection({
  faqs,
  headingId = 'service-faqs-heading',
  className = `${styles.wrap} ${styles.section}`,
}: {
  faqs: { question: string; answer: string }[];
  headingId?: string;
  className?: string;
}) {
  if (!faqs.length) return null;

  return (
    <section
      aria-labelledby={headingId}
      className={`${styles.page} ${className}`}
    >
      <h2 id={headingId} className={styles.heading}>
        Frequently asked questions
      </h2>
      <div className="mt-8 divide-y divide-[var(--services-line)] border-y border-[var(--services-line)]">
        {faqs.map(({ question, answer }, index) => (
          <details key={`${index}-${question}`} open={index === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-base font-semibold sm:text-lg [&::-webkit-details-marker]:hidden">
              {question}
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white sm:size-9"
                aria-hidden
              >
                <Plus size={16} className="group-open:hidden" />
                <Minus size={16} className="hidden group-open:block" />
              </span>
            </summary>
            {answer && (
              <p className="max-w-[52rem] pb-5 leading-relaxed text-[var(--services-muted)]">
                {answer}
              </p>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
