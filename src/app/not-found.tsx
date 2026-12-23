import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="catalog-container grid items-center gap-8 py-12 sm:py-16 md:grid-cols-2 md:gap-12 lg:py-20" aria-labelledby="not-found-heading">
      <div className="max-w-md">
        <p className="mb-3 text-sm font-semibold text-brand">Error 404</p>
        <h1 id="not-found-heading" className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-600">
          The link may have changed. You can browse our lighting catalog or return to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="brand" size="lg">
            <Link href="/products">Browse products <ArrowRight aria-hidden="true" /></Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
      <div className="relative aspect-video overflow-hidden rounded-lg bg-brand-tint md:aspect-[4/3]">
        <Image
          src="/landscapping.webp"
          alt="Warm landscape lighting along a garden path at dusk"
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1439px) 50vw, 650px"
          className="object-cover"
        />
      </div>
    </section>
  );
}
