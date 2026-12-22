'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { Flower2, Menu, ShoppingBag } from 'lucide-react';
import { Container } from '@/shared/ui/Container';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { IconButton } from '@/shared/ui/IconButton';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import { BrandMark } from '../BrandMark';
import { ShopNavigation } from '../ShopNavigation';
import styles from './ShopHeader.module.css';

export interface ShopHeaderProps {
  onMenuOpen: () => void;
  onCartOpen: () => void;
  cartCount?: number;
  sticky?: boolean;
}

export function ShopHeader({
  onMenuOpen,
  onCartOpen,
  cartCount = 0,
  sticky = true,
}: ShopHeaderProps) {
  const t = useTranslations('shop.layout');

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
          <ShopNavigation />
        </div>
        <div className={styles.actions}>
          <div className={styles.desktopLanguage}>
            <Suspense>
              <LanguageSwitcher compact />
            </Suspense>
          </div>
          <ButtonLink className={styles.sameDay} href="/#collection" variant="outline" size="sm">
            <Flower2 className={styles.icon} aria-hidden="true" />
            {t('orderSameDay')}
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
