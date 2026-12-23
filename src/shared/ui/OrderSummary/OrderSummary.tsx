import type { ReactNode } from 'react';
import styles from './OrderSummary.module.css';

type SummaryLine = { label: ReactNode; value: ReactNode };
export function OrderSummary({
  subtotal,
  delivery,
  total,
  variant = 'checkout',
}: {
  subtotal: SummaryLine;
  delivery: SummaryLine & { metadata?: boolean };
  total: SummaryLine;
  variant?: 'cart' | 'checkout';
}) {
  return (
    <dl className={styles.summary} data-variant={variant}>
      <div>
        <dt>{subtotal.label}</dt>
        <dd>{subtotal.value}</dd>
      </div>
      <div>
        <dt>{delivery.label}</dt>
        <dd className={delivery.metadata ? styles.metadata : undefined}>{delivery.value}</dd>
      </div>
      <div className={styles.total}>
        <dt>{total.label}</dt>
        <dd>{total.value}</dd>
      </div>
    </dl>
  );
}
