import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import { bouquetStemCounts } from '@/shop/catalog/BouquetOptions/previewOptions';
import { builderMoods, type BuilderPreviewSelection } from './builderPreviewData';
import styles from './BouquetBuilder.module.css';

export function BuilderPreview({
  selection,
  priceLabel,
}: {
  selection: BuilderPreviewSelection;
  priceLabel: string;
}) {
  const t = useTranslations('shop.builder');
  const options = useTranslations('shop.bouquetDetail');
  const { mood, blooms, foliage, size, presentation } = selection;
  const title = t(`moods.${mood}.title`);

  return (
    <Card variant="highlight" className={styles.previewFrame}>
      <div className={styles.previewMedia}>
        <Image
          src={builderMoods[mood].image}
          alt={t('preview.imageAlt', { title })}
          className={styles.previewImage}
          loading="eager"
          fetchPriority="high"
          unoptimized
        />
      </div>
      <Card className={styles.summary}>
        <div className={styles.summaryHeading}>
          <h2>{title}</h2>
          <span className={styles.previewPrice} aria-live="polite">
            {priceLabel}
          </span>
        </div>
        <dl className={styles.summaryRows} aria-live="polite">
          <div>
            <dt>{t('preview.blooms')}</dt>
            <dd>
              {blooms.length
                ? blooms.map((id) => t(`blooms.${id}`)).join(', ')
                : t('preview.noBlooms')}
            </dd>
          </div>
          <div>
            <dt>{t('preview.foliage')}</dt>
            <dd>
              {foliage.length
                ? foliage.map((id) => t(`foliage.${id}`)).join(', ')
                : t('preview.noFoliage')}
            </dd>
          </div>
          <div>
            <dt>{t('preview.format')}</dt>
            <dd>
              {options(`sizes.${size}`)} ({options('stemCount', { count: bouquetStemCounts[size] })}
              ) · {options(`presentations.${presentation}`)}
            </dd>
          </div>
        </dl>
      </Card>
    </Card>
  );
}
