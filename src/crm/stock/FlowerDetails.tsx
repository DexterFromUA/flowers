'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Flower, MovementKind, StockBatch } from '@/domains/stock/stock';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import { Drawer } from '@/shared/ui/Drawer';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { FlowerBatches } from './FlowerBatches';
import { FlowerHistory } from './FlowerHistory';
import styles from './Stock.module.css';
import workspace from '@/crm/workspace/Workspace.module.css';

export function FlowerDetails({
  client,
  flower,
  onClose,
  onEdit,
  onMove,
  onArchive,
  onConfirmCost,
}: {
  client: SupabaseClient;
  flower: Flower;
  onClose: () => void;
  onEdit: () => void;
  onMove: (kind: MovementKind) => void;
  onArchive: () => void;
  onConfirmCost: (batch: StockBatch) => void;
}) {
  const t = useTranslations('crm.stock');
  const locale = useLocale();
  const title = locale === 'uk' ? flower.name_uk : flower.name_en;
  return (
    <Drawer
      open
      title={title}
      description={t('details')}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      headerAccessory={
        <Badge variant={flower.archived ? 'neutral' : flower.needs_restock ? 'brand' : 'botanical'}>
          {flower.archived ? t('archived') : flower.needs_restock ? t('low') : t('enough')}
        </Badge>
      }
      footer={
        <div className={styles.actions}>
          <Button variant="outline" onClick={onEdit}>
            {t('edit')}
          </Button>
          <Button variant="outline" onClick={onArchive}>
            {flower.archived ? t('restore') : t('archive')}
          </Button>
        </div>
      }
    >
      <div className={workspace.details}>
        {!flower.archived && (
          <div className={styles.actions}>
            <Button size="sm" onClick={() => onMove('receipt')}>
              {t('movements.receipt')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => onMove('write_off')}>
              {t('movements.write_off')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => onMove('recount')}>
              {t('movements.recount')}
            </Button>
          </div>
        )}
        <dl className={workspace.detailList}>
          <div className={workspace.detailRow}>
            <dt>{t('nameUk')}</dt>
            <dd lang="uk">{flower.name_uk}</dd>
          </div>
          <div className={workspace.detailRow}>
            <dt>{t('nameEn')}</dt>
            <dd lang="en">{flower.name_en}</dd>
          </div>
          <div className={workspace.detailRow}>
            <dt>{t('type')}</dt>
            <dd>{t(`types.${flower.kind}`)}</dd>
          </div>
          {flower.variety && (
            <div className={workspace.detailRow}>
              <dt>{t('variety')}</dt>
              <dd>{flower.variety}</dd>
            </div>
          )}
          {flower.color && (
            <div className={workspace.detailRow}>
              <dt>{t('color')}</dt>
              <dd>{flower.color}</dd>
            </div>
          )}
          <div className={workspace.detailRow}>
            <dt>{t('salePrice')}</dt>
            <dd>{formatMoney(flower.sale_price, locale)}</dd>
          </div>
          <div className={workspace.detailRow}>
            <dt>{t('quantity')}</dt>
            <dd>{formatNumber(flower.quantity, locale)}</dd>
          </div>
          <div className={workspace.detailRow}>
            <dt>{t('reserved')}</dt>
            <dd>{formatNumber(flower.reserved, locale)}</dd>
          </div>
          <div className={workspace.detailRow}>
            <dt>{t('available')}</dt>
            <dd>{formatNumber(flower.available, locale)}</dd>
          </div>
          <div className={workspace.detailRow}>
            <dt>{t('minimum')}</dt>
            <dd>{formatNumber(flower.minimum, locale)}</dd>
          </div>
        </dl>
        <FlowerBatches
          key={'batches-' + flower.version}
          client={client}
          flowerId={flower.id}
          onConfirmCost={onConfirmCost}
        />
        <FlowerHistory key={flower.version} client={client} flowerId={flower.id} />
      </div>
    </Drawer>
  );
}
