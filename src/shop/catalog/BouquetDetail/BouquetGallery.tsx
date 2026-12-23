'use client';

import { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { useTranslations } from 'next-intl';
import { Card } from '@/shared/ui/Card';
import benchPhoto from '../../../../design/stitch/images/feature_floral_bench.jpg';
import { previewBouquets, type PreviewBouquet } from '../previewBouquets';
import styles from './BouquetDetail.module.css';

interface GalleryView {
  id: 'bouquet' | 'vase' | 'detail' | 'studio';
  image: StaticImageData;
  label: string;
  alt: string;
  enlarged?: boolean;
}

export function BouquetGallery({ bouquet, title }: { bouquet: PreviewBouquet; title: string }) {
  const t = useTranslations('shop.bouquetDetail.gallery');
  const [selected, setSelected] = useState<GalleryView['id']>('bouquet');

  const primary: GalleryView = {
    id: 'bouquet',
    image: bouquet.image,
    label: t('main'),
    alt: title,
  };
  const detail: GalleryView =
    bouquet.id === 'blush'
      ? { id: 'vase', image: previewBouquets.garden.image, label: t('vase'), alt: t('vaseAlt') }
      : {
          id: 'detail',
          image: bouquet.image,
          label: t('detail'),
          alt: t('detailAlt', { title }),
          enlarged: true,
        };
  const studio: GalleryView = {
    id: 'studio',
    image: benchPhoto,
    label: t('studio'),
    alt: t('studioAlt'),
  };

  const views = [primary, detail, studio];
  const active = views.find(({ id }) => id === selected) ?? primary;

  return (
    <div className={styles.gallery} aria-label={t('label')}>
      <Card variant="highlight" className={styles.galleryFrame}>
        <div className={styles.mainMedia}>
          <Image
            src={active.image}
            alt={active.alt}
            data-enlarged={active.enlarged || undefined}
            className={styles.galleryImage}
            loading="eager"
            fetchPriority={selected === 'bouquet' ? 'high' : 'auto'}
            unoptimized
          />
        </div>
      </Card>
      <div role="group" aria-label={t('label')} className={styles.thumbnails}>
        {views.map(({ id, image, label, enlarged }) => (
          <button
            type="button"
            key={id}
            className={styles.thumbnail}
            aria-label={label}
            aria-pressed={id === active.id}
            onClick={() => setSelected(id)}
          >
            <span className={styles.thumbnailMedia}>
              <Image
                src={image}
                alt=""
                className={styles.galleryImage}
                data-enlarged={enlarged || undefined}
                unoptimized
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
