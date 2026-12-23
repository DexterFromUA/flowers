import type { ReactNode } from 'react';
import { Card } from '../Card';
import styles from './MetricCard.module.css';

export function MetricCard({
  label,
  value,
  detail,
  compactValue = false,
}: {
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
  compactValue?: boolean;
}) {
  return (
    <Card className={styles.metric}>
      <p className={styles.metadata}>{label}</p>
      <div className={styles.metricRow}>
        <span className={styles.metricValue} data-compact={compactValue || undefined}>
          {value}
        </span>
        {typeof detail === 'string' ? <span className={styles.muted}>{detail}</span> : detail}
      </div>
    </Card>
  );
}
