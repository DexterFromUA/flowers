import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { createLocalizedMetadata } from '@/shared/seo/metadata';
import { CheckoutPage } from '@/shop/checkout/CheckoutPage';
import { getPreviewDeliveryDates } from '@/shop/checkout/previewSchedule';

interface CheckoutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CheckoutPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'shop.checkout' });

  return {
    ...createLocalizedMetadata({
      locale,
      path: '/checkout',
      title: t('title'),
      description: t('description'),
    }),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: CheckoutPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'shop.checkout.schedule' });
  const dates = getPreviewDeliveryDates(locale, t('today'), t('tomorrow'));

  return <CheckoutPage dates={dates} />;
}
