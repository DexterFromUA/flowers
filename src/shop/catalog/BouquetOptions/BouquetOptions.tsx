'use client';

import { useTranslations } from 'next-intl';
import { OptionCard } from '@/shared/ui/OptionCard';
import {
  bouquetPresentations,
  bouquetSizes,
  bouquetStemCounts,
  type BouquetPresentation,
  type BouquetSize,
} from './previewOptions';
import styles from './BouquetOptions.module.css';

interface BouquetSizeChoicesProps {
  name: string;
  value: BouquetSize;
  onChange: (value: BouquetSize) => void;
  priceLabels: Record<BouquetSize, string>;
}

export function BouquetSizeChoices({
  name,
  value,
  onChange,
  priceLabels,
}: BouquetSizeChoicesProps) {
  const t = useTranslations('shop.bouquetDetail');
  return (
    <div className={styles.sizeOptions} role="radiogroup" aria-label={t('size')}>
      {bouquetSizes.map((id) => (
        <OptionCard
          key={id}
          name={name}
          value={id}
          checked={value === id}
          onChange={() => onChange(id)}
          label={t(`sizes.${id}`)}
          description={
            <>
              <span className={styles.optionPrice}>{priceLabels[id]}</span>
              <span className={styles.optionSeparator} aria-hidden="true">
                {' '}
                ·{' '}
              </span>
              <span>{t('stemCount', { count: bouquetStemCounts[id] })}</span>
            </>
          }
          compact
          className={styles.sizeChoice}
        />
      ))}
    </div>
  );
}

interface BouquetPresentationChoicesProps {
  name: string;
  value: BouquetPresentation;
  onChange: (value: BouquetPresentation) => void;
  vasePriceLabel?: string;
}

export function BouquetPresentationChoices({
  name,
  value,
  onChange,
  vasePriceLabel,
}: BouquetPresentationChoicesProps) {
  const t = useTranslations('shop.bouquetDetail');
  return (
    <div className={styles.presentationOptions} role="radiogroup" aria-label={t('presentation')}>
      {bouquetPresentations.map((id) => (
        <OptionCard
          key={id}
          name={name}
          value={id}
          checked={value === id}
          onChange={() => onChange(id)}
          label={
            <span className={styles.presentationLabel}>
              <span>{t(`presentations.${id}`)}</span>
              <span className={styles.metadata}>
                {id === 'vase' && vasePriceLabel ? vasePriceLabel : t('included')}
              </span>
            </span>
          }
          className={styles.presentationChoice}
          compact
        />
      ))}
    </div>
  );
}
