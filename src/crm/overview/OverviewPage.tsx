import { useTranslations } from 'next-intl';
import { Link } from '@/shared/i18n/navigation';
import styles from './OverviewPage.module.css';

export default function OverviewPage() {
  const t = useTranslations('crm');

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t('title')}</h1>
      <Link href="/crm/settings/languages">{t('languages')}</Link>
    </main>
  );
}
