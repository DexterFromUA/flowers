'use client';

import { useId, type ComponentPropsWithRef } from 'react';
import { Field, fieldDescriptionIds, type FieldLabels } from '../Field/Field';
import styles from '../Field/Control.module.css';

export type SelectProps = ComponentPropsWithRef<'select'> &
  FieldLabels & { controlSize?: 'sm' | 'md' | 'lg' };

export function Select({
  id,
  label,
  description,
  error,
  className,
  controlSize = 'md',
  children,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} label={label} description={description} error={error}>
      <select
        {...props}
        id={inputId}
        data-control-size={controlSize}
        className={[styles.control, className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={fieldDescriptionIds(
          inputId,
          { description, error },
          props['aria-describedby'],
        )}
      >
        {children}
      </select>
    </Field>
  );
}
