import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { AuthPage } from '@/shop/auth/AuthPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: 'shop.auth' });
  return {
    ...createLocalizedMetadata({
      locale,
      path: '/auth',
      title: t('metadata.title'),
      description: t('metadata.description'),
    }),
    robots: { index: false, follow: false },
  };
}

export default function Page() {
  return <AuthPage />;
}
