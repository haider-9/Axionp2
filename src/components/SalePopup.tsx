'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useActiveSales } from '@/contexts/ActiveSalesContext';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { isDecemberSale } from '@/lib/saleCampaign';

export default function SalePopup() {
  const [open, setOpen] = useState(false);
  const { sales } = useActiveSales();
  const campaign = sales.find((sale) => isDecemberSale(sale.name));

  useEffect(() => {
    if (!campaign) return;
    const key = `sale-popup-${campaign._id}`;
    if (sessionStorage.getItem(key)) return;

    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem(key, '1');
    }, 1500);

    return () => clearTimeout(timer);
  }, [campaign]);

  if (!campaign || !open) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl p-0 sm:max-w-sm">
        <DialogTitle className="sr-only">{campaign.name}</DialogTitle>
        <DialogDescription className="sr-only">Browse products included in this sale.</DialogDescription>
        <Image
          src="/Mobile Sale Banner 12.12 Sale.webp"
          alt=""
          width={1086}
          height={1448}
          sizes="(max-width: 415px) calc(100vw - 32px), 384px"
          className="h-auto w-full"
        />
        <div className="absolute inset-x-0 bottom-6 flex justify-center">
          <Link
            href="/sale"
            onClick={() => setOpen(false)}
            className="rounded-full bg-white px-8 py-3 text-sm font-bold text-black shadow-lg hover:bg-gray-100"
          >
            Shop now
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
