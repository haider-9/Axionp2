import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';

interface NavImageCard {
  name: string;
  href: string;
  image?: string;
}

export default function NavImageCards({ cards, onNavigate }: {
  cards: NavImageCard[];
  onNavigate: () => void;
}) {
  return (
    <ul className="grid grid-cols-3 gap-4">
      {cards.map(({ name, href, image }) => (
        <li key={href}>
          <Link
            href={href}
            title={name}
            className="group block text-sm font-medium text-slate-800 hover:text-brand"
            onClick={onNavigate}
          >
            <div className="relative mb-2 aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
              <Image
                src={getImageUrl(image ?? '')}
                alt=""
                fill
                sizes="(min-width: 1280px) 300px, 22vw"
                className="object-cover transition-transform motion-safe:group-hover:scale-[1.03]"
              />
            </div>
            <span className="block truncate">{name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
