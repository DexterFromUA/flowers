import { useTranslations } from 'next-intl';
import { shopBrand } from '@/shared/config/brand';
import { Container } from '@/shared/ui/Container';
import styles from './HomePage.module.css';

export default function HomePage() {
  const t = useTranslations('shop.home');

  return (
    <main id="collection">
      <Container className={styles.page}>
        <h1 className={styles.title}>{shopBrand.name}</h1>
        <p className={styles.description}>{t('description')}</p>
      </Container>
    </main>
  );
}
