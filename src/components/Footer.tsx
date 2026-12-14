import Link from 'next/link';
import { Phone, Mail, MapPin, Instagram, Facebook } from 'lucide-react';
import Image from 'next/image';

const Footer = () => {
  // Ensure consistent values between server and client
  const phone = process.env.NEXT_PUBLIC_PHONE || '';
  const email = process.env.NEXT_PUBLIC_EMAIL || '';

  return (
    <footer className="text-black mt-10 bg-white">
      {/* Main Footer Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8 ">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 text-start gap-6 sm:gap-8 w-full">
            {/* Column 1: Brand Information */}
            <div className="space-y-4 sm:space-y-6 flex flex-col items-start col-span-1 sm:col-span-2 lg:col-span-1">
              <div className="size-20 sm:size-24 lg:size-28 overflow-hidden flex items-center justify-start">
                <Link href={'/'} aria-label="Axion Lights home">
                  <Image
                    src={'/Logo.svg'}
                    alt="Axion Lights"
                    width={100}
                    height={100}
                    className="object-cover object-center "
                  />
                </Link>
              </div>

              {/* Social Media Icons */}
              <div className="flex space-x-3 sm:space-x-4 justify-start">
                <a
                  href="https://www.instagram.com/axionlights_"
                  aria-label="Axion Lights on Instagram"
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Instagram className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
                <a
                  href="https://www.facebook.com/share/14cF6qpnA6u/"
                  aria-label="Axion Lights on Facebook"
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Facebook className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="space-y-3 sm:space-y-4 flex flex-col items-start">
              <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">Quick Links</h3>
              <ul className="space-y-1 sm:space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Products
                  </Link>
                </li>
                <li>
                  <Link
                    href="/projects"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Projects
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Support */}
            <div className="space-y-3 sm:space-y-4 flex flex-col items-start">
              <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">Support</h3>
              <ul className="space-y-1 sm:space-y-2">
                <li>
                  <Link
                    href="/services"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Services
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy-policy"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms-conditions"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shipping-policy"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Shipping & Return Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dealers"
                    className="text-sm sm:text-base text-black hover:text-gray-600 transition-colors"
                  >
                    Dealers & Distributors
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact Us */}
            <div className="space-y-3 sm:space-y-4 flex flex-col items-start">
              <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-4">Contact Us</h3>
              <div className="space-y-2 sm:space-y-3 w-full">
                <a
                  href={`tel:+${phone}`}
                  className="flex items-center space-x-2 sm:space-x-3"
                >
                  <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-secondary)] flex-shrink-0" />
                  <span className="text-sm sm:text-base">+{phone}</span>
                </a>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center space-x-2 sm:space-x-3"
                >
                  <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-secondary)] flex-shrink-0" />
                  <span className="text-sm sm:text-base">{email}</span>
                </a>
                <a
                  href={`https://maps.app.goo.gl/17smj8fbhC46KKyw7`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start space-x-2 sm:space-x-3"
                >
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-secondary)] mt-1 flex-shrink-0" />
                  <span className=" text-sm sm:text-base">
                    Office 4-6 Basement Bismillah Market I-9/4 Islamabad Pakistan
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 mt-6 sm:mt-8">
          <div className="w-full py-4 sm:py-6">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-row justify-between items-center gap-2 sm:gap-8 text-center sm:text-left">
                <p> {new Date().getFullYear()} &copy; Axion All Rights Reserved.</p>
                <p className="text-xs sm:text-sm flex items-center gap-1">
                  Powered By
                  <span>
                    <a href="https://www.synctom.com" target="_blank" className="text-(--color-logo) font-semibold underline">
                      Synctom
                    </a>
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
