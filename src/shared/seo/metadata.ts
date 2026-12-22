import 'server-only';
import { shopBrand } from '@/shared/config/brand';
import type { Metadata } from 'next';
import { getPublicEnv } from '@/shared/config/env';
import { locales, openGraphLocales, region, type Locale } from '@/shared/config/region';
import { getPathname } from '@/shared/i18n/navigation';

export function getSiteUrl(): URL | null {
  const siteUrl = getPublicEnv().SITE_URL;
  return siteUrl ? new URL(siteUrl) : null;
}

export function getLocalizedUrls(path: string): Record<Locale, string> | null {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return null;

  return Object.fromEntries(
    locales.map((locale) => [locale, new URL(getPathname({ locale, href: path }), siteUrl).href]),
  ) as Record<Locale, string>;
}

export function createLocalizedMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}): Metadata {
  const urls = getLocalizedUrls(path);

  return {
    title,
    description,
    ...(urls && {
      alternates: {
        canonical: urls[locale],
        languages: { ...urls, 'x-default': urls[region.defaultLocale] },
      },
    }),
    openGraph: {
      type: 'website',
      title,
      description,
      siteName: shopBrand.name,
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((value) => value !== locale)
        .map((value) => openGraphLocales[value]),
      url: urls?.[locale],
    },
    robots: { index: Boolean(urls), follow: Boolean(urls) },
  };
}
