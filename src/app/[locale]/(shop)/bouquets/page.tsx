import { resolveCatalogMenu, type CatalogQuery } from '@/domains/menu/catalog';
import { getStorefrontData } from '@/shop/layout/storefrontMenu';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound, permanentRedirect } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { getPathname } from '@/shared/i18n/navigation';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { BouquetCatalogPage } from '@/shop/catalog/BouquetCatalog/BouquetCatalogPage';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<CatalogQuery> };
async function catalog({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const selection = resolveCatalogMenu(await getStorefrontData(), await searchParams);
  if (!selection) notFound();
  return { locale, ...selection };
}
export async function generateMetadata(props: Props) {
  const { locale, selected, section, canonical } = await catalog(props);
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'shop.catalog' }),
    getTranslations({ locale, namespace: 'shop.layout.navigation' }),
  ]);
  const title = selected.isDefault
    ? section === 'compositions'
      ? t('title')
      : nav(section)
    : locale === 'uk'
      ? selected.uk
      : selected.en;
  const description = selected.isDefault
    ? section === 'compositions'
      ? t('description')
      : t(`sectionDescriptions.${section}`)
    : t('menuDescription', { name: title });
  return {
    ...createLocalizedMetadata({ locale, path: canonical, title, description }),
    robots: { index: false, follow: true },
  };
}
export default async function CatalogPage(props: Props) {
  const { locale, items, selected, section, redirectTo } = await catalog(props);
  if (redirectTo) permanentRedirect(getPathname({ locale, href: redirectTo }));
  return <BouquetCatalogPage items={items} selectedId={selected.id} section={section} />;
}
