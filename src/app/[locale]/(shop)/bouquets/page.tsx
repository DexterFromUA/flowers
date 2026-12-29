import { resolveCatalogMenu, type CatalogQuery } from '@/domains/menu/catalog';
import { getStorefrontData } from '@/shop/layout/storefrontMenu';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound, permanentRedirect } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { getPathname } from '@/shared/i18n/navigation';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { BouquetCatalogPage } from '@/shop/catalog/BouquetCatalog/BouquetCatalogPage';
import { getPublishedCompositions } from '@/domains/compositions/server';
import type { PublicComposition } from '@/domains/compositions/compositions';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<CatalogQuery> };
async function catalog({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const query = await searchParams;
  const selection = resolveCatalogMenu(await getStorefrontData(), query);
  if (!selection) notFound();
  if (
    query.page !== undefined &&
    (typeof query.page !== 'string' || !/^[1-9]\d{0,5}$/.test(query.page))
  )
    notFound();
  const page = Number(query.page ?? 1) - 1;
  const canonical =
    selection.canonical +
    (page ? (selection.canonical.includes('?') ? '&' : '?') + 'page=' + (page + 1) : '');
  return { locale, ...selection, page, canonical };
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
  const { locale, items, selected, section, redirectTo, page } = await catalog(props);
  if (redirectTo) permanentRedirect(getPathname({ locale, href: redirectTo }));
  let live: { total: number; items: PublicComposition[] } | null = null;
  let loadFailed = false;
  try {
    live = await getPublishedCompositions(
      selected.isDefault && section === 'compositions' ? null : selected.id,
      false,
      page,
    );
  } catch {
    live = { total: 0, items: [] };
    loadFailed = true;
  }
  if (!loadFailed && live && page > 0 && page * 24 >= live.total) notFound();
  return (
    <BouquetCatalogPage
      items={items}
      selectedId={selected.id}
      section={section}
      live={live}
      loadFailed={loadFailed}
      page={page}
    />
  );
}
