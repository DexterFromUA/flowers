'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/shared/i18n/navigation';
import { shopNavigation } from '../navigation';
import styles from './ShopNavigation.module.css';

export function ShopNavigation({
  direction = 'horizontal',
  onNavigate,
}: {
  direction?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
}) {
  const t = useTranslations('shop.layout');
  const pathname = usePathname();
  return (
    <nav className={styles.navigation} data-direction={direction} aria-label={t('navigationLabel')}>
      {shopNavigation.map(({ label, href }) => {
        const active =
          (href === '/bouquets' && (pathname === href || pathname.startsWith('/bouquets/'))) ||
          (href === '/bouquet-builder' && pathname === href);
        return (
          <Link
            key={label}
            href={href}
            onClick={onNavigate}
            aria-current={active ? (pathname === href ? 'page' : 'location') : undefined}
          >
            {t(`navigation.${label}`)}
          </Link>
        );
      })}
    </nav>
  );
}
