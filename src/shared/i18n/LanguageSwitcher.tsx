'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { localeNames, locales } from '@/shared/config/region';
import { Link, usePathname } from './navigation';
import styles from './LanguageSwitcher.module.css';

export function LanguageSwitcher({
  compact = false,
  onNavigate,
}: { compact?: boolean; onNavigate?: () => void } = {}) {
  const locale = useLocale();
  const t = useTranslations('common');
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  return (
    <nav
      className={styles.languages}
      data-compact={compact || undefined}
      aria-label={t('language')}
    >
      {locales.map((option) => (
        <Link
          key={option}
          href={`${pathname}${query ? `?${query}` : ''}`}
          locale={option}
          lang={option}
          aria-current={locale === option ? 'page' : undefined}
          aria-label={localeNames[option]}
          onClick={onNavigate}
          className={styles.link}
        >
          {compact ? option.toUpperCase() : localeNames[option]}
        </Link>
      ))}
    </nav>
  );
}
