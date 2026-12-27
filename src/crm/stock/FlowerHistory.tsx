'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import { flowerHistory, type StockMovement } from '@/domains/stock/stock';
import {
  formatCalendarDate,
  formatDateTime,
  formatMoney,
  formatNumber,
} from '@/shared/lib/formatters';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import styles from './Stock.module.css';
import workspace from '@/crm/workspace/Workspace.module.css';

export function FlowerHistory({ client, flowerId }: { client: SupabaseClient; flowerId: string }) {
  const t = useTranslations('crm.stock');
  const common = useTranslations('common');
  const locale = useLocale();
  const [items, setItems] = useState<StockMovement[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    flowerHistory(client, flowerId)
      .then((result) => {
        if (active) {
          setItems(result.items);
          setHasMore(result.hasMore);
          setLoading(false);
          setError(false);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [client, flowerId, retry]);
  async function more() {
    setLoading(true);
    setError(false);
    try {
      const result = await flowerHistory(client, flowerId, items.at(-1)?.sequence);
      setItems((previous) => [...previous, ...result.items]);
      setHasMore(result.hasMore);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className={workspace.section} aria-labelledby="flower-history">
      <h2 className={workspace.panelTitle} id="flower-history">
        {t('history')}
      </h2>
      {!items.length && !loading && !error && (
        <p className={workspace.muted}>{t('emptyHistory')}</p>
      )}
      <ol className={styles.history}>
        {items.map((item) => (
          <li className={styles.movement} key={item.id}>
            <div className={styles.movementHead}>
              <strong>{t(`movements.${item.kind}`)}</strong>
              <Badge variant={item.delta < 0 ? 'brand' : 'botanical'}>
                {(item.delta > 0 ? '+' : '') + formatNumber(item.delta, locale)}
              </Badge>
            </div>
            <p className={workspace.muted}>{formatCalendarDate(item.operation_date, locale)}</p>
            <p>
              {t('balanceChange', {
                before: formatNumber(item.quantity_before, locale),
                after: formatNumber(item.quantity_after, locale),
              })}
            </p>
            <p className={workspace.muted}>{t(`reasons.${item.reason}`)}</p>
            <MovementAllocations movement={item} />
            {item.comment && <p className={styles.comment}>{item.comment}</p>}
            <p className={workspace.muted}>
              {t('recordedAt', { date: formatDateTime(item.created_at, locale) })}
            </p>
          </li>
        ))}
      </ol>
      {loading && (
        <p role="status" className={workspace.muted}>
          {common('loading')}
        </p>
      )}
      {error && (
        <div role="alert">
          <p className={styles.error}>{t('historyFailed')}</p>
          <Button
            variant="outline"
            onClick={() => {
              if (items.length) void more();
              else {
                setLoading(true);
                setError(false);
                setRetry((value) => value + 1);
              }
            }}
          >
            {common('retry')}
          </Button>
        </div>
      )}
      {hasMore && !error && (
        <Button variant="outline" loading={loading} onClick={more}>
          {t('moreHistory')}
        </Button>
      )}
    </section>
  );
}

function MovementAllocations({ movement }: { movement: StockMovement }) {
  const t = useTranslations('crm.stock');
  const locale = useLocale();
  if (!movement.allocations.length) return null;
  const known = movement.allocations.every((allocation) => allocation.unit_cost !== null);
  const value = movement.allocations.reduce(
    (total, allocation) =>
      total + BigInt(Math.abs(allocation.quantity_delta)) * BigInt(allocation.unit_cost ?? 0),
    0n,
  );
  return (
    <div className={workspace.section}>
      <ul className={styles.allocations}>
        {movement.allocations.map((allocation) => (
          <li key={allocation.batch_id} className={styles.allocation}>
            <strong>{t('batchNumber', { number: allocation.batch_sequence })}</strong>
            <span>{formatCalendarDate(allocation.received_date, locale)}</span>
            <span>
              {t('allocationDetail', {
                quantity: formatNumber(Math.abs(allocation.quantity_delta), locale),
                cost:
                  allocation.unit_cost === null
                    ? t('unknownCost')
                    : formatMoney(allocation.unit_cost, locale),
              })}
            </span>
          </li>
        ))}
      </ul>
      <p>{t('movementValue', { cost: known ? formatMoney(value, locale) : t('unknownCost') })}</p>
      {movement.allocations.some((allocation) => allocation.migrated) && (
        <p className={workspace.muted}>{t('reconstructedAllocations')}</p>
      )}
    </div>
  );
}
