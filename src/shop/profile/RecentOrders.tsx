'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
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
              <li key={id} className={styles.orderRow}>
                <div className={styles.orderProduct}>
                  <Image
                    src={bouquet.image}
                    alt=""
                    width={56}
                    height={56}
                    className={styles.orderImage}
                    unoptimized
                  />
                  <div className={styles.orderCopy}>
                    <div className={styles.orderTitle}>
                      <h3>{products(`${bouquet.id}.title`)}</h3>
                      <Badge variant={status === 'preparing' ? 'brand' : 'neutral'}>
                        {t(`statuses.${status}`)}
                      </Badge>
                    </div>
                    <p className={styles.orderMeta}>
                      #{id} ·{' '}
                      {status === 'preparing'
                        ? t('today', { window: order.window })
                        : formatCalendarDate(order.date, locale)}
                    </p>
                  </div>
                </div>
                <div className={styles.orderActions}>
                  <span className={styles.orderPrice}>{formatMoney(bouquet.price, locale)}</span>
                  {status === 'preparing' ? (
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
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
