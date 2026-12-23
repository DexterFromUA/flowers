'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { fieldDescriptionIds } from '../Field/Field';
import styles from './OptionCard.module.css';

export type OptionCardProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  label: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  compact?: boolean;
};

export function OptionCard({
  id,
  label,
  description,
  leading,
  className,
  compact = false,
  ...props
}: OptionCardProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label
      className={[styles.option, className].filter(Boolean).join(' ')}
      htmlFor={inputId}
      data-compact={compact || undefined}
    >
      <input
        {...props}
        className={styles.input}
        id={inputId}
        type="radio"
        aria-labelledby={
          props['aria-labelledby'] ?? (props['aria-label'] ? undefined : `${inputId}-label`)
        }
        aria-describedby={fieldDescriptionIds(inputId, { description }, props['aria-describedby'])}
      />
      {leading && (
        <span className={styles.leading} aria-hidden="true">
          {leading}
        </span>
      )}
      <span className={styles.content}>
        <span className={styles.label} id={`${inputId}-label`}>
          {label}
        </span>
        {description && (
          <span className={styles.description} id={`${inputId}-description`}>
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
