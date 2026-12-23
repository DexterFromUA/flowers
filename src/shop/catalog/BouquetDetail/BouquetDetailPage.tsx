import { ArrowLeft } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/shared/i18n/navigation';
import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { formatMoney } from '@/shared/lib/formatters';
import { BouquetCard } from '../BouquetCard';
import { previewBouquetHref, previewBouquets, type PreviewBouquet } from '../previewBouquets';
import { BouquetGallery } from './BouquetGallery';
import { BouquetConfiguration } from './BouquetConfiguration';
import styles from './BouquetDetail.module.css';

export function BouquetDetailPage({ bouquet }: { bouquet: PreviewBouquet }) {
  const t = useTranslations('shop.bouquetDetail');
  const products = useTranslations('shop.bouquets');
  const locale = useLocale();
  const related = Object.values(previewBouquets)
    .filter(({ id }) => id !== bouquet.id)
    .slice(0, 3);

  return (
    <main>
      <Section className={styles.detailSection} aria-labelledby="bouquet-title">
        <Link className={styles.backLink} href="/bouquets">
          <ArrowLeft className={styles.backIcon} aria-hidden="true" />
          {t('back')}
        </Link>
        <SplitLayout
          className={styles.detailSplit}
          primary={
            <BouquetGallery
              key={bouquet.id}
              bouquet={bouquet}
              title={products(`${bouquet.id}.title`)}
            />
          }
          secondary={<BouquetConfiguration key={bouquet.id} bouquet={bouquet} />}
        />
      </Section>
      <Section tone="muted" divided aria-labelledby="related-title">
        <div className={styles.relatedHeader}>
          <p className={styles.metadata}>{t('related.label')}</p>
          <h2 id="related-title" className={styles.relatedTitle}>
            {t('related.title')}
          </h2>
        </div>
        <div className={styles.relatedGrid}>
          {related.map(({ id, image, price }) => (
            <BouquetCard
              key={id}
              href={previewBouquetHref(id)}
              image={image}
              title={products(`${id}.title`)}
              meta={products(`${id}.meta`)}
              priceLabel={formatMoney(price, locale)}
            />
          ))}
        </div>
      </Section>
    </main>
  );
}
