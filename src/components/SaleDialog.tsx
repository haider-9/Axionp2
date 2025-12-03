'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';

export default function SaleDialog() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Show dialog after a short delay on every page load
    const timer = setTimeout(() => {
      setOpen(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="
       p-0 border-0 overflow-hidden
    w-full 
    max-w-full
    sm:max-w-3xl     
    rounded-xl      
    "
      >
        <VisuallyHidden>
          <DialogTitle>Special Sale Promotion</DialogTitle>
        </VisuallyHidden>

        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg"
        >
          <X className="w-5 h-5 text-gray-700" />
        </button>

        <Link
          href="/sale"
          onClick={() => setOpen(false)}
          className="block relative group"
        >
          <Image
            src="/hero-section-3.jpg"
            alt="Special Sale"
            width={1200}
            height={1200}
            className="object-cover w-full h-auto transition-transform duration-300 group-hover:scale-105"
            priority
          />
        </Link>
      </DialogContent>
    </Dialog>


  );
}
