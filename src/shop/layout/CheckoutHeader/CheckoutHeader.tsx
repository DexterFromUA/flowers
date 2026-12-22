'use client';

import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/Container';
import { Button } from '@/shared/ui/Button';
import { BrandMark } from '../BrandMark';
import styles from './CheckoutHeader.module.css';

export function CheckoutHeader({
  onBack,
  sticky = true,
}: {
  onBack: () => void;
  sticky?: boolean;
}) {
  const t = useTranslations('shop.layout.checkout');
  return (
    <header className={styles.header} data-sticky={sticky || undefined}>
      <Container className={styles.inner}>
        <Button
          variant="ghost"
          size="sm"
          className={styles.back}
          onClick={onBack}
          aria-label={t('back')}
        >
          <ArrowLeft className={styles.icon} aria-hidden="true" />
          <span>{t('back')}</span>
        </Button>
        <BrandMark />
        <div className={styles.secure}>
          <LockKeyhole className={styles.icon} aria-hidden="true" />
          <span>{t('secure')}</span>
        </div>
      </Container>
    </header>
  );
}
