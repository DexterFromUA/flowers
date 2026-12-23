import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { BouquetBuilderPage } from '@/shop/builder/BouquetBuilderPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: 'shop.builder' });
  return {
    ...createLocalizedMetadata({
      locale,
      path: '/bouquet-builder',
      title: t('title'),
      description: t('description'),
    }),
    robots: { index: false, follow: true },
  };
}

export default function BuilderPage() {
  return <BouquetBuilderPage />;
}
