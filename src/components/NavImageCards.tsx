import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface NavImageCard {
  name: string;
  href: string;
  image?: string;
}

export default function NavImageCards({
  cards,
  onNavigate,
  imageAspectClassName = 'aspect-[4/3]',
  imageSizes = '(min-width: 1280px) 300px, 22vw',
  gridClassName = 'grid-cols-3',
}: {
  cards: NavImageCard[];
  onNavigate: () => void;
  imageAspectClassName?: string;
  imageSizes?: string;
  gridClassName?: string;
}) {
  return (
    <ul className={cn('grid gap-4', gridClassName)}>
      {cards.map(({ name, href, image }) => (
        <li key={href}>
          <Link
            href={href}
            title={name}
            className="group block text-sm font-medium text-slate-800 hover:text-brand"
            onClick={onNavigate}
          >
            <div
              className={cn(
                'relative mb-2 overflow-hidden rounded-lg bg-slate-100',
                imageAspectClassName,
              )}
            >
              <Image
                src={getImageUrl(image ?? '')}
                alt=""
                fill
                sizes={imageSizes}
                className="object-cover transition-transform motion-safe:group-hover:scale-[1.03]"
              />
            </div>
            <span className="line-clamp-2 min-h-10">{name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
