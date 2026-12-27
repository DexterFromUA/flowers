'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { DataTable } from '@/shared/ui/DataTable';
import { Drawer } from '@/shared/ui/Drawer';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { MetricCard } from '@/shared/ui/MetricCard';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import {
  catalogPreviewBouquets,
  type PreviewBouquet,
  type PreviewBouquetCategory,
  previewBouquetHref,
} from '@/shop/catalog/previewBouquets';
import { previewReadyStock } from '@/crm/overview/previewDashboard';
import { CrmWorkspace, CrmSearch, CrmEmptyResults } from '@/crm/workspace/CrmWorkspace';
import styles from '@/crm/workspace/Workspace.module.css';

export function BouquetsPage() {
  const t = useTranslations('crm.bouquets');
  const names = useTranslations('shop.bouquets');
  const common = useTranslations('crm.operations');
  const locale = useLocale();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | PreviewBouquetCategory>('all');
  const [selected, setSelected] = useState<PreviewBouquet | null>(null);
  const quantity = (id: string) =>
    previewReadyStock.find((item) => item.bouquet.id === id)?.quantity ?? 0;
  const rows = catalogPreviewBouquets.filter(
    (item) =>
      (filter === 'all' || item.category === filter) &&
      names(`${item.id}.title`)
        .toLocaleLowerCase(locale)
        .includes(query.trim().toLocaleLowerCase(locale)),
  );
  return (
    <CrmWorkspace description={t('description')}>
      <div className={styles.metrics}>
        <MetricCard
          label={t('total')}
          value={formatNumber(catalogPreviewBouquets.length, locale)}
        />
        <MetricCard
          label={t('ready')}
          value={formatNumber(
            previewReadyStock.reduce((sum, item) => sum + item.quantity, 0),
            locale,
          )}
        />
        <MetricCard
          label={t('limited')}
          value={formatNumber(previewReadyStock.filter((item) => item.low).length, locale)}
        />
      </div>
      <Card className={styles.tableCard}>
        <div className={styles.toolbar}>
          <CrmSearch value={query} onChange={setQuery} label={t('search')} />
          <FilterGroup
            size="md"
            label={t('filter')}
            value={filter}
            onChange={setFilter}
            options={(['all', 'hand-tied', 'vase', 'dried'] as const).map((value) => ({
              value,
              label: value === 'all' ? common('all') : t(`types.${value}`),
            }))}
          />
        </div>
        {rows.length ? (
          <DataTable
            label={t('title')}
            rows={rows}
            rowKey={(item) => item.id}
            columns={[
              {
                id: 'name',
                label: common('composition'),
                rowHeader: true,
                render: (item) => (
                  <div className={styles.product}>
                    <Image
                      src={item.image}
                      width={48}
                      height={48}
                      unoptimized
                      alt=""
                      className={styles.thumbnail}
                    />
                    <button className={styles.orderLink} onClick={() => setSelected(item)}>
                      {names(`${item.id}.title`)}
                    </button>
                  </div>
                ),
              },
              { id: 'category', label: t('type'), render: (item) => t(`types.${item.category}`) },
              {
                id: 'price',
                label: t('price'),
                className: styles.nowrap,
                render: (item) => formatMoney(item.price, locale),
              },
              {
                id: 'quantity',
                label: t('quantity'),
                render: (item) => (
                  <span className={styles.quantity}>{formatNumber(quantity(item.id), locale)}</span>
                ),
              },
              {
                id: 'status',
                label: t('availability'),
                render: (item) => (
                  <Badge
                    variant={
                      quantity(item.id) === 0
                        ? 'neutral'
                        : quantity(item.id) <= 2
                          ? 'brand'
                          : 'botanical'
                    }
                  >
                    {quantity(item.id) === 0
                      ? t('onRequest')
                      : quantity(item.id) <= 2
                        ? t('low')
                        : t('inStock')}
                  </Badge>
                ),
              },
            ]}
          />
        ) : (
          <CrmEmptyResults
            onReset={() => {
              setQuery('');
              setFilter('all');
            }}
          />
        )}
      </Card>
      {selected && (
        <Drawer
          open
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
          title={names(`${selected.id}.title`)}
          description={t('details')}
          footer={
            <ButtonLink href={previewBouquetHref(selected.id)} variant="outline">
              {t('viewShop')}
            </ButtonLink>
          }
        >
          <div className={styles.details}>
            <Image
              src={selected.image}
              width={640}
              height={480}
              unoptimized
              alt={names(`${selected.id}.title`)}
              className={styles.hero}
            />
            <Badge>{common('preview')}</Badge>
            <dl className={styles.detailList}>
              <div className={styles.detailRow}>
                <dt>{t('type')}</dt>
                <dd>{t(`types.${selected.category}`)}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t('quantity')}</dt>
                <dd>{formatNumber(quantity(selected.id), locale)}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t('petite')}</dt>
                <dd>{formatMoney(selected.petitePrice, locale)}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t('classic')}</dt>
                <dd>{formatMoney(selected.price, locale)}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>{t('grand')}</dt>
                <dd>{formatMoney(selected.grandPrice, locale)}</dd>
              </div>
            </dl>
          </div>
        </Drawer>
      )}
    </CrmWorkspace>
  );
}
