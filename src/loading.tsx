import type { CSSProperties } from 'react';
import styles from './loading.module.css';

interface LoadingProps {
  sizeFactor?: number;
  inline?: boolean;
  label?: string;
  showLabel?: boolean;
  decorative?: boolean;
  tone?: 'brand' | 'inherit';
}

export default function Loading({
  sizeFactor = 1,
  inline = false,
  label = 'Loading',
  showLabel = false,
  decorative = false,
  tone = 'brand',
}: LoadingProps) {
  const factor = Number.isFinite(sizeFactor) && sizeFactor > 0 ? sizeFactor : 1;

  return (
    <span
      className={inline ? styles.inline : styles.container}
      style={{ '--loading-size': factor } as CSSProperties}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      <span className={styles.dots} data-tone={tone} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className={showLabel ? 'text-sm text-muted-foreground' : 'sr-only'}>{label}</span>
    </span>
  );
}
