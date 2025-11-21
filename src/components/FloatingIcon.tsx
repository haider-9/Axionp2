import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';

export default function FloatingIcon() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP || '';
  const defaultMessage = encodeURIComponent("Hi! I'm interested in your products and would like to know more.");
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${defaultMessage}`;

  return (
    <>
      <Link
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed z-[50] bottom-6 right-6 bg-green-600  text-white rounded-full shadow-lg p-4 transition-colors duration-200 flex items-center justify-center"
        aria-label="Chat on WhatsApp"
      >
        <FaWhatsapp size={28} />
      </Link>
    </>
  );
}
