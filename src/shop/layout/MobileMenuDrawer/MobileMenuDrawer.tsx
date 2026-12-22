'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { Flower2 } from 'lucide-react';
import { Drawer } from '@/shared/ui/Drawer';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import { ShopNavigation } from '../ShopNavigation';
import { shopBrand } from '@/shared/config/brand';
import styles from './MobileMenuDrawer.module.css';

export function MobileMenuDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('shop.layout');
  const close = () => onOpenChange(false);
  return (
    <Drawer
      side="start"
      open={open}
      onOpenChange={onOpenChange}
      title={shopBrand.name}
      footer={
        <div className={styles.footer}>
          <ButtonLink href="/#collection" onClick={close}>
            <Flower2 className={styles.icon} aria-hidden="true" />
            {t('orderSameDay')}
          </ButtonLink>
          <Suspense>
            <LanguageSwitcher onNavigate={close} />
          </Suspense>
        </div>
      }
    >
      <ShopNavigation direction="vertical" onNavigate={close} />
    </Drawer>
  );
}
