import type { ReactNode } from 'react';
import { Badge } from '../Badge';
import styles from './StatusBadge.module.css';

const variants = { preparing: 'brand', courier: 'botanical', delivered: 'neutral' } as const;
export type OrderStatus = keyof typeof variants;

export function StatusBadge({
  status,
  children,
  compact = false,
}: {
  status: OrderStatus;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <Badge variant={variants[status]} className={styles.status} data-compact={compact || undefined}>
      {children}
    </Badge>
  );
}
