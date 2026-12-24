'use client';

import { Suspense } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/Container';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { usePathname } from '@/shared/i18n/navigation';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import { useToast } from '@/shared/ui/Toast';
import styles from './CrmShell.module.css';

export function CrmHeader({ dateLabel }: { dateLabel: string }) {
  const t = useTranslations('crm.layout');
  const toast = useToast();
  const categories = usePathname() === '/crm/categories';

  return (
    <header className={styles.header}>
      <Container width="crm" className={styles.headerInner}>
        <div className={styles.headerCopy}>
          <h1>{t(categories ? 'categoriesTitle' : 'title')}</h1>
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
          {!categories && (
            <Button
              size="sm"
              className={styles.headerAction}
              aria-label={t('newBouquet')}
              onClick={() => toast({ variant: 'info', message: t('newBouquetPreview') })}
            >
              <Plus className={styles.icon} aria-hidden="true" />
              <span>{t('newBouquet')}</span>
            </Button>
          )}
        </div>
      </Container>
    </header>
  );
}
