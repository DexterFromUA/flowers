'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Field, fieldDescriptionIds } from '../Field/Field';
import styles from '../Field/Choice.module.css';

export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
};

export function Checkbox({ id, label, description, error, className, ...props }: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} description={description} error={error}>
      <label className={styles.label} htmlFor={inputId}>
        <input
          {...props}
          id={inputId}
          type="checkbox"
          className={[styles.control, className].filter(Boolean).join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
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
