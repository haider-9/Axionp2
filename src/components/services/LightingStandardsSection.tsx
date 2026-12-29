import styles from '@/app/services/Services.module.css';

export type LightingStandard = {
  number: string;
  title: string;
  description: string;
};

type LightingStandardsSectionProps = {
  heading?: string;
  description?: string;
  standards?: LightingStandard[];
};

const defaultStandards: LightingStandard[] = [
  {
    number: '01',
    title: 'Weather-Resistant Lighting',
    description:
      'Our outdoor lighting solutions prioritize protection against moisture, dust and environmental exposure, with suitable IP-rated fixtures for gardens, façades, pathways and open spaces.',
  },
  {
    number: '02',
    title: 'Reliable Electrical Performance',
    description:
      'We prioritize efficient LED technology and compatible power drivers to support consistent illumination, reduced energy consumption and reliable electrical performance.',
  },
  {
    number: '03',
    title: 'Durable Materials & Construction',
    description:
      'From aluminium profiles to protective fixture housings, our lighting solutions emphasize effective heat dissipation, material durability and long-term performance without compromising aesthetics.',
  },
  {
    number: '04',
    title: 'Seamless Architectural Integration',
    description:
      'Our recessed lighting, magnetic track systems and linear LED profiles integrate seamlessly into modern architecture, enabling clean finishes, discreet wiring and flexible lighting configurations.',
  },
];

export default function LightingStandardsSection({
  heading = 'The Axion Lighting Standard — Engineered for Pakistan’s Climate',
  description = 'Pakistan’s diverse climate demands lighting solutions that go beyond aesthetics. From intense summer heat and monsoon rains to dust accumulation and fluctuating power supplies, Axion Lights focuses on performance, durability and energy efficiency for residential, commercial and architectural spaces.',
  standards = defaultStandards,
}: LightingStandardsSectionProps) {
  return (
    <section aria-labelledby="lighting-standards-heading" className="w-full bg-brand text-white">
      <div className={`${styles.wrap} ${styles.section}`}>
        <div>
          <h2
            id="lighting-standards-heading"
            className="text-[clamp(1.625rem,2.5vw,2.125rem)] font-semibold leading-tight tracking-tight"
          >
            {heading}
          </h2>
          <p className="mt-6 max-w-[54rem] text-base leading-relaxed text-white/95 sm:text-lg">
            {description}
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {standards.map((standard) => (
            <article
              key={standard.number}
              className="rounded-md border border-white/20 bg-white/[0.08] p-6 lg:p-[1.875rem]"
            >
              <p className="text-2xl tabular-nums" aria-hidden="true">
                {standard.number}
              </p>
              <h3 className="mt-4 text-lg font-semibold leading-snug text-white">
                {standard.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-white/95">{standard.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
