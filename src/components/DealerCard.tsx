"use client";

import Image from 'next/image';
import React from 'react';

interface DealerCardProps {
  name: string;
  city: string;
  imageSrc: string;
  contact?: string;
}

const DealerCard = ({ name, city, imageSrc, contact }: DealerCardProps) => {
  return (
    <div className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
      <div className="w-20 h-20 relative flex-shrink-0 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center">
        <Image src={imageSrc} alt={name} fill className="object-contain" />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-lg text-gray-900 truncate">{name}</h3>
        <p className="text-sm text-gray-600">{city}</p>
        {contact && (
          <a className="text-sm text-[var(--color-logo)] mt-1 inline-block" href={`mailto:${contact}`}>
            Contact
          </a>
        )}
      </div>
    </div>
  );
};

export default DealerCard;
