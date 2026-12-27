'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { StockBatch } from '@/domains/stock/stock';
import { formatCalendarDate, formatMoney, formatNumber } from '@/shared/lib/formatters';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { useFlowerBatches } from './useFlowerBatches';
import styles from './Stock.module.css';
import workspace from '@/crm/workspace/Workspace.module.css';

export function FlowerBatches({
  client,
  flowerId,
  onConfirmCost,
}: {
  client: SupabaseClient;
  flowerId: string;
  onConfirmCost: (batch: StockBatch) => void;
}) {
  const t = useTranslations('crm.stock');
  const common = useTranslations('common');
  const locale = useLocale();
  const { batches, loading, failed, hasMore, loadMore, retry } = useFlowerBatches(
    client,
    flowerId,
    { includeEmpty: true },
  );
  return (
    <section className={workspace.section} aria-labelledby="flower-batches">
      <h2 id="flower-batches" className={workspace.panelTitle}>
        {t('batches')}
      </h2>
      <p className={workspace.muted}>{t('fifoDescription')}</p>
      {!batches.length && !loading && !failed && (
        <p className={workspace.muted}>{t('emptyBatches')}</p>
      )}
      <ol className={styles.history}>
        {batches.map((batch) => (
          <li key={batch.id} className={styles.movement}>
            <div className={styles.movementHead}>
              <strong>{t('batchNumber', { number: batch.sequence })}</strong>
              <Badge variant={batch.quantity > 0 ? 'botanical' : 'neutral'}>
                {t('batchRemaining', { quantity: formatNumber(batch.quantity, locale) })}
              </Badge>
            </div>
            <p className={workspace.muted}>{formatCalendarDate(batch.received_date, locale)}</p>
            <dl className={workspace.detailList}>
              <div className={workspace.detailRow}>
                <dt>{t('batchReceived')}</dt>
                <dd>{formatNumber(batch.initial_quantity, locale)}</dd>
              </div>
              <div className={workspace.detailRow}>
                <dt>{t('reserved')}</dt>
                <dd>{formatNumber(batch.reserved, locale)}</dd>
              </div>
              <div className={workspace.detailRow}>
                <dt>{t('available')}</dt>
                <dd>{formatNumber(batch.quantity - batch.reserved, locale)}</dd>
              </div>
              <div className={workspace.detailRow}>
                <dt>{t('unitCost')}</dt>
                <dd>
                  {batch.unit_cost === null
                    ? t('unknownCost')
                    : formatMoney(batch.unit_cost, locale)}
                </dd>
              </div>
              <div className={workspace.detailRow}>
                <dt>{t('batchValue')}</dt>
                <dd>
                  {batch.unit_cost === null
                    ? t('unknownCost')
                    : formatMoney(BigInt(batch.quantity) * BigInt(batch.unit_cost), locale)}
                </dd>
              </div>
            </dl>
            {batch.legacy && <p className={workspace.muted}>{t('legacyBatch')}</p>}
            {batch.cost_comment && <p className={styles.comment}>{batch.cost_comment}</p>}
            {batch.unit_cost === null && (
              <Button variant="outline" size="sm" onClick={() => onConfirmCost(batch)}>
                {t('confirmCost')}
              </Button>
            )}
          </li>
        ))}
      </ol>
      {loading && <p role="status">{common('loading')}</p>}
      {failed && (
        <div role="alert">
          <p className={styles.error}>{t('batchesFailed')}</p>
          <Button variant="outline" onClick={retry}>
            {common('retry')}
          </Button>
        </div>
      )}
      {hasMore && !failed && (
        <Button variant="outline" loading={loading} onClick={loadMore}>
          {t('moreBatches')}
        </Button>
      )}
    </section>
  );
}
