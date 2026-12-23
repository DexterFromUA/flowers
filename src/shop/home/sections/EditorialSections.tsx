import Image from 'next/image';
import { ArrowRight, Flower2, HandHeart, Ribbon, Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import benchPhoto from '../../../../design/stitch/images/feature_floral_bench.jpg';
import { previewBouquets } from '@/shop/catalog/previewBouquets';
import { Badge } from '@/shared/ui/Badge';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Card } from '@/shared/ui/Card';
import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { OptionCard } from '@/shared/ui/OptionCard';
import styles from '../HomePage.module.css';

const tones = ['rose', 'sage', 'ivory'] as const;

const benefits = [
  { key: 'freshness', Icon: Flower2 },
  { key: 'care', Icon: HandHeart },
  { key: 'packaging', Icon: Ribbon },
  { key: 'delivery', Icon: Truck },
] as const;

export function BuilderSection() {
  const t = useTranslations('shop.home.builder');
  const bouquet = previewBouquets.blush;

  return (
    <Section id="constructor" aria-labelledby="constructor-title">
      <Card variant="highlight" className={styles.editorialCard}>
        <SplitLayout
          ratio="equal"
          className={styles.editorialSplit}
          primary={
            <div className={styles.editorialCopy}>
              <Badge variant="botanical">{t('label')}</Badge>
              <h2 id="constructor-title" className={styles.heading}>
                {t('title')}
              </h2>
              <p>{t('description')}</p>
              <ul className={styles.builderSteps}>
                {(['colors', 'flowers', 'size'] as const).map((key) => (
                  <li key={key}>{t(`steps.${key}`)}</li>
                ))}
              </ul>
              <ButtonLink href="/bouquet-builder">
                {t('explore')}
                <ArrowRight aria-hidden="true" className={styles.icon} />
              </ButtonLink>
            </div>
          }
          secondary={
            <Card className={styles.builderPreview}>
              <div className={styles.builderImageWrap}>
                <Image
                  src={bouquet.image}
                  alt={t('imageAlt')}
                  className={styles.builderImage}
                  unoptimized
                />
              </div>
              <fieldset className={styles.paletteOptions}>
                <legend>{t('palette')}</legend>
                {tones.map((tone, index) => (
                  <OptionCard
                    key={tone}
                    name="home-bouquet-tone"
                    value={tone}
                    defaultChecked={index === 0}
                    label={t(`tones.${tone}`)}
                    leading={<span data-tone={tone} className={styles.swatch} />}
                    compact
                  />
                ))}
              </fieldset>
            </Card>
          }
        />
      </Card>
    </Section>
  );
}

export function SeasonalSection() {
  const t = useTranslations('shop.home.seasonal');
  const bouquet = previewBouquets.sage;

  return (
    <Section id="seasonal" tone="muted" divided aria-labelledby="seasonal-title">
      <SplitLayout
        ratio="equal"
        className={styles.editorialSplit}
        primary={
          <div className={styles.seasonalMedia}>
            <Image
              src={bouquet.image}
              alt={t('imageAlt')}
              className={styles.seasonalImage}
              unoptimized
            />
            <div className={styles.seasonalCaption}>{t('caption')}</div>
          </div>
        }
        secondary={
          <div className={styles.editorialCopy}>
            <Badge variant="brand">{t('label')}</Badge>
            <h2 id="seasonal-title" className={styles.heading}>
              {t('title')}
            </h2>
            <p>{t('description')}</p>
            <div className={styles.seasonalPalette}>
              <h3>{t('palette')}</h3>
              <ul>
                {(['ivory', 'rose', 'sage'] as const).map((tone) => (
                  <li key={tone}>
                    <span data-tone={tone} className={styles.swatch} />
                    {t(`tones.${tone}`)}
                  </li>
                ))}
              </ul>
            </div>
            <ButtonLink variant="outline" href="/bouquets">
              {t('browse')}
              <ArrowRight aria-hidden="true" className={styles.icon} />
            </ButtonLink>
          </div>
        }
      />
    </Section>
  );
}

export function StudioSection() {
  const t = useTranslations('shop.home.studio');

  return (
    <Section id="about" aria-labelledby="studio-title">
      <SplitLayout
        ratio="equal"
        className={styles.editorialSplit}
        primary={
          <div className={styles.editorialCopy}>
            <h2 id="studio-title" className={styles.heading}>
              {t('title')}
            </h2>
            <p>{t('description')}</p>
            <p>{t('story')}</p>
          </div>
        }
        secondary={
          <div className={styles.studioMedia}>
            <Image
              src={benchPhoto}
              alt={t('imageAlt')}
              className={styles.studioImage}
              unoptimized
            />
          </div>
        }
      />
      <ul className={styles.benefitsGrid}>
        {benefits.map(({ key, Icon }) => (
          <li key={key}>
            <Icon className={styles.benefitIcon} aria-hidden="true" strokeWidth={1.5} />
            <h3>{t(`benefits.${key}.title`)}</h3>
            <p>{t(`benefits.${key}.description`)}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
