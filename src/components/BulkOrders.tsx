import Link from 'next/link';
import { Box, MessageSquareText, Tag, Truck } from 'lucide-react';

const benefits = [
  { label: 'Quantity rates', icon: Tag },
  { label: 'One supplier', icon: Box },
  { label: 'Product guidance', icon: MessageSquareText },
  { label: 'Delivery across Pakistan', icon: Truck },
];

export default function BulkOrders() {
  const bulkOrderNumber = (process.env.NEXT_PUBLIC_CONTACT_BULK_ORDER || '').replace(/\D/g, '');
  const message = encodeURIComponent(
    "Hi! I'm interested in placing a bulk order for lighting products. Please share your quantity rates and help me prepare a quote.",
  );
  const quoteHref = bulkOrderNumber
    ? `https://wa.me/${bulkOrderNumber}?text=${message}`
    : '/contact';

  return (
    <section aria-labelledby="bulk-orders-heading" className="my-8 rounded-xl bg-[#081f3d] px-6 py-8 text-white sm:my-10 sm:px-8 sm:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between md:gap-8">
          <div>
            <h2 id="bulk-orders-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Buying in bulk?</h2>
            <p className="mt-1.5 text-sm text-neutral-200 sm:text-base">For contractors, dealers and businesses. Send your list and we’ll quote it.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href={quoteHref} target={bulkOrderNumber ? '_blank' : undefined} rel={bulkOrderNumber ? 'noopener noreferrer' : undefined} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-slate-100">
              Request a bulk quote
            </a>
            <Link href="#dealer-inquiry" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/30 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
              Become a dealer
            </Link>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-4 pt-5 sm:grid-cols-4 sm:gap-5">
          {benefits.map(({ label, icon: Icon }) => (
            <li key={label} className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
              <Icon size={18} strokeWidth={1.8} className="shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
