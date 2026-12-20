import { useTranslations } from 'next-intl';
import styles from './HomePage.module.css';

export default function HomePage() {
  const t = useTranslations('shop.home');

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t('title')}</h1>
      <p className={styles.description}>{t('description')}</p>
    </main>
  );
}
