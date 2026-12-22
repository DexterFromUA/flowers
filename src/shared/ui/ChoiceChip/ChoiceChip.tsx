import type { ComponentPropsWithRef } from 'react';
import styles from './ChoiceChip.module.css';

export type ChoiceChipProps = ComponentPropsWithRef<'button'> & {
  selected?: boolean;
  tone?: 'blush' | 'sage';
};

export function ChoiceChip({
  selected = false,
  tone = 'blush',
  type = 'button',
  className,
  children,
  ...props
}: ChoiceChipProps) {
  return (
    <button
      {...props}
      type={type}
      aria-pressed={selected}
      data-tone={tone}
      className={[styles.chip, className].filter(Boolean).join(' ')}
    >
      {children}
    </button>
  );
}
