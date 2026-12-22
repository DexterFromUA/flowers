'use client';

import { useId, type ComponentPropsWithRef } from 'react';
import { Field, fieldDescriptionIds, type FieldLabels } from '../Field/Field';
import controls from '../Field/Control.module.css';
import styles from './Textarea.module.css';

export type TextareaProps = ComponentPropsWithRef<'textarea'> & FieldLabels;

export function Textarea({ id, label, description, error, className, ...props }: TextareaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} label={label} description={description} error={error}>
      <textarea
        {...props}
        id={inputId}
        className={[controls.control, styles.textarea, className].filter(Boolean).join(' ')}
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
