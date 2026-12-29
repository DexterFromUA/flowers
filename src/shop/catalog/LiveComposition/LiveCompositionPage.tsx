'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { PublicComposition } from '@/domains/compositions/compositions';
import { Link } from '@/shared/i18n/navigation';
import { formatMoney } from '@/shared/lib/formatters';
import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { useToast } from '@/shared/ui/Toast';
import styles from '../BouquetDetail/BouquetDetail.module.css';
import live from './LiveComposition.module.css';

export function LiveCompositionPage({ entry }: { entry: PublicComposition }) {
  const locale = useLocale();
  const t = useTranslations('shop.liveComposition');
  const detail = useTranslations('shop.bouquetDetail');
  const cart = useTranslations('shop.layout.cart');
  const toast = useToast();
  const [photo, setPhoto] = useState(0);
  const [variantId, setVariant] = useState(entry.variants[0]!.id);
  const variant = entry.variants.find((v) => v.id === variantId) ?? entry.variants[0]!;
  const title = locale === 'uk' ? entry.name_uk : entry.name_en;
  const activePhoto = entry.images[photo] ?? entry.images[0]!;
  const care = locale === 'uk' ? entry.care_uk : entry.care_en;
  return (
    <main>
      <Section className={styles.detailSection} aria-labelledby="bouquet-title">
        <Link href="/bouquets" className={styles.backLink}>
          <ArrowLeft className={styles.backIcon} />
          {detail('back')}
        </Link>
        <SplitLayout
          className={styles.detailSplit}
          primary={
            <div className={styles.gallery}>
              <Card variant="highlight" className={styles.galleryFrame}>
                <div className={styles.mainMedia}>
                  <Image
                    src={activePhoto.url}
                    width={900}
                    height={900}
                    alt={(locale === 'uk' ? activePhoto.alt_uk : activePhoto.alt_en) || title}
                    unoptimized
                    loading="eager"
                    className={styles.galleryImage}
                  />
                </div>
              </Card>
              {entry.images.length > 1 && (
                <div
                  className={styles.thumbnails}
                  role="group"
                  aria-label={detail('gallery.label')}
                >
                  {entry.images.map((image, i) => (
                    <button
                      key={image.url + i}
                      className={styles.thumbnail}
                      type="button"
                      aria-label={
                        (locale === 'uk' ? image.alt_uk : image.alt_en) ||
                        detail('gallery.detailAlt', { title })
                      }
                      aria-pressed={photo === i}
                      onClick={() => setPhoto(i)}
                    >
                      <span className={styles.thumbnailMedia}>
                        <Image
                          src={image.url}
                          width={180}
                          height={180}
                          alt=""
                          unoptimized
                          className={styles.galleryImage}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          }
          secondary={
            <div className={styles.configuration}>
              <div className={styles.intro}>
                <Badge variant={variant.available > 0 ? 'botanical' : 'neutral'}>
                  {t(variant.available > 0 ? 'available' : 'unavailable')}
                </Badge>
                <div className={styles.titleRow}>
                  <h1 id="bouquet-title" className={styles.title}>
                    {title}
                  </h1>
                  <span className={styles.price} aria-live="polite">
                    {formatMoney(variant.price, locale)}
                  </span>
                </div>
                <p className={[styles.description, live.copy].join(' ')}>
                  {locale === 'uk' ? entry.description_uk : entry.description_en}
                </p>
              </div>
              <div className={styles.options}>
                {entry.variants.length > 1 && (
                  <FilterGroup
                    label={t('variant')}
                    value={variant.id}
                    onChange={setVariant}
                    options={entry.variants.map((v) => ({
                      value: v.id,
                      label: locale === 'uk' ? v.name_uk : v.name_en,
                    }))}
                  />
                )}
                <p className={styles.metadata}>{t('stems', { count: variant.stem_count })}</p>
                <p className={styles.description}>{t('stockHint')}</p>
                <Button
                  className={styles.addButton}
                  size="lg"
                  disabled={variant.available < 1}
                  onClick={() => toast({ variant: 'info', message: cart('previewMessage') })}
                >
                  {detail('addToCart', { price: formatMoney(variant.price, locale) })}
                </Button>
              </div>
              {care && (
                <section className={live.copy}>
                  <h2>{t('care')}</h2>
                  <p>{care}</p>
                </section>
              )}
            </div>
          }
        />
      </Section>
    </main>
  );
}
