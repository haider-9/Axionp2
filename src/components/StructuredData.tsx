import { serializeJsonLd } from '@/lib/serializeJsonLd';

export default function StructuredData({ nodes }: { nodes: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd({ '@context': 'https://schema.org', '@graph': nodes }),
      }}
    />
  );
}
