import type { ReactNode } from 'react';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { notFound } from 'next/navigation';
import { getPublicEnv } from '@/shared/config/env';
import { routing } from '@/shared/i18n/routing';
import { ToastProvider } from '@/shared/ui/Toast';
import '@/shared/styles/globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

export const generateMetadata = () => {
  const siteUrl = getPublicEnv().SITE_URL;
  return { metadataBase: siteUrl ? new URL(siteUrl) : undefined };
};
