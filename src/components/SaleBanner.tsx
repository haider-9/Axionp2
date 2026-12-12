import { getImageProps } from 'next/image';

export default function SaleBanner({ eager = false, className }: {
  eager?: boolean;
  className?: string;
}) {
  const common = { alt: '12.12 Mega Sale', sizes: '(min-width: 1360px) 1360px, 100vw' };
  const { props: mobile } = getImageProps({
    ...common, src: '/Mobile Sale Banner 12.12 Sale.webp', width: 1086, height: 1448,
  });
  const { props: desktop } = getImageProps({
    ...common, src: '/desktop sale banner 12.12.webp', width: 1920, height: 480,
    className: 'w-full h-auto',
    loading: eager ? 'eager' : 'lazy',
  });

  return (
    <picture className={className}>
      <source media="(max-width: 639.98px)" srcSet={mobile.srcSet} sizes={mobile.sizes} width={1086} height={1448} />
      <img {...desktop} alt={common.alt} />
    </picture>
  );
}
