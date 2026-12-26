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
    <section aria-labelledby="lighting-standards-heading" className="w-full bg-brand/80 text-white">
      <div className="catalog-container  py-16 sm:py-20">
        <div className="mx-auto w-full">
          <h2
            id="lighting-standards-heading"
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            {heading}
          </h2>
          <p className="mx-auto mt-4 w-full text-base leading-relaxed text-white/85">
            {description}
          </p>
        </div>

        <div className="mt-10 grid auto-rows-fr grid-cols-1 gap-4 md:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
          {standards.map((standard) => (
            <article
              key={standard.number}
              className="rounded-lg border border-white/20 bg-white/[0.06] p-6 transition-colors duration-200 hover:border-white/35 hover:bg-white/10 sm:p-7"
            >
              <p className="text-3xl font-semibold tabular-nums text-white" aria-hidden="true">
                {standard.number}
              </p>
              <h3 className="mt-4 text-lg font-semibold leading-snug text-white">
                {standard.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-[15px]">
                {standard.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
