import type { ReactNode } from 'react';

interface Metric {
  label: string;
  value: ReactNode;
  detail: string;
  tone?: 'brand' | 'attention';
}

export default function DashboardMetrics({ metrics }: { metrics: Metric[] }) {
  return (
    <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border ${metrics.length === 4 ? 'xl:grid-cols-4' : 'md:grid-cols-3'}`}>
      {metrics.map(({ label, value, detail, tone }) => (
        <div key={label} className="min-w-0 bg-card px-4 py-4 sm:px-5 sm:py-5">
          <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
          <dd className={`mt-2 break-words text-xl font-semibold tabular-nums sm:text-2xl ${tone === 'brand' ? 'text-brand-strong' : tone === 'attention' ? 'text-amber-800' : ''}`}>
            {value}
          </dd>
          <dd className="mt-1 text-xs leading-snug text-muted-foreground">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
