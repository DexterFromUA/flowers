'use client';

import { Flower2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/Container';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { usePathname } from '@/shared/i18n/navigation';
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
  const compositionEditor = pathname.startsWith('/crm/bouquets/');
  const pageTitle = compositionEditor
    ? pathname === '/crm/bouquets/new'
      ? t('createComposition')
      : t('editComposition')
    : null;
  const title = pageTitle ?? sectionTitles[section ?? ''] ?? t('title');

  return (
    <header className={styles.header}>
      <Container width="crm" className={styles.headerInner}>
        <div className={styles.headerCopy}>
          <h1>{title}</h1>
          <span className={styles.metadata}>{dateLabel}</span>
        </div>
        <div className={styles.headerActions}>
          <div id="crm-page-actions" className={styles.pageActions} />
          {pathname === '/crm' && (
            <ButtonLink href="/crm/bouquets" size="sm" aria-label={t('catalog')}>
              <Flower2 className={styles.icon} aria-hidden="true" />
              <span>{t('catalog')}</span>
            </ButtonLink>
          )}
        </div>
      </Container>
    </header>
  );
}
