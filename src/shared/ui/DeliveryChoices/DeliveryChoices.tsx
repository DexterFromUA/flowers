import type { ReactNode } from 'react';
import { OptionCard } from '../OptionCard';
import type { OptionCardProps } from '../OptionCard/OptionCard';
import styles from './DeliveryChoices.module.css';

export interface DeliveryChoice {
  id: string;
  label: ReactNode;
  description: ReactNode;
}
export interface DeliveryChoiceProps {
  label: ReactNode;
  options: readonly DeliveryChoice[];
  inputProps: Pick<OptionCardProps, 'onChange' | 'onBlur' | 'ref'> & { name: string };
  value?: string;
  defaultValue?: string;
}
export function DeliveryChoices({
  label,
  options,
  inputProps,
  value,
  defaultValue,
  variant,
}: DeliveryChoiceProps & { variant: 'date' | 'time' }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend>{label}</legend>
      <div className={variant === 'date' ? styles.dateGrid : styles.windowGrid}>
        {options.map(({ id, label, description }) => (
          <OptionCard
            key={id}
            {...inputProps}
            value={id}
            checked={value === undefined ? undefined : value === id}
            defaultChecked={defaultValue === undefined ? undefined : defaultValue === id}
            label={label}
            description={description}
            compact
            className={styles.scheduleChoice}
          />
        ))}
      </div>
    </fieldset>
  );
}
