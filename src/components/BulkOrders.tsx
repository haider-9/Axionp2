'use client';
import React, { useEffect, useState } from 'react';
import { Tag, BookOpen, Headphones } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from './ui/button';
import { AnimatePresence, motion } from 'framer-motion';

// Gallery images from Unsplash
const galleryImages = [
  {
    id: 1,
    url: '/services-1.jpg',
    title: 'Lighting Consultation',
    description:
      'Get expert guidance from our lighting specialists to choose the perfect solutions for your space.',
  },
  {
    id: 2,
    url: '/services-2.jpg',
    title: 'Modern Fixtures',
    description: 'Discover our collection of contemporary lighting fixtures for every room.',
  },
  {
    id: 3,
    url: '/services-3.jpg',
    title: 'Smart Lighting',
    description: 'Experience the future with our smart lighting solutions and automation systems.',
  },
  {
    id: 4,
    url: '/services-4.jpg',
    title: 'Outdoor Lighting',
    description: 'Transform your outdoor spaces with our weather-resistant lighting options.',
  },
  {
    id: 5,
    url: '/services-5.jpg',
    title: 'Commercial Solutions',
    description:
      'Professional lighting solutions for offices, retail spaces, and commercial buildings.',
  },
  {
    id: 6,
    url: '/services-6.jpg',
    title: 'Installation Services',
    description: 'Expert installation by our certified professionals with warranty coverage.',
  },
];

export default function ServicesSection() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  console.log(isMobile);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 720);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  useEffect(() => {
    const interval = setInterval(() => {
      setSelectedImage((prev) => (prev + 1) % galleryImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const bulkOrderNumber = process.env.NEXT_PUBLIC_CONTACT_BULK_ORDER;
  const servicesNumber = process.env.NEXT_PUBLIC_CONTACT_OTHER_SERVICES;

  const servicesMessage = encodeURIComponent(
    "Hi! I'm interested in your lighting services. Could you please provide more information about your consultation and installation services?"
  );
  const servicesWhatsappLink = `https://wa.me/${servicesNumber}?text=${servicesMessage}`;

  const bulkOrderMessage = encodeURIComponent(
    "Hi! I'm interested in placing a bulk order for lighting products. Could you please provide me with bulk pricing and discount information? I would like to discuss quantities and get a customized quote."
  );
  const bulkOrderWhatsappLink = `https://wa.me/${bulkOrderNumber}?text=${bulkOrderMessage}`;

  return (
    <div className="p-2">
      <div className="w-full mx-auto">
        <div className="flex flex-col-reverse md:flex-row gap-8 md:items-start">
          {/* Image Gallery - Now appears first on mobile/tablet */}
          <div className="flex gap-1 sm:gap-2 md:gap-1 flex-1 md:justify-start lg:justify-end overflow-x-auto md:overflow-x-visible order-1 md:order-2">
            {galleryImages.map((image, index) => (
              <div
                key={image.id}
                className={`relative cursor-pointer transition-all duration-500 ease-in-out flex-shrink-0 rounded-2xl overflow-hidden ${
                  selectedImage === index
                    ? 'w-48 sm:w-56 md:w-60 lg:w-80 h-56 sm:h-64 md:h-72 lg:h-80'
                    : 'w-6 sm:w-8 md:w-10 h-56 sm:h-64 md:h-72 lg:h-80'
                }`}
              >
                <div
                  className="w-full h-full bg-cover bg-center relative"
                  style={{ backgroundImage: `url(${image.url}) ` }}
                >
                  <div className="absolute inset-0 bg-black/40"></div>
                  <AnimatePresence>
                    {selectedImage === index && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{
                          opacity: 0,
                          transition: { duration: 0 },
                        }}
                        transition={{
                          duration: 0.6,
                          delay: 0.3,
                        }}
                        className="absolute bottom-4 left-4 right-4 text-white z-10"
                      >
                        <h3 className="text-base sm:text-lg md:text-xl font-bold mb-2">
                          {image.title}
                        </h3>
                        <p className="text-white/90 text-xs sm:text-sm leading-relaxed">
                          {image.description}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>

          {/* Text and Buttons - Now appears second on mobile/tablet */}
          <div className="flex-shrink-0 flex flex-col justify-center w-full md:max-w-md lg:max-w-xl order-2 md:order-1">
            <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-4">Core Services</h2>
            <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">
              Discover our range of professional lighting solutions designed to elevate every space.
              From expert consultation to seamless installation, we bring brilliance, precision, and
              innovation to every project we deliver.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                variant="outline"
                className="px-6 sm:px-8 py-3 hover:bg-(--color-logo)/90"
                asChild
              >
                <a href={servicesWhatsappLink} target="_blank" rel="noopener noreferrer">
                  Book a Service
                </a>
              </Button>
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="px-6 sm:px-8 py-3"
                style={{ backgroundColor: 'var(--color-logo)' }}
              >
                Bulk Order
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Dialog for Bulk Orders */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl min-w-fit max-h-[90vh] p-0">
          <ScrollArea className="max-h-[90vh]">
            <div className="p-8">
              <DialogHeader className="text-center">
                <DialogTitle className="text-3xl text-center font-bold">
                  Bulk Order Benefits
                </DialogTitle>
                <DialogDescription className="text-base text-gray-600 text-center">
                  Unlock exclusive advantages when ordering in larger quantities
                </DialogDescription>
              </DialogHeader>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Exclusive Discount */}
                <div className="text-center space-y-3">
                  <div className="flex justify-center">
                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                      <Tag className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-lg">Exclusive Discount</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    If you order in bulk, we will give you special discount rates that scale with
                    your order volume. The more you order, the more you save!
                  </p>
                </div>

                {/* Priority Processing */}
                <div className="text-center space-y-3">
                  <div className="flex justify-center">
                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-lg">Priority Processing</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Your bulk orders will be prioritized in our production queue, ensuring faster
                    turnaround times and expedited delivery.
                  </p>
                </div>

                {/* Dedicated Support */}
                <div className="text-center space-y-3">
                  <div className="flex justify-center">
                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                      <Headphones className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-lg">Dedicated Support</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Get assigned a dedicated account manager who will handle your bulk order from
                    start to finish, providing personalized assistance
                  </p>
                </div>
              </div>

              {/* CTA Section with Background Image */}
              <div
                className="mt-8 rounded-2xl overflow-hidden relative"
                style={{
                  backgroundImage: 'url(/bulk-order.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  minHeight: '250px',
                }}
              >
                <div className="absolute inset-0 bg-black/50"></div>
                <div className="relative z-10 flex flex-col items-center justify-center text-center py-12 px-6">
                  <h4 className="text-3xl font-bold text-white mb-3">Ready to Get Started?</h4>
                  <p className="text-white/90 text-sm max-w-2xl mb-6">
                    Contact us today to discuss your bulk order requirements and receive a
                    customized quote tailored to your needs.
                  </p>
                  <Button
                    asChild
                    className="bg-(--color-logo) hover:bg-(--color-logo)/90 text-white px-8 py-6 text-base font-semibold rounded-lg transition-colors"
                  >
                    <a href={bulkOrderWhatsappLink} target="_blank" rel="noopener noreferrer">
                      Get in Touch
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
