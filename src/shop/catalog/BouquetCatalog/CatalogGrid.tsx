'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/shared/ui/Button';
import { Section } from '@/shared/ui/Section';
import { useToast } from '@/shared/ui/Toast';
import { formatMoney } from '@/shared/lib/formatters';
import { BouquetCard } from '../BouquetCard';
import {
  catalogPreviewBouquets,
  previewBouquetHref,
  type PreviewBouquetCategory,
} from '../previewBouquets';
import styles from './BouquetCatalog.module.css';

const filters = ['all', 'hand-tied', 'vase', 'dried'] as const;

const availabilityVariants = {
  ready: 'botanical',
  readyVase: 'botanical',
  limitedVase: 'brand',
  daily: 'neutral',
} as const;

export function CatalogGrid() {
  const t = useTranslations('shop.catalog');
  const bouquets = useTranslations('shop.bouquets');
  const cart = useTranslations('shop.layout.cart');
  const locale = useLocale();
  const showToast = useToast();
  const [filter, setFilter] = useState<'all' | PreviewBouquetCategory>('all');

  const visible = catalogPreviewBouquets.filter(
    ({ category }) => filter === 'all' || category === filter,
  );

  return (
    <Section id="catalog" className={styles.catalogSection} aria-label={t('filterLabel')}>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label={t('filterLabel')}>
          {filters.map((option) => (
            <Button
              key={option}
              size="sm"
              variant={filter === option ? 'primary' : 'outline'}
              aria-pressed={filter === option}
              className={styles.filter}
              onClick={() => setFilter(option)}
            >
              {t(`filters.${option}`)}
            </Button>
          ))}
        </div>
        <p className={styles.metadata} aria-live="polite">
          {t('count', { count: visible.length })}
        </p>
      </div>
      <div className={styles.grid}>
        {visible.map(({ id, image, price, availability }) => (
          <BouquetCard
            key={id}
            variant="catalog"
            image={image}
            title={bouquets(`${id}.title`)}
            description={bouquets(`${id}.description`)}
            priceLabel={formatMoney(price, locale)}
            availability={{
              variant: availabilityVariants[availability],
              label: t(`availability.${availability}`),
            }}
            href={previewBouquetHref(id)}
            detailsLabel={t('details')}
            action={
              <Button
                size="sm"
                onClick={() => showToast({ variant: 'info', message: cart('previewMessage') })}
              >
                {t('addToCart')}
              </Button>
            }
          />
        ))}
      </div>
    </Section>
  );
}
