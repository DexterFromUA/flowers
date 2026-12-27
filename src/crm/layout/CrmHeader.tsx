'use client';

import { Suspense } from 'react';
import { ArrowUpRight, Flower2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/Container';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { usePathname } from '@/shared/i18n/navigation';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import styles from './CrmShell.module.css';

export function CrmHeader({ dateLabel }: { dateLabel: string }) {
  const t = useTranslations('crm.layout');
  const pathname = usePathname();
  const section = pathname.split('/')[2];
  const sectionTitles: Record<string, string> = {
    orders: t('sections.orders'),
    bouquets: t('sections.bouquets'),
    stock: t('sections.stock'),
    deliveries: t('sections.deliveries'),
    categories: t('categoriesTitle'),
  };
  const title = sectionTitles[section ?? ''] ?? t('title');

  return (
    <header className={styles.header}>
      <Container width="crm" className={styles.headerInner}>
        <div className={styles.headerCopy}>
          <h1>{title}</h1>
          <span className={styles.metadata}>{dateLabel}</span>
        </div>
        <div className={styles.headerActions}>
          <Suspense>
            <LanguageSwitcher compact />
          </Suspense>
          <ButtonLink
            href="/"
            variant="outline"
            size="sm"
            className={styles.headerAction}
            aria-label={t('viewShop')}
          >
            <ArrowUpRight className={styles.icon} aria-hidden="true" />
            <span>{t('viewShop')}</span>
          </ButtonLink>
          {pathname === '/crm' && (
            <ButtonLink
              href="/crm/bouquets"
              size="sm"
              className={styles.headerAction}
              aria-label={t('catalog')}
            >
              <Flower2 className={styles.icon} aria-hidden="true" />
              <span>{t('catalog')}</span>
            </ButtonLink>
          )}
        </div>
      </Container>
    </header>
  );
}
