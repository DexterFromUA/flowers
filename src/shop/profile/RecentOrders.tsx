'use client';

import { ProductRow } from '@/shared/ui/ProductRow';
import { useLocale, useTranslations } from 'next-intl';
import { StatusBadge } from '@/shared/ui/StatusBadge';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { useToast } from '@/shared/ui/Toast';
import { formatCalendarDate, formatMoney } from '@/shared/lib/formatters';
import { previewBouquetHref } from '@/shop/catalog/previewBouquets';
import { previewOrders } from './profilePreviewData';
import styles from './ProfilePage.module.css';

export function RecentOrders() {
  const t = useTranslations('shop.profile.orders');
  const products = useTranslations('shop.bouquets');
  const locale = useLocale();
  const toast = useToast();

  return (
    <section id="orders" aria-labelledby="recent-orders-title">
      <Card className={styles.ordersCard}>
        <div className={styles.ordersHeader}>
          <h2 id="recent-orders-title" className={styles.panelTitle}>
            {t('title')}
          </h2>
          <span className={styles.metadata}>{t('count', { count: previewOrders.length })}</span>
        </div>
        <ul className={styles.orderList}>
          {previewOrders.map((order) => {
            const { id, bouquet, status } = order;
            return (
              <ProductRow
                key={id}
                variant="history"
                title={products(`${bouquet.id}.title`)}
                image={bouquet.image}
                badge={<StatusBadge status={status}>{t(`statuses.${status}`)}</StatusBadge>}
                description={
                  <>
                    #{id} ·{' '}
                    {status === 'preparing'
                      ? t('today', { window: order.window })
                      : formatCalendarDate(order.date, locale)}
                  </>
                }
                price={formatMoney(bouquet.price, locale)}
                actions={
                  status === 'preparing' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toast({ variant: 'info', message: t('trackPreview') })}
                    >
                      {t('track')}
                    </Button>
                  ) : (
                    <ButtonLink href={previewBouquetHref(bouquet.id)} variant="outline" size="sm">
                      {t('reorder')}
                    </ButtonLink>
                  )
                }
              />
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
