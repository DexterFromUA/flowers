import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import styles from './QuantityStepper.module.css';

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export function QuantityStepper({ value, onChange, min = 1, max, label }: QuantityStepperProps) {
  const t = useTranslations('common');

  return (
    <div className={styles.stepper} role="group" aria-label={label ?? t('quantity')}>
      <button
        type="button"
        aria-label={t('decreaseQuantity')}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden="true" />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label={t('increaseQuantity')}
        disabled={max !== undefined && value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}
