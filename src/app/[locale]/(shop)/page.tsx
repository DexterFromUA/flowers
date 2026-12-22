import { shopBrand } from '@/shared/config/brand';
import HomePage from '@/shop/home/HomePage';
import { getTranslations } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { JsonLd } from '@/shared/seo/JsonLd';
import { floristStructuredData } from '@/shared/seo/structuredData';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'shop.home' });
  return createLocalizedMetadata({
    locale,
    path: '/',
    title: shopBrand.name,
    description: t('description'),
  });
}

export default function ShopPage() {
  const structuredData = floristStructuredData();
  return (
    <>
      {structuredData && <JsonLd data={structuredData} />}
      <HomePage />
    </>
  );
}
