'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { BouquetCard } from '@/shop/catalog/BouquetCard';
import {
  BouquetPresentationChoices,
  BouquetSizeChoices,
  previewVasePrice,
  type BouquetPresentation,
  type BouquetSize,
} from '@/shop/catalog/BouquetOptions';
import { builderSizePrices } from '@/shop/builder/builderPreviewData';
import { previewBouquetHref, previewBouquets } from '@/shop/catalog/previewBouquets';
import { formatMoney } from '@/shared/lib/formatters';
import { Card } from '@/shared/ui/Card';
import { OptionCard } from '@/shared/ui/OptionCard';
import { ChoiceChip } from '@/shared/ui/ChoiceChip';
import styles from './Playbook.module.css';

const products = [previewBouquets.blush, previewBouquets.sage, previewBouquets.dried] as const;

const moods = [
  { id: 'rose', color: '--palette-rose' },
  { id: 'sage', color: '--palette-silver-sand' },
  { id: 'tobago', color: '--palette-tobago' },
  { id: 'ivory', color: '--palette-fantasy' },
] as const;

const flowers = ['peony', 'rose', 'ranunculus', 'cosmos', 'eucalyptus', 'olive'] as const;

export function ReferenceComponents() {
  const t = useTranslations('playbook.referenceComponents');
  const bouquets = useTranslations('shop.bouquets');
  const detail = useTranslations('shop.bouquetDetail');
  const locale = useLocale();
  const [size, setSize] = useState<BouquetSize>('standard');
  const [presentation, setPresentation] = useState<BouquetPresentation>('wrap');
  const [selectedFlowers, setSelectedFlowers] = useState<string[]>(['peony', 'rose', 'eucalyptus']);

  function toggleFlower(flower: string) {
    setSelectedFlowers((current) =>
      current.includes(flower) ? current.filter((item) => item !== flower) : [...current, flower],
    );
  }

  return (
    <>
      <div className={styles.sectionHeading}>
        <h3 className={styles.subheading}>{t('cardsTitle')}</h3>
      </div>
      <div className={styles.productGrid}>
        {products.map(({ id, image, price }) => (
          <BouquetCard
            key={id}
            href={previewBouquetHref(id)}
            image={id === 'blush' ? image.src : image}
            title={bouquets(`${id}.title`)}
            meta={bouquets(`${id}.meta`)}
            description={bouquets(`${id}.description`)}
            priceLabel={formatMoney(price, locale)}
          />
        ))}
      </div>
      <div className={styles.twoColumns}>
        <Card>
          <h3 className={styles.subheading}>{t('optionsTitle')}</h3>
          <fieldset className={styles.fieldset}>
            <legend>{t('moods')}</legend>
            <div className={styles.optionGrid}>
              {moods.map(({ id, color }) => (
                <OptionCard
                  key={id}
                  name="preview-mood"
                  value={id}
                  defaultChecked={id === 'rose'}
                  label={t(`mood.${id}.title`)}
                  description={t(`mood.${id}.description`)}
                  leading={
                    <span className={styles.moodDot} style={{ backgroundColor: `var(${color})` }} />
                  }
                />
              ))}
            </div>
          </fieldset>
          <fieldset className={styles.fieldset}>
            <legend>{t('sizes')}</legend>
            <BouquetSizeChoices
              name="playbook-bouquet-size"
              value={size}
              onChange={setSize}
              priceLabels={{
                petite: `+${formatMoney(builderSizePrices.petite, locale)}`,
                standard: `+${formatMoney(builderSizePrices.standard, locale)}`,
                grand: `+${formatMoney(builderSizePrices.grand, locale)}`,
              }}
            />
          </fieldset>
          <fieldset className={styles.fieldset}>
            <legend>{detail('presentation')}</legend>
            <BouquetPresentationChoices
              name="playbook-bouquet-presentation"
              value={presentation}
              onChange={setPresentation}
              vasePriceLabel={`+${formatMoney(previewVasePrice, locale)}`}
            />
          </fieldset>
        </Card>
        <Card>
          <h3 className={styles.subheading}>{t('chipsTitle')}</h3>
          <div className={styles.componentGroup}>
            <p className={styles.groupLabel}>{t('flowers')}</p>
            <div className={styles.componentRow}>
              {flowers.map((flower) => (
                <ChoiceChip
                  key={flower}
                  selected={selectedFlowers.includes(flower)}
                  tone={flower === 'eucalyptus' || flower === 'olive' ? 'sage' : 'blush'}
                  onClick={() => toggleFlower(flower)}
                >
                  {t(`flower.${flower}`)}
                </ChoiceChip>
              ))}
            </div>
          </div>
          <div className={styles.referenceCallout}>
            <span className={styles.metadata}>{t('callout.label')}</span>
            <h3>{t('callout.title')}</h3>
            <p>{t('callout.description')}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
