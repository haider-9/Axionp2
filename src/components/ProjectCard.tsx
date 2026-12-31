import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';

export interface ProjectCardProps {
  href: string;
  image: string;
  title: string;
  application?: string;
  style?: string;
  location?: string;
  type?: string;
  date?: string;
  className?: string;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  href, image, title, application, style, location, type, date, className,
}) => {
  const category = [application, type, ...(style?.split(',') ?? [])]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(' · ');
  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '';

  return (
    <Link
      href={href}
      className={`group relative block rounded-2xl bg-white shadow-[0_8px_24px_rgba(15,35,65,0.08)] transition-shadow duration-300 hover:shadow-[0_12px_30px_rgba(15,35,65,0.14)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${className || ''}`}
    >
      <div className="relative aspect-[4/3] w-full bg-slate-100">
        <div className="absolute inset-0 overflow-hidden rounded-t-2xl">
          <Image
            src={getImageUrl(image) || '/404-error-page.jpg'}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
        <span className="absolute -bottom-6 right-7 z-10 grid size-12 place-items-center rounded-full border-[3px] border-white bg-[#081f3d] text-white transition-transform duration-300 group-hover:-translate-y-1" aria-hidden="true">
          <ArrowUpRight size={19} strokeWidth={2} />
        </span>
      </div>

      <div className="px-6 pb-6 pt-7">
        {category && <p className="mb-1.5 truncate text-sm text-slate-500">{category}</p>}
        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-[#102642]">{title}</h3>
        {(location || formattedDate) && (
          <p className="mt-2.5 truncate text-sm text-slate-500">
            {location}{location && formattedDate ? ' · ' : ''}{formattedDate}
          </p>
        )}
      </div>
    </Link>
  );
};

export default ProjectCard;
