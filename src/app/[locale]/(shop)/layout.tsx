import { Suspense, type ReactNode } from 'react';
import { LanguageSwitcher } from '@/shared/i18n/LanguageSwitcher';
import styles from './layout.module.css';

export default function ShopLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="app-theme" data-theme="shop">
      <header className={styles.header}>
        <Suspense>
          <LanguageSwitcher />
        </Suspense>
      </header>
      {children}
    </div>
  );
}
