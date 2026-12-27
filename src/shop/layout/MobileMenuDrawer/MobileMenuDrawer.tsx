'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { UserRound } from 'lucide-react';
import { Drawer } from '@/shared/ui/Drawer';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import { usePathname } from '@/shared/i18n/navigation';
import type { ShopNavigationItem } from '../navigation';
import { ShopNavigation } from '../ShopNavigation';
import { shopBrand } from '@/shared/config/brand';
import styles from './MobileMenuDrawer.module.css';

export function MobileMenuDrawer({
  navigation,
  open,
  onOpenChange,
}: {
  navigation?: readonly ShopNavigationItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('shop.layout');
  const profileActive = usePathname() === '/profile';
  const close = () => onOpenChange(false);
  return (
    <Drawer
      side="start"
      open={open}
      onOpenChange={onOpenChange}
      title={shopBrand.name}
      footer={
        <div className={styles.footer}>
          <ButtonLink
            href={profileActive ? '/profile' : '/auth'}
            aria-current={profileActive ? 'page' : undefined}
            onClick={close}
          >
            <UserRound className={styles.icon} aria-hidden="true" />
            {t('account')}
          </ButtonLink>
          <Suspense>
            <LanguageSwitcher onNavigate={close} />
          </Suspense>
        </div>
      }
    >
      <Suspense>
        <ShopNavigation
          items={navigation}
          key={open ? 'open' : 'closed'}
          direction="vertical"
          onNavigate={close}
        />
      </Suspense>
    </Drawer>
  );
}
