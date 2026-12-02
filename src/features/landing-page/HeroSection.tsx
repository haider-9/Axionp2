'use client';

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const HeroSection = () => {
  return (
    <section className="relative flex items-center justify-start h-[70vh] sm:h-[95vh] w-screen overflow-hidden">
      {/* Mobile Background */}
      <div className="absolute inset-0 w-screen h-full -z-10 block sm:hidden">
        <Image
          src='/mobile hero.webp'
          alt="Hero Background"
          fill
          priority
          quality={85}
          sizes="(max-width: 639px) 100vw, 1px"
          style={{ objectFit: 'cover', objectPosition: 'center center' }}
        />
      </div>

      {/* Desktop Background */}
      <div className="absolute inset-0 w-screen h-full -z-10 hidden sm:block">
        <Image
          src='/desktop hero section new.webp'
          alt="Hero Background"
          fill
          priority
          quality={85}
          sizes="(min-width: 640px) 100vw, 1px"
          style={{ objectFit: 'cover', objectPosition: 'center center' }}
        />
      </div>

      {/* Left-side dark overlay — 12% opacity */}
      <div
        className="absolute inset-0 z-0 hidden sm:block"
        style={{
          background: 'linear-gradient(to right, rgba(0,0,0,0.12) 40%, transparent 70%)',
        }}
      />

      {/* Content — constrained to left half only */}
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6 w-full relative z-10">
        {/* Mobile: dark backdrop behind text only. Desktop: no background */}
        <div className="max-w-lg text-left text-white">
          <div className="space-y-6 sm:space-y-8 rounded-xl px-4 py-5 sm:px-0 sm:py-0 [background:rgba(0,0,0,0.15)] sm:[background:transparent]">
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
            <Link
              href="/products"
              className="inline-flex items-center bg-white text-slate-900 hover:bg-slate-100 px-6 py-3 md:px-8 md:py-4 rounded-lg font-medium shadow-md transition-colors group text-sm sm:text-md"
            >
              Find Your Light
              <span className="ml-2 inline-block transform transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRight className="w-5 h-5" />
              </span>
            </Link>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
