'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import blushPhoto from '../../../design/stitch/images/bouquet_blush_peony.jpg';
import driedPhoto from '../../../design/stitch/images/bouquet_dried_wreath.jpg';
import { ShopHeader } from '@/shop/layout/ShopHeader';
import { ShopFooter } from '@/shop/layout/ShopFooter';
import { CheckoutHeader } from '@/shop/layout/CheckoutHeader';
import { MobileMenuDrawer } from '@/shop/layout/MobileMenuDrawer';
import { CartDrawer } from '@/shop/layout/CartDrawer';
import { formatMoney } from '@/shared/lib/formatters';
import { Button } from '@/shared/ui/Button';
import { OptionCard } from '@/shared/ui/OptionCard';
import { Section } from '@/shared/ui/Section';
import { Dialog } from '@/shared/ui/Dialog';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import styles from './Playbook.module.css';

const products = [
  { id: 'blush', image: blushPhoto, price: 125000 },
  { id: 'dried', image: driedPhoto, price: 105000 },
] as const;

export function LayoutShowcase() {
  const t = useTranslations('playbook.layout');
  const productsT = useTranslations('playbook.referenceComponents.products');
  const common = useTranslations('common');
  const locale = useLocale();
  const [overlay, setOverlay] = useState<'menu' | 'cart' | 'dialog' | null>(null);
  const [quantities, setQuantities] = useState<Record<(typeof products)[number]['id'], number>>({
    blush: 1,
    dried: 1,
  });
  const [day, setDay] = useState<'today' | 'tomorrow'>('today');
  const windows = { today: '15:00–18:00', tomorrow: '10:00–13:00' } as const;
  const slot = windows[day];

  const items = products
    .filter(({ id }) => quantities[id] > 0)
    .map(({ id, image, price }) => ({
      id,
      image,
      title: productsT(`${id}.title`),
      variant: productsT(`${id}.meta`),
      quantity: quantities[id],
      priceLabel: formatMoney(price * quantities[id], locale),
    }));
  const subtotal = products.reduce(
    (total, product) => total + product.price * quantities[product.id],
    0,
  );
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const deliveryFee = 15000;
  const showCart = () => {
    if (!count) setQuantities({ blush: 1, dried: 1 });
    setOverlay('cart');
  };

  return (
    <section id="layout" className={styles.section}>
      <div className={styles.sectionHeading}>
        <h2>{t('title')}</h2>
        <p>{t('description')}</p>
      </div>
      <div className={styles.layoutGroup}>
        <h3 className={styles.subheading}>{t('shopHeader')}</h3>
        <div className={styles.layoutPreview}>
          <ShopHeader
            sticky={false}
            cartCount={count}
            onMenuOpen={() => setOverlay('menu')}
            onCartOpen={showCart}
          />
        </div>
      </div>
      <div className={styles.layoutGroup}>
        <h3 className={styles.subheading}>{t('checkoutHeader')}</h3>
        <div className={styles.layoutPreview}>
          <CheckoutHeader sticky={false} onBack={showCart} />
        </div>
      </div>
      <div className={styles.layoutGroup}>
        <h3 className={styles.subheading}>{t('footer')}</h3>
        <div className={styles.layoutPreview}>
          <ShopFooter contact={{ address: t('previewAddress'), openingHours: t('previewHours') }} />
        </div>
      </div>
      <div className={styles.layoutGroup}>
        <h3 className={styles.subheading}>{t('overlays')}</h3>
        <div className={styles.componentRow}>
          <Button variant="outline" onClick={() => setOverlay('menu')}>
            {t('openMenu')}
          </Button>
          <Button onClick={showCart}>{t('openCart')}</Button>
          <Button variant="outline" onClick={() => setOverlay('dialog')}>
            {t('openDialog')}
          </Button>
        </div>
      </div>
      <div className={styles.layoutGroup}>
        <h3 className={styles.subheading}>{t('columns')}</h3>
        <Section tone="muted" className={styles.layoutPreview}>
          <SplitLayout
            ratio="primary-wide"
            primary={<div className={styles.layoutColumn}>{t('primaryColumn')}</div>}
            secondary={<div className={styles.layoutColumn}>{t('secondaryColumn')}</div>}
          />
        </Section>
      </div>
      <MobileMenuDrawer
        open={overlay === 'menu'}
        onOpenChange={(open) => setOverlay(open ? 'menu' : null)}
      />
      <CartDrawer
        open={overlay === 'cart'}
        onOpenChange={(open) => setOverlay(open ? 'cart' : null)}
        items={items}
        notice={t('deliveryNotice')}
        onQuantityChange={(id, quantity) =>
          setQuantities((current) => ({ ...current, [id]: quantity }))
        }
        onRemove={(id) => setQuantities((current) => ({ ...current, [id]: 0 }))}
        summary={{
          subtotal: formatMoney(subtotal, locale),
          delivery: formatMoney(deliveryFee, locale),
          total: formatMoney(subtotal + deliveryFee, locale),
        }}
        onCheckout={() => setOverlay('dialog')}
        delivery={
          <fieldset className={styles.deliveryFieldset}>
            <legend>{t('deliveryWindow')}</legend>
            <div className={styles.deliveryChoices}>
              {(['today', 'tomorrow'] as const).map((date) => (
                <OptionCard
                  key={date}
                  name="cart-preview-delivery"
                  value={date}
                  checked={day === date}
                  onChange={() => setDay(date)}
                  label={t(date)}
                  description={windows[date]}
                  compact
                />
              ))}
            </div>
          </fieldset>
        }
      />
      <Dialog
        title={t('dialogTitle')}
        description={t('dialogDescription')}
        open={overlay === 'dialog'}
        onOpenChange={(open) => setOverlay(open ? 'dialog' : null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOverlay(null)}>
              {common('cancel')}
            </Button>
            <Button onClick={() => setOverlay(null)}>{common('save')}</Button>
          </>
        }
      >
        <div className={styles.referenceCallout}>
          <span className={styles.metadata}>{t('deliveryWindow')}</span>
          <p>
            {t(day)} · {slot}
          </p>
        </div>
      </Dialog>
    </section>
  );
}
