'use client';

import { useState } from 'react';
import { Flower2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { region } from '@/shared/config/region';
import { formatMoney } from '@/shared/lib/formatters';
import { previewBouquets } from '@/shop/catalog/previewBouquets';
import { getPreviewDeliveryDates, previewDeliveryWindows } from '@/shop/checkout/previewSchedule';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { DataTable } from '@/shared/ui/DataTable';
import { DeliveryDatePicker } from '@/shared/ui/DeliveryDatePicker';
import { DeliveryTimePicker } from '@/shared/ui/DeliveryTimePicker';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { MetricCard } from '@/shared/ui/MetricCard';
import { OrderSummary } from '@/shared/ui/OrderSummary';
import { PhoneInput } from '@/shared/ui/PhoneInput';
import { ProductRow } from '@/shared/ui/ProductRow';
import { QuantityStepper } from '@/shared/ui/QuantityStepper';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { useToast } from '@/shared/ui/Toast';
import styles from './Playbook.module.css';

const statuses = ['preparing', 'courier', 'delivered'] as const;
const orderFilters = ['all', 'preparing', 'courier'] as const;
const catalogFilters = ['all', 'hand-tied', 'vase', 'dried'] as const;
const authModes = ['signin', 'register'] as const;
const rows = [
  { ...previewBouquets.blush, status: 'preparing' },
  { ...previewBouquets.sage, status: 'courier' },
  { ...previewBouquets.dried, status: 'delivered' },
] as const;

export function ReusableComponents() {
  const t = useTranslations('playbook.reusable');
  const orders = useTranslations('crm.overview.orders');
  const metrics = useTranslations('crm.overview.metrics');
  const stock = useTranslations('crm.overview.stock');
  const catalog = useTranslations('shop.catalog');
  const auth = useTranslations('shop.auth');
  const recipient = useTranslations('shop.checkout.recipient');
  const schedule = useTranslations('shop.checkout.schedule');
  const checkout = useTranslations('shop.checkout.summary');
  const cart = useTranslations('shop.layout.cart');
  const bouquets = useTranslations('shop.bouquets');
  const profile = useTranslations('shop.profile.orders');
  const locale = useLocale();
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof orderFilters)[number]>('all');
  const [catalogFilter, setCatalogFilter] = useState<(typeof catalogFilters)[number]>('all');
  const [mode, setMode] = useState<(typeof authModes)[number]>('signin');
  const [quantity, setQuantity] = useState(1);
  const dates = getPreviewDeliveryDates(
    locale === 'en' ? 'en' : 'uk',
    schedule('today'),
    schedule('tomorrow'),
  );
  const [date, setDate] = useState(dates[0]?.id ?? '');
  const [window, setWindow] = useState('afternoon');
  const product = previewBouquets.blush;
  const title = bouquets('blush.title');
  const description = bouquets('blush.meta');
  const price = formatMoney(product.price * quantity, locale);
  const summary = {
    subtotal: { label: cart('subtotal'), value: price },
    delivery: { label: cart('delivery'), value: checkout('complimentary'), metadata: true },
    total: { label: cart('total'), value: price },
  };
  const visibleRows = rows.filter(({ status }) => filter === 'all' || status === filter);

  return (
    <section id="reusable" className={styles.section}>
      <div className={styles.sectionHeading}>
        <h2>{t('title')}</h2>
        <p>{t('description')}</p>
      </div>
      <div className={styles.panel}>
        <h3>Card · DataTable · FilterGroup</h3>
        <Card layout="flush">
          <div className={styles.tableToolbar}>
            <FilterGroup
              label={orders('filterLabel')}
              options={orderFilters.map((value) => ({ value, label: orders(`filters.${value}`) }))}
              value={filter}
              onChange={setFilter}
            />
          </div>
          <DataTable
            label={orders('title')}
            rows={visibleRows}
            onRowClick={({ id }) => toast({ variant: 'info', message: bouquets(`${id}.title`) })}
            rowKey={({ id }) => id}
            columns={[
              {
                id: 'bouquet',
                label: orders('columns.bouquet'),
                rowHeader: true,
                render: ({ id }) => bouquets(`${id}.title`),
              },
              {
                id: 'status',
                label: orders('columns.status'),
                render: ({ status }) => (
                  <StatusBadge status={status} compact>
                    {orders(`statuses.${status}`)}
                  </StatusBadge>
                ),
              },
              {
                id: 'total',
                label: orders('columns.total'),
                render: ({ price }) => formatMoney(price, locale),
              },
            ]}
          />
        </Card>
      </div>
      <div className={styles.twoColumns}>
        <div className={styles.panel}>
          <h3>MetricCard</h3>
          <MetricCard
            label={metrics('revenue')}
            value={formatMoney(1245000, locale)}
            compactValue
            detail={<Badge variant="botanical">+8%</Badge>}
          />
          <MetricCard
            label={metrics('pending')}
            value="14"
            detail={metrics('sameDay', { count: 6 })}
          />
          <h3>StatusBadge</h3>
          <div className={styles.componentRow}>
            {statuses.map((status) => (
              <StatusBadge key={status} status={status} compact>
                {orders(`statuses.${status}`)}
              </StatusBadge>
            ))}
          </div>
        </div>
        <div className={styles.panel}>
          <h3>FilterGroup</h3>
          <FilterGroup
            variant="catalog"
            label={catalog('filterLabel')}
            options={catalogFilters.map((value) => ({ value, label: catalog(`filters.${value}`) }))}
            value={catalogFilter}
            onChange={setCatalogFilter}
          />
          <FilterGroup
            variant="segmented"
            label={auth('modeLabel')}
            options={authModes.map((value) => ({ value, label: auth(`modes.${value}.label`) }))}
            value={mode}
            onChange={setMode}
          />
          <h3>EmptyState</h3>
          <EmptyState
            title={cart('emptyTitle')}
            description={cart('emptyDescription')}
            icon={<Flower2 aria-hidden="true" />}
            action={
              <Button onClick={() => toast({ variant: 'info', message: cart('previewMessage') })}>
                {cart('continueShopping')}
              </Button>
            }
          />
        </div>
      </div>
      <div className={styles.twoColumns}>
        <div className={styles.panel}>
          <h3>ProductRow · OrderSummary</h3>
          <span className={styles.groupLabel}>{cart('title')}</span>
          <ul className={styles.reusableRows}>
            <ProductRow
              variant="cart"
              title={title}
              image={product.image}
              description={description}
              price={price}
              actions={<QuantityStepper value={quantity} onChange={setQuantity} />}
            />
          </ul>
          <OrderSummary
            variant="cart"
            {...summary}
            delivery={{ ...summary.delivery, metadata: false }}
          />
          <span className={styles.groupLabel}>{stock('title')}</span>
          <ul className={styles.reusableRows}>
            <ProductRow variant="stock" title={title} image={product.image} quantity="6" />
            <ProductRow
              variant="stock"
              title={bouquets('sage.title')}
              image={previewBouquets.sage.image}
              quantity="2"
              badge={<Badge variant="brand">{stock('remaining', { count: 2 })}</Badge>}
            />
          </ul>
        </div>
        <div className={styles.panel}>
          <h3>ProductRow · OrderSummary</h3>
          <span className={styles.groupLabel}>{checkout('title')}</span>
          <ul className={styles.reusableRows}>
            <ProductRow
              variant="summary"
              title={title}
              image={product.image}
              description={checkout('itemMeta', { variant: description, quantity })}
              price={price}
            />
          </ul>
          <OrderSummary {...summary} />
          <span className={styles.groupLabel}>{profile('title')}</span>
          <ul className={styles.reusableRows}>
            <ProductRow
              variant="history"
              image={product.image}
              title={title}
              description={profile('today', { window: '13:00–16:00' })}
              price={price}
              badge={<StatusBadge status="preparing">{profile('statuses.preparing')}</StatusBadge>}
              actions={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast({ variant: 'info', message: profile('trackPreview') })}
                >
                  {profile('track')}
                </Button>
              }
            />
          </ul>
        </div>
      </div>
      <div className={styles.twoColumns}>
        <div className={styles.panel}>
          <h3>PhoneInput</h3>
          <PhoneInput
            label={auth('phone.label')}
            description={auth('phone.description')}
            placeholder={auth('phone.placeholder')}
            callingCode={region.callingCode}
          />
          <PhoneInput label={recipient('phone')} placeholder={recipient('phonePlaceholder')} />
        </div>
        <div className={styles.panel}>
          <h3>DeliveryDatePicker</h3>
          <DeliveryDatePicker
            label={schedule('date')}
            options={dates}
            value={date}
            inputProps={{
              name: 'playbook-delivery-date',
              onChange: (event) => setDate(event.target.value),
            }}
          />
          <h3>DeliveryTimePicker</h3>
          <DeliveryTimePicker
            label={schedule('window')}
            options={previewDeliveryWindows.map(({ id, time }) => ({
              id,
              label: schedule(`windows.${id}`),
              description: time,
            }))}
            value={window}
            inputProps={{
              name: 'playbook-delivery-time',
              onChange: (event) => setWindow(event.target.value),
            }}
          />
        </div>
      </div>
    </section>
  );
}
