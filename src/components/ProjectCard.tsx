import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';

export interface ProjectCardProps {
  href: string;
  image: string;
  title: string;
  application?: string; // e.g., Residential
  style?: string; // e.g., Modern
  location?: string; // e.g., Islamabad, Pakistan
  type?: string; // e.g., Modern
  date?: string; // e.g., July 2025
  className?: string;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  href,
  image,
  title,
  application,
  style,
  location,
  type,
  date,
  className,
}) => {
  return (
    <Link
      href={href}
      className={`bg-white rounded-2xl relative shadow-md hover:shadow-md transition-shadow duration-300 overflow-hidden block ${
        className || ''
      }`}
    >
      {/* Image */}
      <div className="relative w-full aspect-[4/3]">
        <Image
          src={getImageUrl(image) || '/404-error-page.jpg'}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>

      <div className="py-3 px-4 pb-4">
        <p className="text-slate-600 capitalize text-sm mb-1 h-10 line-clamp-2">
          {[application, type, ...(style?.split(',') ?? [])].filter(Boolean).join(' · ')}
        </p>

        <h3 className="text-lg md:text-lg font-semibold line-clamp-2 text-slate-900 leading-snug mb-2">
          {title}
        </h3>
        {(location || date) && (
          <p className="text-slate-500 text-sm mt-2">
            {location || ''}
            {location && date ? '  -  ' : ''}
            {date
              ? new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              : ''}
          </p>
        )}
      </div>
    </Link>
  );
};

export default ProjectCard;
