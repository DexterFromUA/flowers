'use client';

import { useId, type ComponentPropsWithRef } from 'react';
import { Field, fieldDescriptionIds, type FieldLabels } from '../Field/Field';
import styles from '../Field/Control.module.css';

export type InputProps = ComponentPropsWithRef<'input'> & FieldLabels;

export function Input({ id, label, description, error, className, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} label={label} description={description} error={error}>
      <input
        {...props}
        id={inputId}
        className={[styles.control, className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={fieldDescriptionIds(
          inputId,
          { description, error },
          props['aria-describedby'],
        )}
      />
    </Field>
  );
}
