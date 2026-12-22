import type { ComponentPropsWithRef } from 'react';
import styles from './Badge.module.css';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  variant?: 'neutral' | 'brand' | 'botanical' | 'success' | 'warning' | 'danger' | 'info';
}

export function Badge({ variant = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      data-variant={variant}
      className={[styles.badge, className].filter(Boolean).join(' ')}
    >
      {children}
    </span>
  );
}
