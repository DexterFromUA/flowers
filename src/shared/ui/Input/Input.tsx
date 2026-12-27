'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Field, fieldDescriptionIds, type FieldLabels } from '../Field/Field';
import styles from '../Field/Control.module.css';
import inputStyles from './Input.module.css';

export type InputProps = ComponentPropsWithRef<'input'> &
  FieldLabels & { leadingIcon?: ReactNode; controlSize?: 'sm' | 'md' | 'lg' };

export function Input({
  id,
  label,
  description,
  error,
  className,
  leadingIcon,
  controlSize = 'md',
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const control = (
    <input
      {...props}
      id={inputId}
      data-control-size={controlSize}
      className={[styles.control, leadingIcon && inputStyles.withIcon, className]
        .filter(Boolean)
        .join(' ')}
      aria-invalid={error ? true : props['aria-invalid']}
      aria-describedby={fieldDescriptionIds(
        inputId,
        { description, error },
        props['aria-describedby'],
      )}
    />
  );

  return (
    <Field id={inputId} label={label} description={description} error={error}>
      {leadingIcon ? (
        <div className={inputStyles.wrapper}>
          <span className={inputStyles.icon} aria-hidden="true">
            {leadingIcon}
          </span>
          {control}
        </div>
      ) : (
        control
      )}
    </Field>
  );
}
