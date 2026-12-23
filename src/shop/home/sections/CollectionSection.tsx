import { useLocale, useTranslations } from 'next-intl';
import { Section } from '@/shared/ui/Section';
import { BouquetCard } from '@/shop/catalog/BouquetCard';
import { previewBouquetHref, previewBouquets } from '@/shop/catalog/previewBouquets';
import { formatMoney } from '@/shared/lib/formatters';
import styles from '../HomePage.module.css';

export function CollectionSection() {
  const t = useTranslations('shop.home.collection');
  const bouquets = useTranslations('shop.bouquets');
  const locale = useLocale();

  return (
    <Section id="collection" divided aria-labelledby="collection-title">
      <div className={styles.sectionHeader}>
        <h2 id="collection-title" className={styles.heading}>
          {t('title')}
        </h2>
        <p>{t('description')}</p>
      </div>
      <div className={styles.productGrid}>
        {[
          previewBouquets.blush,
          previewBouquets.sage,
          previewBouquets.dried,
          previewBouquets.garden,
        ].map(({ id, image, price }) => (
          <BouquetCard
            key={id}
            href={previewBouquetHref(id)}
            image={image}
            title={bouquets(`${id}.title`)}
            meta={bouquets(`${id}.meta`)}
            description={bouquets(`${id}.description`)}
            priceLabel={formatMoney(price, locale)}
          />
        ))}
      </div>
    </Section>
  );
}
