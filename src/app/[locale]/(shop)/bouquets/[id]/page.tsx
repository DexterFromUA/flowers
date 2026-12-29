import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound, permanentRedirect } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { BouquetDetailPage } from '@/shop/catalog/BouquetDetail/BouquetDetailPage';
import { LiveCompositionPage } from '@/shop/catalog/LiveComposition/LiveCompositionPage';
import { getPublishedComposition } from '@/domains/compositions/server';
import { getPathname } from '@/shared/i18n/navigation';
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
  if (!hasLocale(routing.locales, locale)) notFound();
  if (!isPreviewBouquetId(id)) {
    const entry = await getPublishedComposition(id);
    if (!entry) notFound();
    return {
      ...createLocalizedMetadata({
        locale,
        path: '/bouquets/' + entry.slug,
        title: locale === 'uk' ? entry.name_uk : entry.name_en,
        description: (locale === 'uk' ? entry.description_uk : entry.description_en).slice(0, 180),
      }),
      robots: { index: false, follow: true },
    };
  }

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
  const { id, locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  if (!isPreviewBouquetId(id)) {
    const entry = await getPublishedComposition(id);
    if (!entry) notFound();
    if (entry.slug !== id)
      permanentRedirect(getPathname({ locale, href: '/bouquets/' + entry.slug }));
    return <LiveCompositionPage key={entry.id} entry={entry} />;
  }

  return <BouquetDetailPage bouquet={previewBouquets[id]} />;
}
