'use client';
import { useId } from 'react';
import { Phone } from 'lucide-react';
import { Field, fieldDescriptionIds } from '../Field/Field';
import { Input, type InputProps } from '../Input';
import styles from './PhoneInput.module.css';

export type PhoneInputProps = InputProps & { callingCode?: string };
export function PhoneInput({
  callingCode,
  id,
  label,
  description,
  error,
  className,
  ...props
}: PhoneInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  if (!callingCode)
    return (
      <Input
        {...props}
        id={inputId}
        label={label}
        description={description}
        error={error}
        className={className}
        type="tel"
        inputMode="tel"
      />
    );
  const prefixId = `${inputId}-prefix`;
  return (
    <Field id={inputId} label={label} description={description} error={error}>
      <div className={styles.phoneRow}>
        <span id={prefixId} className={styles.phonePrefix}>
          <Phone className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
          {callingCode}
        </span>
        <Input
          {...props}
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete={props.autoComplete ?? 'tel-national'}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={fieldDescriptionIds(
            inputId,
            { description, error },
            [props['aria-describedby'], prefixId].filter(Boolean).join(' '),
          )}
          className={[styles.phoneNumber, className].filter(Boolean).join(' ')}
        />
      </div>
    </Field>
  );
}
