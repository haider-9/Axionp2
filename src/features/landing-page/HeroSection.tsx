import { ArrowRight } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  const common = { alt: '', fill: true, sizes: '100vw', quality: 85 };
  const { props: mobile } = getImageProps({ ...common, src: '/mobile hero.webp' });
  const { props: desktop } = getImageProps({
    ...common,
    src: '/desktop hero section new.webp',
    loading: 'eager',
    fetchPriority: 'high',
    className: 'object-cover object-center',
  });

  return (
    <section className="relative flex items-center justify-start h-[70vh] sm:h-[95vh] w-full overflow-hidden">
      <link rel="preload" as="image" media="(max-width: 639.98px)" imageSrcSet={mobile.srcSet} imageSizes={mobile.sizes} fetchPriority="high" />
      <link rel="preload" as="image" media="(min-width: 640px)" imageSrcSet={desktop.srcSet} imageSizes={desktop.sizes} fetchPriority="high" />
      <picture className="absolute inset-0 -z-10">
        <source media="(max-width: 639.98px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
        <img {...desktop} alt="" />
      </picture>

      {/* Left-side dark overlay — 12% opacity */}
      <div
        className="hero-scrim absolute inset-0 z-0 hidden sm:block"
      />

      {/* Content — constrained to left half only */}
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6 w-full relative z-10">
        {/* Mobile: dark backdrop behind text only. Desktop: no background */}
        <div className="max-w-lg text-left text-white">
          <div className="space-y-6 sm:space-y-8 rounded-xl px-4 py-5 sm:px-0 sm:py-0 [background:var(--hero-copy-scrim)] sm:[background:transparent]">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-white">
            Modern LED Lighting
          </p>
          <h1 className="font-semibold leading-tight text-3xl sm:text-4xl md:text-5xl lg:text-6xl">
            Everything in Lighting. <span className="text-white">All in One Place.</span>
          </h1>
          <p className="text-white/90 text-sm sm:text-base md:text-lg">
            From statement decorative lights to architectural and technical LED solutions, discover lighting designed for modern homes, commercial spaces, offices and outdoor environments across Pakistan.
          </p>
          <div>
            <Button asChild variant="secondary" size="lg" className="group h-12">
              <Link href="/products">
                Find Your Light
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
