'use client';

import { Suspense, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import heroPhoto from '../../../design/stitch/images/hero_floral_bouquet.jpg';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import { ToastProvider } from '@/shared/ui/Toast';
import { TokenShowcase } from './TokenShowcase';
import { LayoutShowcase } from './LayoutShowcase';
import { ComponentShowcase } from './ComponentShowcase';
import { ReusableComponents } from './ReusableComponents';
import styles from './Playbook.module.css';

const sections = [
  'palette',
  'typography',
  'measurements',
  'layout',
  'components',
  'reusable',
] as const;

export type PlaybookTheme = 'shop' | 'crm';

export function Playbook() {
  const t = useTranslations('playbook');
  const [theme, setTheme] = useState<PlaybookTheme>('shop');

  return (
    <div className={`app-theme ${styles.playbook}`} data-theme={theme}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="#top" className={styles.brand} aria-label="Flowers">
            <span aria-hidden="true" className={styles.brandDot} />
            <span>Flowers</span>
          </a>
          <nav className={styles.navigation} aria-label={t('navigation')}>
            {sections.map((section) => (
              <a key={section} href={`#${section}`}>
                {t(`sections.${section}`)}
              </a>
            ))}
          </nav>
          <Suspense>
            <LanguageSwitcher />
          </Suspense>
        </div>
      </header>
      <ToastProvider>
        <main className={styles.main} id="top">
          <div className={styles.hero}>
            <div className={styles.heroCopy}>
              <Badge variant="botanical">{t('reference')}</Badge>
              <h1>{t('title')}</h1>
              <p>{t('description')}</p>
              <div className={styles.themeControl}>
                <span className={styles.themeLabel}>{t('theme.label')}</span>
                <div className={styles.themeButtons} role="group" aria-label={t('theme.label')}>
                  {(['shop', 'crm'] as const).map((option) => (
                    <Button
                      key={option}
                      size="sm"
                      variant={theme === option ? 'primary' : 'ghost'}
                      aria-pressed={theme === option}
                      onClick={() => setTheme(option)}
                    >
                      {t(`theme.${option}`)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.heroMedia}>
              <Image
                src={heroPhoto}
                alt={t('heroImageAlt')}
                className={styles.heroImage}
                unoptimized
                loading="eager"
              />
            </div>
          </div>
          <TokenShowcase theme={theme} />
          <LayoutShowcase />
          <ComponentShowcase />
          <ReusableComponents />
        </main>
      </ToastProvider>
    </div>
  );
}
