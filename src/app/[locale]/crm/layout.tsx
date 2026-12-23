import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/shared/i18n/routing';
import { formatDateTime } from '@/shared/lib/formatters';
import { CrmShell } from '@/crm/layout/CrmShell';

interface CrmLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CrmLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'crm' });
  return { title: t('title'), robots: { index: false, follow: false } };
}

export default async function CrmLayout({ children, params }: CrmLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const dateLabel = formatDateTime(new Date(), locale, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return <CrmShell dateLabel={dateLabel}>{children}</CrmShell>;
}
