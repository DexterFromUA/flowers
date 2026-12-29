'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { MenuEntry, MenuSection } from '@/domains/menu/menu';
import type { PublicComposition } from '@/domains/compositions/compositions';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Button } from '@/shared/ui/Button';
import { Section } from '@/shared/ui/Section';
import { useToast } from '@/shared/ui/Toast';
import { formatMoney } from '@/shared/lib/formatters';
import { BouquetCard } from '../BouquetCard';
import { CompositionCard } from '../LiveComposition/CompositionCard';
import liveStyles from '../LiveComposition/LiveComposition.module.css';
import {
  catalogPreviewBouquets,
  previewBouquetHref,
  previewMenuBouquets,
} from '../previewBouquets';
import styles from './BouquetCatalog.module.css';

const availabilityVariants = {
  ready: 'botanical',
  readyVase: 'botanical',
  limitedVase: 'brand',
  daily: 'neutral',
} as const;

export function CatalogGrid({
  items,
  selectedId,
  section,
  live,
  loadFailed,
  page,
}: {
  items: MenuEntry[];
  selectedId: string;
  section: MenuSection;
  live: { total: number; items: PublicComposition[] } | null;
  loadFailed: boolean;
  page: number;
}) {
  const t = useTranslations('shop.catalog');
  const bouquets = useTranslations('shop.bouquets');
  const cart = useTranslations('shop.layout.cart');
  const locale = useLocale();
  const showToast = useToast();
  const liveT = useTranslations('shop.liveComposition');
  const selected = items.find((item) => item.id === selectedId);
  const allowed = selected?.slug ? previewMenuBouquets[selected.slug] : undefined;
  const visible =
    section === 'compositions'
      ? catalogPreviewBouquets.filter((item) => selected?.isDefault || allowed?.includes(item.id))
      : [];
  const total = live?.total ?? visible.length;
  const pageHref = (next: number) => {
    const params = new URLSearchParams(selected?.href.split('?')[1]);
    if (next > 0) params.set('page', String(next + 1));
    return '/bouquets' + (params.size ? '?' + params.toString() : '');
  };

  return (
    <Section id="catalog" className={styles.catalogSection} aria-label={t('filterLabel')}>
      <div className={styles.toolbar}>
        {items.length > 1 && (
          <nav className={styles.filters} aria-label={t('filterLabel')}>
            {items.map((item) => (
              <ButtonLink
                key={item.id}
                href={item.href}
                size="sm"
                variant={item.id === selectedId ? 'primary' : 'outline'}
                className={styles.filter}
                aria-current={item.id === selectedId ? 'page' : undefined}
              >
                {locale === 'uk' ? item.uk : item.en}
              </ButtonLink>
            ))}
          </nav>
        )}
        <p className={styles.metadata} aria-live="polite">
          {t('count', { count: total })}
        </p>
      </div>
      {loadFailed && <p role="alert">{liveT('loadFailed')}</p>}
      {!loadFailed && !total && (
        <EmptyState title={t('emptyTitle')} description={t('emptyDescription')} />
      )}
      <div className={styles.grid}>
        {live
          ? live.items.map((entry) => <CompositionCard key={entry.id} entry={entry} />)
          : visible.map(({ id, image, price, availability }) => (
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
      {live && total > 24 && (
        <nav className={liveStyles.pagination} aria-label={liveT('page', { number: page + 1 })}>
          {page > 0 ? (
            <ButtonLink variant="outline" href={pageHref(page - 1)}>
              {liveT('previous')}
            </ButtonLink>
          ) : (
            <span />
          )}
          <span>{liveT('page', { number: page + 1 })}</span>
          {(page + 1) * 24 < total && (
            <ButtonLink variant="outline" href={pageHref(page + 1)}>
              {liveT('next')}
            </ButtonLink>
          )}
        </nav>
      )}
    </Section>
  );
}
