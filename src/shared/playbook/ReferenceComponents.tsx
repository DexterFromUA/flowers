'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import blushPhoto from '../../../design/stitch/images/bouquet_blush_peony.jpg';
import sagePhoto from '../../../design/stitch/images/bouquet_sage_meadow.jpg';
import driedPhoto from '../../../design/stitch/images/bouquet_dried_wreath.jpg';
import { formatMoney } from '@/shared/lib/formatters';
import { Card } from '@/shared/ui/Card';
import { OptionCard } from '@/shared/ui/OptionCard';
import { ChoiceChip } from '@/shared/ui/ChoiceChip';
import styles from './Playbook.module.css';

const products = [
  { id: 'blush', image: blushPhoto, price: 125000 },
  { id: 'sage', image: sagePhoto, price: 155000 },
  { id: 'dried', image: driedPhoto, price: 105000 },
] as const;

const moods = [
  { id: 'rose', color: '--palette-rose' },
  { id: 'sage', color: '--palette-silver-sand' },
  { id: 'tobago', color: '--palette-tobago' },
  { id: 'ivory', color: '--palette-fantasy' },
] as const;

const flowers = ['peony', 'rose', 'ranunculus', 'cosmos', 'eucalyptus', 'olive'] as const;

export function ReferenceComponents() {
  const t = useTranslations('playbook.referenceComponents');
  const locale = useLocale();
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
          <Card interactive key={id} className={styles.productCard}>
            <Image
              src={image}
              alt={t(`products.${id}.title`)}
              className={styles.productImage}
              unoptimized
            />
            <div className={styles.productDetails}>
              <div className={styles.productTitleRow}>
                <h3>{t(`products.${id}.title`)}</h3>
                <span>{formatMoney(price, locale)}</span>
              </div>
              <span className={styles.metadata}>{t(`products.${id}.meta`)}</span>
              <p>{t(`products.${id}.description`)}</p>
            </div>
          </Card>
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
            <div className={styles.optionSizeGrid}>
              {(['petite', 'standard', 'grand'] as const).map((id) => (
                <OptionCard
                  key={id}
                  name="preview-size"
                  value={id}
                  defaultChecked={id === 'standard'}
                  label={t(`size.${id}.title`)}
                  description={t(`size.${id}.description`)}
                />
              ))}
            </div>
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
