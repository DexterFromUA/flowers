import { getTranslations } from 'next-intl/server';
import { LoadingState } from '@/shared/ui/LoadingState/LoadingState';

export default async function Loading() {
  const t = await getTranslations('common');
  return <LoadingState label={t('loading')} />;
}
