import type { ComponentPropsWithRef } from 'react';
import styles from './Container.module.css';

export type ContainerProps = ComponentPropsWithRef<'div'> & {
  width?: 'shop' | 'crm' | 'narrow';
};

export function Container({ width = 'shop', className, children, ...props }: ContainerProps) {
  return (
    <div
      {...props}
      data-width={width}
      className={[styles.container, className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}
