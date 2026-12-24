'use client';

import Image from 'next/image';
import { Flower2, LayoutDashboard, LayoutList, Leaf, ReceiptText, Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/shared/i18n/navigation';
import { shopBrand } from '@/shared/config/brand';
import { Badge } from '@/shared/ui/Badge';
import { previewMetrics } from '@/crm/overview/previewDashboard';
import styles from './CrmShell.module.css';

const navigation = [
  { id: 'overview', href: '/crm', Icon: LayoutDashboard },
  { id: 'orders', href: '/crm#orders-queue', Icon: ReceiptText },
  { id: 'bouquets', href: '/crm#ready-stock', Icon: Flower2 },
  { id: 'categories', href: '/crm/categories', Icon: LayoutList },
  { id: 'stock', href: '/crm#stem-alerts', Icon: Leaf },
  { id: 'deliveries', href: '/crm#orders-queue', Icon: Truck },
] as const;

export function CrmSidebar() {
  const t = useTranslations('crm.layout');
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar} aria-label={t('navigation')}>
      <div className={styles.sidebarContent}>
        <div className={styles.brandRow}>
          <Link href="/crm" aria-label={shopBrand.name} className={styles.logoLink}>
            <Image
              src={shopBrand.logo}
              alt={shopBrand.name}
              width={3140}
              height={752}
              className={styles.logo}
              unoptimized
            />
          </Link>
          <Badge variant="brand">{t('role')}</Badge>
        </div>
        <nav aria-label={t('navigation')} className={styles.navigation}>
          {navigation.map(({ id, href, Icon }) => (
            <Link
              key={id}
              href={href}
              className={styles.navItem}
              aria-current={pathname === href ? 'page' : undefined}
            >
              <span className={styles.navLabel}>
                <Icon className={styles.icon} aria-hidden="true" strokeWidth={1.75} />
                <span>{t(`sections.${id}`)}</span>
              </span>
              {id === 'orders' && (
                <Badge className={styles.navCount}>{previewMetrics.pending}</Badge>
              )}
            </Link>
          ))}
        </nav>
      </div>
      <div className={styles.sidebarStatus}>
        <span className={styles.metadata}>{t('studio')}</span>
        <span>{t('hours')}</span>
      </div>
    </aside>
  );
}
