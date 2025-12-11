'use client';

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const desktopImages = ['/hero-section-3.jpg', '/Websitebanner.jpg']; // <-- moved outside

const HeroSection = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex(prev => (prev + 1) % desktopImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []); // now safe to leave empty

  return (
    <section className="relative flex items-center justify-center h-[70vh] sm:h-[95vh] overflow-hidden">
      {/* Background Images with Animation */}
      <div className="absolute inset-0 -z-10">
        {/* Mobile Image - Static */}
        <div className="md:hidden absolute inset-0">
          <Image
            src='/mobile-hero.jpg'
            alt="Hero Background"
            fill
            className="w-full h-full object-cover brightness-50"
          />
        </div>

        {/* Desktop Images - Carousel */}
        <div className="hidden md:block absolute inset-0">
          {desktopImages.map((image, index) => (
            <div
              key={image}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src={image}
                alt={`Hero Background ${index + 1}`}
                fill
                className="w-full h-full object-cover brightness-50"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6 w-full">
        <div className="max-w-3xl text-center mx-auto text-white space-y-6 sm:space-y-8">
          <h1 className="font-semibold leading-tight text-3xl sm:text-4xl md:text-5xl lg:text-6xl">
            Illuminate Your World with <span className="text-[#3FA9F5]">Axion</span>
          </h1>
          <p className="text-white/90 text-sm sm:text-base md:text-lg">
            Smart lighting redefined — blending elegance, efficiency, and innovation to brighten
            your world.
          </p>
          <div>
            <Link
              href="/products"
              className="inline-flex items-center bg-white text-slate-900 hover:bg-slate-100 px-6 py-3 md:px-8 md:py-4 rounded-lg font-medium shadow-md transition-colors group text-sm sm:text-md"
            >
              Discover Now
              <span className="ml-2 inline-block transform transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRight className="w-5 h-5" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
