'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { localeNames, locales } from '@/shared/config/region';
import { Link, usePathname } from './navigation';
import styles from './LanguageSwitcher.module.css';

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations('common');
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  return (
    <nav className={styles.languages} aria-label={t('language')}>
      {locales.map((option) => (
        <Link
          key={option}
          href={`${pathname}${query ? `?${query}` : ''}`}
          locale={option}
          lang={option}
          aria-current={locale === option ? 'page' : undefined}
          className={styles.link}
        >
          {localeNames[option]}
        </Link>
      ))}
    </nav>
  );
}
