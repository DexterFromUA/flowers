import type { ReactNode } from 'react';
import styles from './Field.module.css';

export interface FieldLabels {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
}

export function fieldDescriptionIds(id: string, labels: FieldLabels, existing?: string) {
  return (
    [
      existing,
      labels.description ? `${id}-description` : undefined,
      labels.error ? `${id}-error` : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined
  );
}

export function Field({
  id,
  label,
  description,
  error,
  children,
}: FieldLabels & { id: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {description && (
        <span className={styles.description} id={`${id}-description`}>
          {description}
        </span>
      )}
      {error && (
        <span className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
