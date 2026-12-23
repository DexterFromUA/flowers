'use client';

import Image, { type StaticImageData } from 'next/image';
import { Flower2, Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Drawer } from '@/shared/ui/Drawer';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { QuantityStepper } from '@/shared/ui/QuantityStepper';
import type { ReactNode } from 'react';
import styles from './CartDrawer.module.css';

export interface CartDrawerItem {
  id: string;
  title: string;
  variant: string;
  image: StaticImageData | string;
  quantity: number;
  priceLabel: string;
}

export interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items?: readonly CartDrawerItem[];
  notice?: string;
  delivery?: ReactNode;
  summary?: { subtotal: string; delivery: string; total: string };
  onQuantityChange?: (id: string, quantity: number) => void;
  onRemove?: (id: string) => void;
  onCheckout?: () => void;
  onContinueShopping?: () => void;
}

export function CartDrawer({
  open,
  onOpenChange,
  items = [],
  notice,
  delivery,
  summary,
  onQuantityChange,
  onRemove,
  onCheckout,
  onContinueShopping,
}: CartDrawerProps) {
  const t = useTranslations('shop.layout.cart');
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const close = () => onOpenChange(false);

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={t('title')}
      headerAccessory={count > 0 && <Badge variant="brand">{t('itemCount', { count })}</Badge>}
      footer={
        items.length > 0 && summary ? (
          <div className={styles.summary}>
            <dl>
              <div>
                <dt>{t('subtotal')}</dt>
                <dd>{summary.subtotal}</dd>
              </div>
              <div>
                <dt>{t('delivery')}</dt>
                <dd>{summary.delivery}</dd>
              </div>
              <div className={styles.total}>
                <dt>{t('total')}</dt>
                <dd>{summary.total}</dd>
              </div>
            </dl>
            <Button size="lg" onClick={onCheckout} disabled={!onCheckout}>
              {t('proceed')} · {summary.total}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                close();
                onContinueShopping?.();
              }}
            >
              {t('continueShopping')}
            </Button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <Flower2 aria-hidden="true" />
          </div>
          <h3>{t('emptyTitle')}</h3>
          <p>{t('emptyDescription')}</p>
          <ButtonLink href="/bouquets" onClick={close}>
            {t('continueShopping')}
          </ButtonLink>
        </div>
      ) : (
        <div className={styles.content}>
          {notice && (
            <div className={styles.notice}>
              <Truck size={20} aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.id} className={styles.item}>
                <Image src={item.image} alt="" width={80} height={80} className={styles.image} />
                <div className={styles.details}>
                  <div className={styles.itemHeading}>
                    <h3>{item.title}</h3>
                    <span>{item.priceLabel}</span>
                  </div>
                  <p className={styles.variant}>{item.variant}</p>
                  <div className={styles.itemActions}>
                    {onQuantityChange ? (
                      <QuantityStepper
                        value={item.quantity}
                        onChange={(quantity) => onQuantityChange(item.id, quantity)}
                        label={item.title}
                      />
                    ) : (
                      <span>× {item.quantity}</span>
                    )}
                    {onRemove && (
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => onRemove(item.id)}
                      >
                        {t('remove')}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {delivery}
        </div>
      )}
    </Drawer>
  );
}
