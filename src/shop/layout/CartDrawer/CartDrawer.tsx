'use client';

import type { StaticImageData } from 'next/image';
import { ProductRow } from '@/shared/ui/ProductRow';
import { OrderSummary } from '@/shared/ui/OrderSummary';
import { EmptyState } from '@/shared/ui/EmptyState';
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
            <OrderSummary
              variant="cart"
              subtotal={{ label: t('subtotal'), value: summary.subtotal }}
              delivery={{ label: t('delivery'), value: summary.delivery }}
              total={{ label: t('total'), value: summary.total }}
            />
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
        <EmptyState
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          icon={<Flower2 aria-hidden="true" />}
          action={
            <ButtonLink href="/bouquets" onClick={close}>
              {t('continueShopping')}
            </ButtonLink>
          }
        />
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
              <ProductRow
                key={item.id}
                variant="cart"
                image={item.image}
                title={item.title}
                description={item.variant}
                price={item.priceLabel}
                actions={
                  <>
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
                  </>
                }
              />
            ))}
          </ul>
          {delivery}
        </div>
      )}
    </Drawer>
  );
}
