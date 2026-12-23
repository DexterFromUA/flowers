import type { ReactNode } from 'react';
import { MessageSquareText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ContextHeader } from './ContextHeader';
import styles from './ShopShell.module.css';

export function AuthShell({ children }: { children: ReactNode }) {
  const t = useTranslations('shop.auth.header');

  return (
    <div className={`app-theme ${styles.shell}`} data-theme="shop">
      <ContextHeader
        back={{ label: t('back'), href: '/bouquets' }}
        indicator={{ label: t('indicator'), icon: <MessageSquareText /> }}
        sticky={false}
      />
      {children}
    </div>
  );
}
