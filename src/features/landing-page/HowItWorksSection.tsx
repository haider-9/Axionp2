import Link from 'next/link';
import { ArrowRight, Lightbulb, Search, ShoppingCart, Truck } from 'lucide-react';

const steps = [
  {
    label: 'Browse',
    description: 'Explore indoor, outdoor, solar and more.',
    icon: Search,
  },
  {
    label: 'Choose and order',
    description: 'Pick the size, finish or style, then order.',
    icon: ShoppingCart,
  },
  {
    label: 'Get it delivered',
    description: 'Packed safely and sent to your door.',
    icon: Truck,
  },
  {
    label: 'Switch it on',
    description: 'Install your lights and enjoy the glow.',
    icon: Lightbulb,
  },
];

export default function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-[#f4f5f7] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-[85rem] border border-slate-200 bg-white px-5 py-8 shadow-[0_4px_16px_rgba(15,35,65,0.08)] sm:px-8 sm:py-10">
        <header className="text-center">
          <h2 id="how-it-works-heading" className="text-2xl font-bold tracking-tight text-[#102642] sm:text-3xl">How it works</h2>
          <p className="mt-1.5 text-sm text-slate-500">From browsing to brightening your space.</p>
        </header>

        <ol className="relative mt-7 grid grid-cols-2 gap-x-5 gap-y-7 before:absolute before:left-[12.5%] before:right-[12.5%] before:top-[22px] before:hidden before:h-px before:bg-slate-300 sm:mt-8 sm:grid-cols-4 sm:gap-4 sm:before:block">
          {steps.map(({ label, description, icon: Icon }, index) => (
            <li key={label} className="relative z-10 flex flex-col items-center text-center">
              <span className="grid size-11 place-items-center rounded-full bg-[#081f3d] text-white ring-8 ring-white sm:size-12">
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="mt-3 text-xs text-slate-600">Step {index + 1}</span>
              <h3 className="mt-1 text-sm font-bold text-[#102642] sm:text-base">{label}</h3>
              <p className="mt-1.5 max-w-[12rem] text-xs leading-relaxed text-slate-500 sm:text-sm">{description}</p>
            </li>
          ))}
        </ol>

        <div className="mt-7 flex justify-center sm:mt-8">
          <Link href="/products" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#081f3d] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#12345d]">
            Shop now <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
