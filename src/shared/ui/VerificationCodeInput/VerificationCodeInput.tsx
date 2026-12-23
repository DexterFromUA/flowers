'use client';

import { useEffect, useId, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { Input } from '../Input';
import styles from './VerificationCodeInput.module.css';

export const verificationCodeLength = 6;

export interface VerificationCodeInputProps {
  label: string;
  digitLabel: (position: number) => string;
  value: readonly string[];
  onChange: (value: string[]) => void;
  error?: string;
  focusOnMount?: boolean;
}

export function emptyVerificationCode() {
  return Array.from({ length: verificationCodeLength }, () => '');
}

export function VerificationCodeInput({
  label,
  digitLabel,
  value,
  onChange,
  error,
  focusOnMount = false,
}: VerificationCodeInputProps) {
  const errorId = useId();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (focusOnMount) inputs.current[0]?.focus();
  }, [focusOnMount]);

  function focus(index: number) {
    inputs.current[Math.max(0, Math.min(verificationCodeLength - 1, index))]?.focus();
  }

  function fill(index: number, text: string) {
    const digits = text.replace(/[^0-9]/g, '');
    const next = Array.from(
      { length: verificationCodeLength },
      (_, position) => value[position] ?? '',
    );

    if (!digits) {
      if (text === '') {
        next[index] = '';
        onChange(next);
      }
      return;
    }

    const start = digits.length >= verificationCodeLength ? 0 : index;
    for (
      let position = 0;
      position < digits.length && start + position < verificationCodeLength;
      position += 1
    ) {
      next[start + position] = digits.charAt(position);
    }
    onChange(next);
    focus(start + digits.length);
  }

  function paste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    const text = event.clipboardData.getData('text');
    if (!/[0-9]/.test(text)) return;
    event.preventDefault();
    fill(index, text);
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === 'Backspace' && !value[index] && index > 0) {
      event.preventDefault();
      const next = [...value];
      next[index - 1] = '';
      onChange(next);
      focus(index - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focus(index + 1);
    }
  }

  return (
    <fieldset className={styles.fieldset}>
      <legend>{label}</legend>
      <div className={styles.slots}>
        {Array.from({ length: verificationCodeLength }, (_, index) => (
          <Input
            key={index}
            ref={(element) => {
              inputs.current[index] = element;
            }}
            value={value[index] ?? ''}
            aria-label={digitLabel(index + 1)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={styles.digit}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => fill(index, event.target.value)}
            onPaste={(event) => paste(event, index)}
            onKeyDown={(event) => keyDown(event, index)}
          />
        ))}
      </div>
      {error && (
        <p className={styles.error} role="alert" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
