'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { useToast } from '@/shared/ui/Toast';
import { formatMoney } from '@/shared/lib/formatters';
import type { PreviewBouquet } from '../previewBouquets';
import {
  BouquetSizeChoices,
  BouquetPresentationChoices,
  bouquetStemCounts,
  previewVasePrice,
  type BouquetSize,
  type BouquetPresentation,
} from '../BouquetOptions';
import styles from './BouquetDetail.module.css';

export function BouquetConfiguration({ bouquet }: { bouquet: PreviewBouquet }) {
  const t = useTranslations('shop.bouquetDetail');
  const products = useTranslations('shop.bouquets');
  const cart = useTranslations('shop.layout.cart');
  const locale = useLocale();
  const showToast = useToast();
  const [size, setSize] = useState<BouquetSize>('standard');
  const [presentation, setPresentation] = useState<BouquetPresentation>(bouquet.presentation);
  const sizes = {
    petite: bouquet.petitePrice,
    standard: bouquet.price,
    grand: bouquet.grandPrice,
  } as const;
  const vaseExtra = bouquet.presentation === 'wrap' ? previewVasePrice : 0;
  const price = sizes[size] + (presentation === 'vase' ? vaseExtra : 0);
  const priceLabel = formatMoney(price, locale);

  return (
    <div className={styles.configuration}>
      <div className={styles.intro}>
        <Badge variant={bouquet.id === 'dried' ? 'neutral' : 'botanical'}>
          {t(bouquet.id === 'dried' ? 'dried' : 'fresh')}
        </Badge>
        <div className={styles.titleRow}>
          <h1 id="bouquet-title" className={styles.title}>
            {products(`${bouquet.id}.title`)}
          </h1>
          <span className={styles.price} aria-live="polite">
            {priceLabel}
          </span>
        </div>
        <p className={styles.description}>{products(`${bouquet.id}.detail.description`)}</p>
      </div>

      <div className={styles.options}>
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            <span>{t('size')}</span>
            <span className={styles.metadata} aria-live="polite">
              {t('stemCount', { count: bouquetStemCounts[size] })}
            </span>
          </legend>
          <BouquetSizeChoices
            name="bouquet-size"
            value={size}
            onChange={setSize}
            priceLabels={{
              petite: formatMoney(sizes.petite, locale),
              standard: formatMoney(sizes.standard, locale),
              grand: formatMoney(sizes.grand, locale),
            }}
          />
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t('presentation')}</legend>
          <BouquetPresentationChoices
            name="bouquet-presentation"
            value={presentation}
            onChange={setPresentation}
            vasePriceLabel={vaseExtra ? `+${formatMoney(vaseExtra, locale)}` : undefined}
          />
        </fieldset>

        <div className={styles.purchase}>
          <Input
            label={t('noteLabel')}
            placeholder={t('notePlaceholder')}
            className={styles.note}
          />
          <Button
            size="lg"
            className={styles.addButton}
            onClick={() => showToast({ variant: 'info', message: cart('previewMessage') })}
          >
            {t('addToCart', { price: priceLabel })}
          </Button>
        </div>
      </div>

      <dl className={styles.attributes}>
        {(['stems', 'care', 'wrapping'] as const).map((key) => (
          <div key={key}>
            <dt className={styles.metadata}>{t(`attributes.${key}`)}</dt>
            <dd>{products(`${bouquet.id}.detail.${key}`)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
