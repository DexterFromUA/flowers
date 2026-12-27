'use client';

import { useId, type ComponentPropsWithRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { Field, fieldDescriptionIds, type FieldLabels } from '../Field/Field';
import styles from '../Field/Control.module.css';
import selectStyles from './Select.module.css';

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
  const showIndicator = !props.multiple && (props.size ?? 0) <= 1;

  return (
    <Field id={inputId} label={label} description={description} error={error}>
      <div className={selectStyles.wrapper}>
        <select
          {...props}
          id={inputId}
          data-control-size={controlSize}
          className={[styles.control, showIndicator && selectStyles.select, className]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={fieldDescriptionIds(
            inputId,
            { description, error },
            props['aria-describedby'],
          )}
        >
          {children}
        </select>
        {showIndicator && <ChevronDown className={selectStyles.indicator} aria-hidden="true" />}
      </div>
    </Field>
  );
}
