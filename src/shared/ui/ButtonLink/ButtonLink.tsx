import type { ComponentProps } from 'react';
import { Link } from '@/shared/i18n/navigation';
import type { ButtonProps } from '../Button';
import styles from '../Button/Button.module.css';

export type ButtonLinkProps = ComponentProps<typeof Link> & Pick<ButtonProps, 'variant' | 'size'>;

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      {...props}
      data-variant={variant}
      data-size={size}
      className={[styles.button, className].filter(Boolean).join(' ')}
    >
      {children}
    </Link>
  );
}
