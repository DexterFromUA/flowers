'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { MetricCard } from '@/shared/ui/MetricCard';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { StatusBadge, type OrderStatus } from '@/shared/ui/StatusBadge';
import { formatNumber } from '@/shared/lib/formatters';
import { previewOrders } from '@/crm/overview/previewDashboard';
import { previewDeliveryDetails, type PreviewOrder } from '@/crm/workspace/previewOperations';
import { OrderDetails } from '@/crm/orders/OrderDetails';
import { CrmWorkspace, CrmSearch, CrmEmptyResults } from '@/crm/workspace/CrmWorkspace';
import styles from '@/crm/workspace/Workspace.module.css';

export function DeliveriesPage() {
  const t = useTranslations('crm.deliveries');
  const common = useTranslations('crm.operations');
  const orders = useTranslations('crm.overview.orders');
  const locale = useLocale();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [selected, setSelected] = useState<PreviewOrder | null>(null);
  const search = query.trim().toLocaleLowerCase(locale);
  const rows = previewOrders.filter((order) => {
    const details = previewDeliveryDetails[order.id];
    return (
      (filter === 'all' || filter === order.status) &&
      [
        order.id,
        orders(`recipients.${order.recipient}`),
        common(`addresses.${details.address}`),
        common(`couriers.${details.courier}`),
      ]
        .join(' ')
        .toLocaleLowerCase(locale)
        .includes(search)
    );
  });
  return (
    <CrmWorkspace description={t('description')}>
      <div className={styles.metrics}>
        <MetricCard
          label={t('awaiting')}
          value={formatNumber(
            previewOrders.filter((order) => order.status === 'preparing').length,
            locale,
          )}
        />
        <MetricCard
          label={t('inTransit')}
          value={formatNumber(
            previewOrders.filter((order) => order.status === 'courier').length,
            locale,
          )}
        />
        <MetricCard
          label={t('completed')}
          value={formatNumber(
            previewOrders.filter((order) => order.status === 'delivered').length,
            locale,
          )}
        />
      </div>
      <Card layout="flush">
        <div className={styles.toolbar}>
          <CrmSearch value={query} onChange={setQuery} label={t('search')} />
          <FilterGroup
            size="md"
            label={t('filter')}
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
                label: common('recipient'),
                render: (order) => (
                  <div className={styles.copy}>
                    <span>{orders(`recipients.${order.recipient}`)}</span>
                    <span className={styles.mono}>{order.phone}</span>
                  </div>
                ),
              },
              {
                id: 'address',
                label: common('address'),
                render: (order) => common(`addresses.${previewDeliveryDetails[order.id].address}`),
              },
              {
                id: 'window',
                label: common('window'),
                className: styles.nowrap,
                render: (order) => order.window,
              },
              {
                id: 'courier',
                label: common('courier'),
                render: (order) => common(`couriers.${previewDeliveryDetails[order.id].courier}`),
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
