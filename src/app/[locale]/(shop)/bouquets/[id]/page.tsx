import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { BouquetDetailPage } from '@/shop/catalog/BouquetDetail/BouquetDetailPage';
import {
  isPreviewBouquetId,
  previewBouquetHref,
  previewBouquets,
} from '@/shop/catalog/previewBouquets';

interface BouquetPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export function generateStaticParams() {
  return Object.values(previewBouquets).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: BouquetPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale) || !isPreviewBouquetId(id)) notFound();

  const t = await getTranslations({ locale, namespace: 'shop.bouquets' });
  return {
    ...createLocalizedMetadata({
      locale,
      path: previewBouquetHref(id),
      title: t(`${id}.title`),
      description: t(`${id}.description`),
    }),
    robots: { index: false, follow: true },
  };
}

export default async function BouquetPage({ params }: BouquetPageProps) {
  const { id } = await params;
  if (!isPreviewBouquetId(id)) notFound();

  return <BouquetDetailPage bouquet={previewBouquets[id]} />;
}
