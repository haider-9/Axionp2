'use client';

import React from 'react';
import { Button } from './ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const inactivePageClass = 'px-3 py-1 rounded bg-white text-black hover:border-brand-border hover:bg-brand-tint hover:text-brand-ink';

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  // Always show pagination, even with one page or no pages
  const displayTotalPages = Math.max(1, totalPages);

  return (
    <div className="flex items-center justify-center space-x-2 mt-8">
      <Button
        variant="outline"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={inactivePageClass}
        aria-label="Previous page"
      >
        <ArrowLeft />
      </Button>

      {[...Array(displayTotalPages)].map((_, index) => {
        const page = index + 1;
        return (
          <Button
            key={page}
            variant={page === currentPage ? 'brand' : 'outline'}
            onClick={() => onPageChange(page)}
            className={page === currentPage ? 'px-3 py-1 rounded border border-brand' : inactivePageClass}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </Button>
        );
      })}

      <Button
        variant="outline"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === displayTotalPages}
        className={inactivePageClass}
        aria-label="Next page"
      >
        <ArrowRight />
      </Button>
    </div>
  );
};

export default Pagination;
