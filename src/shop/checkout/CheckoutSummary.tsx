'use client';

import Image from 'next/image';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { useToast } from '@/shared/ui/Toast';
import { usePreviewOrder } from './previewOrder';
import styles from './CheckoutPage.module.css';

export function CheckoutSummary({ promoField }: { promoField: UseFormRegisterReturn<'promo'> }) {
  const t = useTranslations('shop.checkout.summary');
  const cart = useTranslations('shop.layout.cart');
  const toast = useToast();
  const { items, summary } = usePreviewOrder();

  return (
    <aside aria-labelledby="order-summary-title">
      <Card variant="muted" className={styles.orderSummary}>
        <div className={styles.summaryHeader}>
          <h2 id="order-summary-title" className={styles.panelTitle}>
            {t('title')}
          </h2>
          <Badge variant="brand">{cart('itemCount', { count: items.length })}</Badge>
        </div>

        <ul className={styles.orderItems}>
          {items.map(({ id, image, title, variant, quantity, priceLabel }) => (
            <li key={id} className={styles.orderItem}>
              <Image
                src={image}
                alt=""
                width={64}
                height={64}
                className={styles.itemImage}
                unoptimized
              />
              <div className={styles.itemDetails}>
                <h3>{title}</h3>
                <p className={styles.metadata}>{t('itemMeta', { variant, quantity })}</p>
              </div>
              <span className={styles.itemPrice}>{priceLabel}</span>
            </li>
          ))}
        </ul>

        <div className={styles.promo}>
          <Input
            {...promoField}
            aria-label={t('promoLabel')}
            placeholder={t('promoPlaceholder')}
            className={styles.promoInput}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast({ variant: 'info', message: t('promoPreview') })}
          >
            {t('apply')}
          </Button>
        </div>

        <dl className={styles.totals}>
          <div>
            <dt>{cart('subtotal')}</dt>
            <dd>{summary.subtotal}</dd>
          </div>
          <div>
            <dt>{t('delivery')}</dt>
            <dd className={styles.metadata}>{summary.delivery}</dd>
          </div>
          <div className={styles.total}>
            <dt>{cart('total')}</dt>
            <dd>{summary.total}</dd>
          </div>
        </dl>

        <Button type="submit" size="lg" className={styles.payButton}>
          {t('pay', { price: summary.total })}
        </Button>

        <div className={styles.trust}>
          <ShieldCheck className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
          <span>{t('trust')}</span>
        </div>
      </Card>
    </aside>
  );
}
