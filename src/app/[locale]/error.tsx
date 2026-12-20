'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/shared/i18n/navigation';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState/ErrorState';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations();
  return (
    <ErrorState title={t('errors.title')} description={t('errors.description')}>
      <Button onClick={reset}>{t('common.retry')}</Button>
      <Link href="/">{t('common.home')}</Link>
    </ErrorState>
  );
}
