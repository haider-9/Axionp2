import Image from 'next/image';

interface DealerCardProps {
  name: string;
  city?: string;
  imageSrc: string;
  contact?: string;
}

const DealerCard = ({ name, city, imageSrc, contact }: DealerCardProps) => {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image
        src={imageSrc}
        alt=""
        width={52}
        height={44}
        className="h-11 w-13 shrink-0 rounded-md border bg-white object-contain p-1"
      />
      <div className="min-w-0">
        <p className="break-words text-sm font-medium sm:text-base">{name}</p>
        {city && <p className="text-sm text-muted-foreground">{city}</p>}
        {contact && (
          <a className="text-sm text-brand-strong hover:underline" href={`mailto:${contact}`}>
            Contact
          </a>
        )}
      </div>
    </div>
  );
};

export default DealerCard;
