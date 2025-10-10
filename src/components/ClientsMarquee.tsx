'use client';

import Image from 'next/image';
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from '@/components/ui/marquee';

const clients = [
    { name: 'Pranzo Hotel & Restaurant', logo: '/clients/pranzo-hotel.png' },
    { name: 'Powerline Technologies', logo: '/clients/powerline-technologies.png' },
    { name: 'World Bank Islamabad', logo: '/clients/world-bank.png' },
    { name: 'Islamabad Lights', logo: '/clients/islamabad-lights.png' },
    { name: 'Ultronics', logo: '/clients/ultronics.png' },
    { name: 'Evetech Solutions', logo: '/clients/evetech-solutions.png' },
    { name: 'Motorway City', logo: '/clients/motorway-city.png' },
    { name: 'Chitral Associates', logo: '/clients/chitral-associates.png' },
    { name: 'SecretSky Cafe', logo: '/clients/secretsky-cafe.png' },
    { name: 'FNZ Trading', logo: '/clients/fnz-trading.png' },
];

export default function ClientsMarquee() {
    return (
        <section className="py-16 bg-white border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                        Trusted by Leading Organizations
                    </h2>
                    <p className="text-gray-600 max-w-2xl mx-auto text-lg">
                        We&apos;re proud to illuminate spaces for prestigious organizations and businesses across Pakistan.
                    </p>
                </div>

                <Marquee className="py-6">
                    <MarqueeFade side="left" className="bg-gradient-to-r from-white to-transparent" />
                    <MarqueeFade side="right" className="bg-gradient-to-l from-white to-transparent" />
                    <MarqueeContent speed={30} pauseOnHover={false}>
                        {clients.map((client, index) => (
                            <MarqueeItem key={index} className="mx-8">
                                <div className="relative flex items-center justify-center w-36 h-24 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl shadow-sm">
                                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/20 to-transparent rounded-2xl"></div>
                                    <Image
                                        src={client.logo}
                                        alt={client.name}
                                        width={144}
                                        height={96}
                                        className="relative z-10 w-28 h-16 object-contain opacity-70"
                                        unoptimized
                                    />
                                </div>
                            </MarqueeItem>
                        ))}
                    </MarqueeContent>
                </Marquee>
            </div>
        </section>
    );
}