import { getLocale, getTranslations } from 'next-intl/server';
import { Section } from '@/shared/ui/Section';
import { BouquetCard } from '@/shop/catalog/BouquetCard';
import { previewBouquetHref, previewBouquets } from '@/shop/catalog/previewBouquets';
import { formatMoney } from '@/shared/lib/formatters';
import { getPublishedCompositions } from '@/domains/compositions/server';
import { CompositionCard } from '@/shop/catalog/LiveComposition/CompositionCard';
import styles from '../HomePage.module.css';

export async function CollectionSection() {
  const [t, bouquets, liveT, locale] = await Promise.all([
    getTranslations('shop.home.collection'),
    getTranslations('shop.bouquets'),
    getTranslations('shop.liveComposition'),
    getLocale(),
  ]);
  let failed = false;
  let live = null;
  try {
    live = await getPublishedCompositions(null, true, 0, 4);
  } catch {
    failed = true;
  }

  return (
    <Section id="collection" divided aria-labelledby="collection-title">
      <div className={styles.sectionHeader}>
        <h2 id="collection-title" className={styles.heading}>
          {t('title')}
        </h2>
        <p>{t('description')}</p>
      </div>
      {failed && <p role="alert">{liveT('loadFailed')}</p>}
      {!failed && live && live.items.length === 0 && <p>{liveT('emptyFeatured')}</p>}
      <div className={styles.productGrid}>
        {failed
          ? null
          : live
            ? live.items.map((entry) => <CompositionCard key={entry.id} entry={entry} summary />)
            : [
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
