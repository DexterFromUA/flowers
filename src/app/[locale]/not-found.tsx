import { getTranslations } from 'next-intl/server';
import { Link } from '@/shared/i18n/navigation';
import { ErrorState } from '@/shared/ui/ErrorState/ErrorState';

export default async function NotFound() {
  const t = await getTranslations();
  return (
    <ErrorState title={t('errors.notFoundTitle')} description={t('errors.notFoundDescription')}>
      <Link href="/">{t('common.home')}</Link>
    </ErrorState>
  );
}
