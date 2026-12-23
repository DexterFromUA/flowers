import type { ComponentPropsWithRef, ReactNode } from 'react';
import styles from './SplitLayout.module.css';

export type SplitLayoutProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  primary: ReactNode;
  secondary: ReactNode;
  ratio?: 'equal' | 'primary-wide' | 'secondary-wide' | 'primary-two-thirds';
};

export function SplitLayout({
  primary,
  secondary,
  ratio = 'equal',
  className,
  ...props
}: SplitLayoutProps) {
  return (
    <div
      {...props}
      data-ratio={ratio}
      className={[styles.split, className].filter(Boolean).join(' ')}
    >
      <div className={styles.column}>{primary}</div>
      <div className={styles.column}>{secondary}</div>
    </div>
  );
}
