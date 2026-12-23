'use client';

import { useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/shared/i18n/navigation';
import { usePreviewOrder } from '@/shop/checkout/previewOrder';
import { CheckoutHeader } from './CheckoutHeader';
import { CartDrawer } from './CartDrawer';
import styles from './ShopShell.module.css';

export function CheckoutShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const t = useTranslations('shop.checkout.summary');
  const [cartOpen, setCartOpen] = useState(false);
  const { items, summary } = usePreviewOrder();

  return (
    <div className={`app-theme ${styles.shell}`} data-theme="shop">
      <CheckoutHeader onBack={() => setCartOpen(true)} />
      <div className={styles.body}>{children}</div>
      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        items={items}
        summary={summary}
        notice={t('previewNotice')}
        onCheckout={() => setCartOpen(false)}
        onContinueShopping={() => router.push('/bouquets')}
      />
    </div>
  );
}
