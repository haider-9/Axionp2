import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Loading from '@/loading';
import { cn } from '@/lib/utils';

export function CreatePage({ title, backLabel, backHref, narrow = false, children }: {
  title: string;
  backLabel: string;
  backHref: string;
  narrow?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-muted text-foreground">
      <div className={cn('catalog-container space-y-6 py-6 sm:py-10', narrow && 'max-w-3xl')}>
        <header className="space-y-3 border-b pb-5">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground hover:text-brand-strong focus-visible:ring-2 focus-visible:ring-brand"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {backLabel}
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        </header>
        {children}
      </div>
    </div>
  );
}

export function CreateActions({ cancelHref, label, pending, pendingLabel = 'Saving…', disabled = false }: {
  cancelHref: string;
  label: string;
  pending: boolean;
  pendingLabel?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
      {pending ? (
        <Button type="button" variant="outline" disabled>Cancel</Button>
      ) : (
        <Button asChild variant="outline">
          <Link href={cancelHref}>Cancel</Link>
        </Button>
      )}
      <Button type="submit" variant="brand" disabled={pending || disabled}>
        {pending && <Loading inline sizeFactor={0.13} tone="inherit" decorative />}
        {pending ? pendingLabel : label}
      </Button>
    </div>
  );
}
