'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { MetricCard } from '@/shared/ui/MetricCard';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { StatusBadge, type OrderStatus } from '@/shared/ui/StatusBadge';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import { previewOrders } from '@/crm/overview/previewDashboard';
import { CrmWorkspace, CrmSearch, CrmEmptyResults } from '@/crm/workspace/CrmWorkspace';
import type { PreviewOrder } from '@/crm/workspace/previewOperations';
import { OrderDetails } from './OrderDetails';
import styles from '@/crm/workspace/Workspace.module.css';

export function OrdersPage() {
  const t = useTranslations('crm.orders');
  const common = useTranslations('crm.operations');
  const orders = useTranslations('crm.overview.orders');
  const bouquets = useTranslations('shop.bouquets');
  const locale = useLocale();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [selected, setSelected] = useState<PreviewOrder | null>(null);
  const search = query.trim().toLocaleLowerCase(locale);
  const rows = previewOrders.filter(
    (order) =>
      (filter === 'all' || order.status === filter) &&
      [order.id, order.phone, orders(`recipients.${order.recipient}`)]
        .join(' ')
        .toLocaleLowerCase(locale)
        .includes(search),
  );
  return (
    <CrmWorkspace description={t('description')}>
      <div className={styles.metrics}>
        <MetricCard label={t('total')} value={formatNumber(previewOrders.length, locale)} />
        <MetricCard
          label={t('active')}
          value={formatNumber(
            previewOrders.filter((order) => order.status !== 'delivered').length,
            locale,
          )}
        />
        <MetricCard
          label={t('value')}
          value={formatMoney(
            previewOrders.reduce((sum, order) => sum + order.price, 0),
            locale,
          )}
          compactValue
        />
      </div>
      <Card layout="flush">
        <div className={styles.toolbar}>
          <CrmSearch value={query} onChange={setQuery} label={t('search')} />
          <FilterGroup
            size="md"
            label={orders('filterLabel')}
            value={filter}
            onChange={setFilter}
            options={(['all', 'preparing', 'courier', 'delivered'] as const).map((value) => ({
              value,
              label: value === 'all' ? common('all') : orders(`statuses.${value}`),
            }))}
          />
        </div>
        {rows.length ? (
          <DataTable
            label={t('title')}
            rows={rows}
            rowKey={(order) => order.id}
            columns={[
              {
                id: 'order',
                label: orders('columns.order'),
                rowHeader: true,
                render: (order) => (
                  <Button variant="ghost" size="sm" onClick={() => setSelected(order)}>
                    {'#' + order.id}
                  </Button>
                ),
              },
              {
                id: 'recipient',
                label: orders('columns.recipient'),
                render: (order) => (
                  <div className={styles.copy}>
                    <span>{orders(`recipients.${order.recipient}`)}</span>
                    <span className={styles.mono}>{order.phone}</span>
                  </div>
                ),
              },
              {
                id: 'bouquet',
                label: common('composition'),
                render: (order) =>
                  order.bouquet === 'custom'
                    ? orders('customBouquet')
                    : bouquets(`${order.bouquet}.title`),
              },
              {
                id: 'window',
                label: orders('columns.window'),
                className: styles.nowrap,
                render: (order) => order.window,
              },
              {
                id: 'status',
                label: orders('columns.status'),
                render: (order) => (
                  <StatusBadge status={order.status}>
                    {orders(`statuses.${order.status}`)}
                  </StatusBadge>
                ),
              },
              {
                id: 'total',
                label: orders('columns.total'),
                className: styles.nowrap,
                render: (order) => formatMoney(order.price, locale),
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
      {selected && <OrderDetails order={selected} onClose={() => setSelected(null)} />}
    </CrmWorkspace>
  );
}
