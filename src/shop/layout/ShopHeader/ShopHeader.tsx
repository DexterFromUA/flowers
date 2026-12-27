'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, ShoppingBag, UserRound } from 'lucide-react';
import { Container } from '@/shared/ui/Container';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { IconButton } from '@/shared/ui/IconButton';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import { usePathname } from '@/shared/i18n/navigation';
import { BrandMark } from '../BrandMark';
import type { ShopNavigationItem } from '../navigation';
import { ShopNavigation } from '../ShopNavigation';
import styles from './ShopHeader.module.css';

export interface ShopHeaderProps {
  navigation?: readonly ShopNavigationItem[];

  onMenuOpen: () => void;
  onCartOpen: () => void;
  cartCount?: number;
  sticky?: boolean;
}

export function ShopHeader({
  navigation,
  onMenuOpen,
  onCartOpen,
  cartCount = 0,
  sticky = true,
}: ShopHeaderProps) {
  const t = useTranslations('shop.layout');
  const pathname = usePathname();
  const profileActive = pathname === '/profile';

  return (
    <header className={styles.header} data-sticky={sticky || undefined}>
      <Container className={styles.inner}>
        <IconButton
          className={styles.mobileMenu}
          variant="ghost"
          size="sm"
          aria-label={t('openMenu')}
          aria-haspopup="dialog"
          onClick={onMenuOpen}
        >
          <Menu className={styles.icon} aria-hidden="true" />
        </IconButton>
        <BrandMark />
        <div className={styles.desktopNavigation}>
          <Suspense>
            <ShopNavigation items={navigation} key={pathname} />
          </Suspense>
        </div>
        <div className={styles.actions}>
          <div className={styles.desktopLanguage}>
            <Suspense>
              <LanguageSwitcher compact />
            </Suspense>
          </div>
          <ButtonLink
            className={styles.account}
            href={profileActive ? '/profile' : '/auth'}
            aria-current={profileActive ? 'page' : undefined}
            variant="outline"
            size="sm"
            aria-label={t('account')}
          >
            <UserRound className={styles.icon} aria-hidden="true" />
            <span className={styles.accountLabel}>{t('account')}</span>
          </ButtonLink>
          <IconButton
            variant="outline"
            size="sm"
            className={styles.cartButton}
            aria-label={t('cart.accessibleLabel', { count: cartCount })}
            aria-haspopup="dialog"
            onClick={onCartOpen}
          >
            <ShoppingBag className={styles.icon} aria-hidden="true" />
            {cartCount > 0 && (
              <span className={styles.count} aria-hidden="true">
                {cartCount}
              </span>
            )}
          </IconButton>
        </div>
      </Container>
    </header>
  );
}
