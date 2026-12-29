import type { ComponentPropsWithRef } from 'react';
import styles from './Card.module.css';

export type CardProps = ComponentPropsWithRef<'div'> & {
  variant?: 'surface' | 'muted' | 'highlight';
  layout?: 'default' | 'flush';
  interactive?: boolean;
};

export function Card({
  variant = 'surface',
  layout = 'default',
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      data-variant={variant}
      data-layout={layout}
      data-interactive={interactive || undefined}
      className={[styles.card, className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}
