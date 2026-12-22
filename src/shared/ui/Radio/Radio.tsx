'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Field, fieldDescriptionIds } from '../Field/Field';
import styles from '../Field/Choice.module.css';

export type RadioProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
};

export function Radio({ id, label, description, error, className, ...props }: RadioProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} description={description} error={error}>
      <label className={styles.label} htmlFor={inputId}>
        <input
          {...props}
          id={inputId}
          type="radio"
          className={[styles.control, className].filter(Boolean).join(' ')}
          aria-describedby={fieldDescriptionIds(
            inputId,
            { description, error },
            props['aria-describedby'],
          )}
        />
        <span>{label}</span>
      </label>
    </Field>
  );
}
