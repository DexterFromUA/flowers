import { Sparkles, Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Section } from '@/shared/ui/Section';
import { CatalogGrid } from './CatalogGrid';
import styles from './BouquetCatalog.module.css';

export function BouquetCatalogPage() {
  const t = useTranslations('shop.catalog');

  return (
    <main id="top">
      <Section className={styles.introSection} aria-labelledby="catalog-title">
        <div className={styles.intro}>
          <div className={styles.introCopy}>
            <Badge variant="botanical">{t('label')}</Badge>
            <h1 id="catalog-title" className={styles.title}>
              {t('title')}
            </h1>
            <p>{t('description')}</p>
          </div>
          <Card className={styles.deliveryCard}>
            <Truck className={styles.deliveryIcon} aria-hidden="true" strokeWidth={1.5} />
            <div>
              <h2>{t('delivery.title')}</h2>
              <p className={styles.metadata}>{t('delivery.description')}</p>
            </div>
          </Card>
        </div>
      </Section>
      <CatalogGrid />
      <Section className={styles.customSection} aria-labelledby="custom-title">
        <Card variant="highlight" className={styles.customBanner}>
          <div className={styles.customCopy}>
            <p className={styles.metadata}>{t('custom.label')}</p>
            <h2 id="custom-title" className={styles.heading}>
              {t('custom.title')}
            </h2>
            <p>{t('custom.description')}</p>
          </div>
          <ButtonLink href="/bouquet-builder" size="lg">
            <Sparkles className={styles.icon} aria-hidden="true" />
            {t('custom.action')}
          </ButtonLink>
        </Card>
      </Section>
    </main>
  );
}
