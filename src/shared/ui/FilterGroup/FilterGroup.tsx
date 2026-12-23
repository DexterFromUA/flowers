'use client';
import type { ReactNode } from 'react';
import { Button } from '../Button';
import styles from './FilterGroup.module.css';

export function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'filters',
}: {
  label: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'filters' | 'catalog' | 'segmented';
}) {
  const inactiveVariant = variant === 'segmented' ? 'ghost' : 'outline';

  return (
    <div className={styles.group} data-variant={variant} role="group" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          variant={value === option.value ? 'primary' : inactiveVariant}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
