'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';

export default function SalePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Only show once per browser session
    const seen = sessionStorage.getItem('sale-popup-seen');
    if (seen) return;

    // Delay slightly so it doesn't interrupt initial paint
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem('sale-popup-seen', '1');
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Banner image */}
        <Image
          src="/sale-banner-mobile.webp"
          alt="11.11 Mega Sale"
          width={500}
          height={700}
          className="w-full h-auto"
          priority
        />

        {/* Shop Now button */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
          <Link
            href="/sale"
            onClick={() => setOpen(false)}
            className="bg-white text-black font-bold px-8 py-3 rounded-full shadow-lg hover:bg-gray-100 transition-colors text-sm tracking-wide"
          >
            Shop Now
          </Link>
        </div>
      </div>
    </div>
  );
}
