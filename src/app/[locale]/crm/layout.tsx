import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import styles from './layout.module.css';

export const metadata: Metadata = {
  title: 'Flowers CRM',
  robots: { index: false, follow: false },
};

export default function CrmLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="app-theme" data-theme="crm">
      <header className={styles.header}>
        <Suspense>
          <LanguageSwitcher />
        </Suspense>
      </header>
      {children}
    </div>
  );
}
