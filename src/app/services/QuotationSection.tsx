import Image from 'next/image';
import type { serviceCard } from '@/lib/servicesServer';
import { formatPhoneNumber } from '@/lib/utils';
import QuotationWizard from './QuotationWizard';
import styles from './Services.module.css';

type QuotationSectionProps = {
  services: Pick<ReturnType<typeof serviceCard>, 'slug' | 'cardImage'>[];
  placement: 'services' | 'contact';
};

export default function QuotationSection({ services, placement }: QuotationSectionProps) {
  const isHero = placement === 'services';
  const Heading = isHero ? 'h1' : 'h2';
  const whatsapp = (process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES || '').replace(/\D/g, '') ||
    (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, '');
  const photos = Object.fromEntries(services.map(service => [service.slug, service.cardImage]));
  const hero = photos['linear-profile'] || '/services/linear-profile-lighting-installation.png';

  return (
    <section
      id="quote-wizard"
      aria-labelledby="quote-heading"
      className={`${styles.page} ${isHero ? styles.hero : 'mx-auto w-full max-w-[80rem]'} scroll-mt-20`}
    >
      {isHero && (
        <div className={styles.backdrop}>
          <Image
            src={hero}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
        </div>
      )}
      <div className={isHero ? styles.wrap : undefined}>
        <div className={`mb-7 text-center sm:mb-9 ${isHero ? 'text-white' : ''}`}>
          <Heading
            id="quote-heading"
            className={isHero ? 'text-[clamp(1.75rem,2.85vw,2.5rem)] font-semibold leading-tight tracking-tight' : styles.heading}
          >
            {isHero ? 'Lighting design, supply and installation' : 'Get a project quotation'}
          </Heading>
          <p className={isHero ? 'mt-2 text-base leading-normal sm:text-lg' : styles.lead}>
            {isHero ? 'Get a project quotation in four quick steps.' : 'Tell us about your project in four quick steps.'}
            {whatsapp && (
              <>
                {' '}Prefer to talk?{' '}
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block underline underline-offset-2"
                >
                  WhatsApp {formatPhoneNumber(whatsapp)}
                </a>
              </>
            )}
          </p>
        </div>
        <QuotationWizard whatsapp={whatsapp} hero={hero} photos={photos} />
      </div>
    </section>
  );
}
