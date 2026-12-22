import { useTranslations } from 'next-intl';
import styles from './OverviewPage.module.css';

export default function OverviewPage() {
  const t = useTranslations('crm');

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t('title')}</h1>
    </main>
  );
}
