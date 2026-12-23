'use client';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const collections = [
  {
    name: 'INDOOR LIGHTING',
    description: 'Modern indoor lighting solutions',
    image: '/collection-1.jpg',
    category: 'indoor-lighting',
    span: 'md:col-span-2 md:row-span-2', // Large featured
  },
  {
    name: 'OUTDOOR LIGHTING',
    description: 'Bold lighting for open spaces',
    image: '/collection-3.jpg',
    category: 'outdoor-lighting',
    span: 'md:col-span-1 md:row-span-2', // Tall
  },
  {
    name: 'SOLAR LIGHTING',
    description: 'Eco-friendly solar powered lights',
    image: '/collection-2.jpg',
    category: 'solar-lighting',
    span: 'md:col-span-1 md:row-span-1', // Small
  },
  {
    name: 'MAGNETIC TRACK LIGHTS',
    description: 'Sleek magnetic track lighting systems',
    image: '/office.webp',
    category: 'office-lighting',
    subcategory: 'track-lighting',
    span: 'md:col-span-1 md:row-span-1', // Small
  },
  {
    name: 'FANCY LIGHTS',
    description: 'Decorative and artistic lights',
    image: '/fancy.jpeg',
    category: 'indoor-lighting',
    subcategory: 'chandelier',
    span: 'md:col-span-2 md:row-span-1', // Wide
  },
  {
    name: 'SWIMMING POOL & FOUNTAINS',
    description: 'Waterproof pool illumination',
    image: '/poll.jpg',
    category: 'swimming-pool-fountains',
    span: 'md:col-span-1 md:row-span-1', // Small
  },
  {
    name: 'ALUMINIUM AND SILICONE PROFILE',
    description: 'LED channels and profiles',
    image: '/silicon.png',
    category: 'aluminum-silicon-profiles',
    span: 'md:col-span-1 md:row-span-1', // Small
  },
];

export default function Collections() {
  return (
    <section className="py-8 sm:py-12">
      {/* Heading */}
      <div className="text-center mb-6 sm:mb-8 px-4">
        <h2 className="text-2xl sm:text-3xl font-bold">
          <span className="text-black">Explore Our Lighting</span>
          <span className="text-black"> Collections</span>
        </h2>
        <p className="text-sm sm:text-base text-gray-600 mt-2">
          From modern indoor designs to eco-friendly outdoor illumination
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 auto-rows-[180px] gap-3 sm:gap-4 mx-auto px-4 sm:px-6 max-w-7xl">
        {collections.map((collection) => (
          <div 
            key={collection.name}
            className={`relative rounded-2xl overflow-hidden group ${collection.span}`}
          >
            <Image
              src={collection.image}
              alt={collection.name}
              fill
              sizes={collection.span.includes('col-span-2')
                ? '(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 48vw, 608px'
                : '(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 24vw, 300px'}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent group-hover:from-black/80 group-hover:via-black/40 transition-all duration-300"></div>
            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-end">
              <div>
                <h3 className="text-white text-base sm:text-md md:text-lg lg:text-xl font-bold mb-1 sm:mb-2">
                  {collection.name}
                </h3>
                <p className="text-white/90 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">
                  {collection.description}
                </p>

                <Link
                  href={{
                    pathname: `/category/${collection.category}`,
                    query: collection.subcategory ? { subcategory: collection.subcategory } : undefined,
                  }}
                  className="inline-flex items-center bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full backdrop-blur-md transition-all duration-300 text-xs sm:text-sm font-medium group-hover:bg-white group-hover:text-black"
                >
                  Explore
                  <ArrowUpRight className="ml-1 sm:ml-2 w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Button below grid */}
      <div className="flex items-center justify-center p-4 sm:p-6 mt-2 sm:mt-4">
        <Link
          href="/products"
          className="inline-flex items-center bg-[var(--color-logo)] text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium shadow-md transition-colors group text-sm sm:text-base"
        >
          Explore All Collections
          <span className="ml-2 inline-block transform transition-transform duration-300 group-hover:translate-x-2">
            <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
          </span>
        </Link>
      </div>
    </section>
  );
}
