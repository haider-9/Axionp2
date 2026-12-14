'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from './ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  getPageHref?: (page: number) => string;
}

const inactivePageClass = 'px-3 py-1 rounded bg-white text-black hover:border-brand-border hover:bg-brand-tint hover:text-brand-ink';

export default function Pagination({ currentPage, totalPages, onPageChange, getPageHref }: PaginationProps) {
  const lastPage = Math.max(1, totalPages);

  function control(page: number, content: ReactNode, label?: string) {
    const current = !label && page === currentPage;
    const disabled = page < 1 || page > lastPage;
    const href = !disabled && !current ? getPageHref?.(page) : undefined;
    return (
      <Button
        key={label ?? page}
        type={href ? undefined : 'button'}
        asChild={Boolean(href)}
        variant={current ? 'brand' : 'outline'}
        disabled={disabled}
        onClick={href || current ? undefined : () => onPageChange(page)}
        className={current ? 'px-3 py-1 rounded border border-brand' : inactivePageClass}
        aria-current={current ? 'page' : undefined}
        aria-label={label}
      >
        {href ? <Link href={href} prefetch={false}>{content}</Link> : content}
      </Button>
    );
  }

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      {control(currentPage - 1, <ArrowLeft aria-hidden="true" />, 'Previous page')}
      {Array.from({ length: lastPage }, (_, index) => control(index + 1, index + 1))}
      {control(currentPage + 1, <ArrowRight aria-hidden="true" />, 'Next page')}
    </nav>
  );
}
