'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { DataTable } from '@/shared/ui/DataTable';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { Card } from '@/shared/ui/Card';
import { formatMoney } from '@/shared/lib/formatters';
import { previewOrders } from './previewDashboard';
import styles from './OverviewPage.module.css';

const filters = ['all', 'preparing', 'courier'] as const;

export function OrdersQueue() {
  const t = useTranslations('crm.overview.orders');
  const bouquets = useTranslations('shop.bouquets');
  const locale = useLocale();
  const [filter, setFilter] = useState<(typeof filters)[number]>('all');
  const orders = previewOrders.filter(({ status }) => filter === 'all' || status === filter);

  return (
    <section id="orders-queue" className={styles.anchorSection} aria-labelledby="orders-title">
      <Card className={styles.ordersCard}>
        <div className={styles.ordersHeader}>
          <div className={styles.panelCopy}>
            <h2 id="orders-title" className={styles.panelTitle}>
              {t('title')}
            </h2>
            <p className={styles.muted}>{t('description')}</p>
          </div>
          <FilterGroup
            label={t('filterLabel')}
            options={filters.map((value) => ({ value, label: t(`filters.${value}`) }))}
            value={filter}
            onChange={setFilter}
          />
        </div>
        <DataTable
          label={t('title')}
          rows={orders}
          rowKey={({ id }) => id}
          columns={[
            {
              id: 'order',
              label: t('columns.order'),
              rowHeader: true,
              className: styles.orderId,
              render: ({ id }) => `#${id}`,
            },
            {
              id: 'recipient',
              label: t('columns.recipient'),
              render: ({ recipient, phone }) => (
                <div className={styles.recipient}>
                  <span>{t(`recipients.${recipient}`)}</span>
                  <span className={styles.phone}>{phone}</span>
                </div>
              ),
            },
            {
              id: 'bouquet',
              label: t('columns.bouquet'),
              render: ({ bouquet }) =>
                bouquet === 'custom' ? t('customBouquet') : bouquets(`${bouquet}.title`),
            },
            {
              id: 'window',
              label: t('columns.window'),
              className: styles.deliveryWindow,
              render: ({ window }) => window,
            },
            {
              id: 'status',
              label: t('columns.status'),
              render: ({ status }) => (
                <StatusBadge status={status} compact>
                  {t(`statuses.${status}`)}
                </StatusBadge>
              ),
            },
            {
              id: 'total',
              label: t('columns.total'),
              className: styles.orderTotal,
              render: ({ price }) => formatMoney(price, locale),
            },
          ]}
        />
      </Card>
    </section>
  );
}
