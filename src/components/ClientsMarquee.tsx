'use client';

import Image from 'next/image';
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from '@/components/ui/marquee';

const clients = [
    { name: 'Pranzo Hotel', logo: '/clients/Pranzo Hotel.png' },
    { name: 'Islamabad Lights', logo: '/clients/Islamabad Lights.png' },
    { name: 'Ultronics Lights', logo: '/clients/Ultronics Lights.jpg' },
    { name: 'Evetech Solutions', logo: '/clients/Evetech.jpg' },
    { name: 'Motorway City', logo: '/clients/Motorway city.jpg' },
    { name: 'PLTi', logo: '/clients/PLTi.jpg' },
    { name: 'SecretSky Cafe', logo: '/clients/secret sky cafe.png' },
    { name: 'FNZ', logo: '/clients/fnz.svg' },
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
                    <MarqueeContent speed={60} pauseOnHover={false}>
                        {clients.map((client, index) => (
                            <MarqueeItem key={index} style={{ marginLeft: '55px', marginRight: '55px' }}>
                                <div className="flex items-center justify-center" style={{ height: '105px', width: '180px' }}>
                                    <Image
                                        src={client.logo}
                                        alt={client.name}
                                        width={180}
                                        height={105}
                                        className="object-contain"
                                        style={{ height: '105px', width: '180px' }}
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